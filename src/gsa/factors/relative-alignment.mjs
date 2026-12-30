// A visible hole can make alignment of two participants a more specific
// conjecture than adjacency. The known motion, the candidate object and
// the outstanding intervention must all be independently available.
import {at,key,contains,vector,move} from './scene.mjs';
import {opKey} from './effects.mjs';
import {changeInParticipation} from './participation-change.mjs';
import {matchesFootprint,movedFootprint,reachAnother,prepareContact} from './indirect-move.mjs';

export const measures='candidates projected expanded planned positions moves assumed denied aligned restored changed paired tests confirmations missing conflicts';
export const alignmentCounts=()=>Object.fromEntries(measures.split(' ').map(k=>[k,0]));
const equal=(a,b)=>a&&b&&key(a)===key(b);

export function enclosedBy(t,container){
  if(t.a>=container.a||t.b>=container.b)return false;
  const body=movedFootprint(container,t.p);
  const mask=new Set(body.mask.map(key));
  const cells=t.mask.map(([x,y])=>[t.x+x-body.x,t.y+y-body.y]);
  if(cells.some(p=>mask.has(key(p))))return false;
  // Flood only exterior material in the local shape. A bounding box
  // alone cannot distinguish a closed contour from an open bracket.
  const queue=[[0,0]],seen=new Set();
  for(const p of queue){
    const [x,y]=p,k=key(p);
    if(x<0||y<0||x>body.a+1||y>body.b+1||seen.has(k)||mask.has(key([x-1,y-1])))continue;
    seen.add(k);
    queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
  }
  return cells.every(([x,y])=>!seen.has(key([x+1,y+1])));
}

export function alignmentQuestions(scene,binding,lesson,inactive){
  const {body}=lesson;
  const terms=scene.objects.filter(t=>t.color===body.color&&contains(binding.field.bbox,t.p)&&
    t.signature!==body.signature&&t!==binding.actor&&t!==binding.goal&&enclosedBy(t,body));
  const instruments=binding.signatures.filter(t=>t.subject.color===body.color&&inactive?.has(t.role));
  if(instruments.length!==1)return [];
  return terms.map(other=>({other,input:instruments[0].role}));
}

function displaced(scene,old,p){
  const candidates=(scene.inks.get(old.color)??[]).filter(t=>t.bounded&&equal(t.p,p));
  return candidates.length===1?candidates[0]:undefined;
}
function facts(subject,other,relation){
  return {subject:subject.p,other,relation,reading:subject.shape};
}

// The material participating in a change can be split into components
// by a second object. Preserve relative positions of all visible parts.
export function adjoiningMaterial(scene,object,background){
  const parts=[...object.neighbors].map(i=>scene.all[i]).filter(t=>t&&
    t.color!==background&&t.color!==object.color&&t.bounded);
  const kinds=new Set(parts.map(t=>t.color));
  if(kinds.size!==1)return;
  const points=parts.flatMap(t=>t.mask.map(([i,j])=>[t.x+i,t.y+j]));
  const xs=points.map(t=>t[0]),ys=points.map(t=>t[1]);
  const x=Math.min(...xs),y=Math.min(...ys),r=Math.max(...xs),s=Math.max(...ys);
  if(Math.floor((x+r)/2)!==object.p[0]||Math.floor((y+s)/2)!==object.p[1])return;
  return {x,y,r,s,bbox:[x,y,r,s],a:r-x+1,b:s-y+1,p:object.p,color:parts[0].color,
    mask:points.map(([i,j])=>[i-x,j-y])};
}

export class Alignment{
  constructor(stats=alignmentCounts(),inspect=true){this.stats=stats;this.inspect=inspect;this.boundary()}
  boundary(){
    this.source=this.focus=this.program=this.pending=this.lesson=this.trial=undefined;
    this.phase='align';this.disabled=false;this.denied=new Set();
  }
  fail(){this.disabled=true;this.pending=undefined;this.stats.conflicts++}
  next({scene,binding,field,lesson,menu,inactive,left}){
    if(!lesson||this.disabled||this.lesson||left<1)return;
    const m=this.stats;
    if(!this.source){
      const candidates=alignmentQuestions(scene,binding,lesson,inactive);
      m.candidates+=candidates.length;
      if(candidates.length!==1){this.disabled=true;return}
      this.focus=candidates[0];
      this.source={...lesson,locations:new Map(lesson.locations)};
    }
    const z=this.source,{body,moves}=z,{other,input}=this.focus;
    if(!this.program?.length){
      if(this.phase==='align'){
        const route=reachAnother(scene,binding,field,z,menu,other,left-1,this.denied);
        m.expanded+=route.expanded;m.projected++;
        if(!route.steps?.length){this.fail();return}
        this.program=route.steps;m.planned++;
      }else if(this.phase==='modify'){
        this.program=[{input,body:body.p,location:field.start}];
      }else{
        const k=this.phase==='restore'?this.approach:this.reverse;
        const entry=prepareContact(z,menu)(field.start,k);
        if(!entry||entry.actions.length>=left){this.fail();return}
        this.program=[...entry.actions.map(t=>({...t,body:body.p})),
          {input:k,location:entry.end,body:at(body.p,moves.get(k))}];
      }
    }
    return this.program[0];
  }
  offer(options){
    const {actual,initial,candidates,field}=options;
    const t=this.next(options);
    if(!t)return;
    const choice=candidates.get(t.input);
    if(!choice){this.stats.missing++;this.fail();return}
    const proposal=opKey(actual(choice.command,choice));
    const proof={question:'align',stage:this.phase,actor:field.items.get(field.start).p,target:field.items.get(field.target).p,
      initial,selected:proposal,cost:this.program.length,witness:this.program.map(x=>x.input),
      conditional:this.program.filter(x=>!move(x.input)).length,terminal:false,
      forecast:{position:t.location,body:t.body,paired:this.phase==='compare',interest:this.focus.other.p},
      alternative:'coincidental alignment, independent motions or another observable change'};
    this.pending={proof,proposal,...t};return {choice,proof};
  }
  observe({n,c,after,credit,over}){
    const t=this.pending,m=this.stats,z=this.source,{other,input}=this.focus;
    this.pending=undefined;
    if(!t||opKey(c)!==t.proposal||credit||over||!after||key(after.actor.p)!==t.location){this.fail();return}
    this.program.shift();
    const old=z.body;
    if(this.phase==='modify'){
      const body=displaced(n,old,old.p);
      const partner=body&&adjoiningMaterial(n,body,after.field.color);
      if(!body||body.shape===old.shape||!partner){this.fail();return}
      this.partner=partner;z.body=body;m.changed++;
      this.trial.intervention={input,before:this.restored,after:facts(body,partner.p,this.relation)};
      this.phase='compare';return;
    }
    if(!matchesFootprint(n,old,t.body)){
      if(this.phase==='align'&&!move(t.input)&&matchesFootprint(n,old,old.p)){
        m.denied++;this.denied.add(JSON.stringify([old.p,t.input]));this.program=undefined;
        return;
      }
      this.fail();return;
    }
    m.positions++;
    if(move(t.input)){
      if(this.phase==='compare'&&!matchesFootprint(n,this.partner,this.partner.p))this.fail();
      return;
    }
    const body=movedFootprint(old,t.body);
    m.moves++;if(!z.measured.has(t.input))m.assumed++;
    z.body=body;z.locations.set(key(t.body),t.body);
    if(this.phase==='align'){
      if(this.program.length)return;
      if(!equal(body.p,other.p)||!matchesFootprint(n,other,other.p)){this.fail();return}
      m.aligned++;
      if(!this.inspect){this.disabled=true;return}
      this.approach=t.input;
      this.reverse=[...z.moves].find(([,d])=>equal(d,vector(body.p,old.p)))?.[0];
      if(!this.reverse){this.fail();return}
      this.relation=[body.color,other.kind];this.phase='baseline';return;
    }
    if(this.phase==='compare'){
      m.tests++;
      if(!matchesFootprint(n,this.partner,t.body)||matchesFootprint(n,this.partner,this.partner.p)){this.fail();return}
      this.trial.treated={input:t.input,before:this.trial.intervention.after,after:facts(body,t.body,this.relation)};
      const finding=changeInParticipation(this.trial);
      if(!finding.enabled){this.fail();return}
      m.paired++;m.confirmations++;
      this.lesson={...z,body,partner:movedFootprint(this.partner,t.body),finding};
      return;
    }
    if(!matchesFootprint(n,other,other.p)){this.fail();return}
    if(this.phase==='baseline'){
      this.trial={untreated:{input:t.input,before:facts(old,other.p,this.relation),after:facts(body,other.p,this.relation)}};
      this.phase='restore';
    }else if(this.phase==='restore'){
      if(!equal(body.p,other.p)){this.fail();return}
      this.restored=facts(body,other.p,this.relation);
      this.phase='modify';m.restored++;
    }
  }
}
