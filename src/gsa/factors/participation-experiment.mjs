// Test the possible scope of a secondary control stream after the
// primary repertoire can neither complete the task nor reach a question.
// Roles follow measured movement, adjacency and observed co-movement.
import {at,by,contains,displacements,key,vector} from './scene.mjs';
import {changeInParticipation,inverseSlot} from './participation-change.mjs';
import {opKey} from './effects.mjs';

export const meters='seen families inputs sampled translations steady contacts counterfactual restored changes compared confirmed conflicts missing idle';
export const participationCounts=()=>Object.fromEntries(meters.split(' ').map(k=>[k,0]));
const reverse=v=>v.map(t=>-t);
const matches=(a,b)=>a&&b&&key(a)===key(b);
const token=(p,k)=>key(p)+'@'+k;
const member=(field,t)=>t.bounded&&contains(field,t.p);
export function instrumentsBeyond(s,binding,candidates){
  const used=new Set(binding.signatures.map(t=>t.role));
  const surfaces=new Set(binding.signatures.flatMap(t=>t.subject.largeNeighbors.map(n=>n.i)));
  const possible=s.objects.filter(t=>t.area>1&&!contains(binding.field.bbox,t.point)&&
    !used.has(key(t.point))&&t.container&&surfaces.has(t.container.i));
  const available=possible.filter(t=>candidates.has(key(t.point)));
  const groups=[...by(available,t=>t.shape).values()].filter(q=>q.length>1)
    .sort((a,b)=>b.length-a.length||b[0].area-a[0].area);
  if(!groups.length||groups[0].length===groups[1]?.length&&groups[0][0].area===groups[1][0].area)return;
  const parts=groups[0],inputs=parts.map(t=>key(t.point));
  const singles=available.filter(t=>!parts.includes(t));
  if(!singles.length)return;
  return {inputs,singles,possible:possible.length};
}
function locate(s,t,field,point){
  const items=(s.inks.get(t.color)??[]).filter(z=>member(field,z)&&(!point||matches(point,z.p)));
  return items.length===1?items[0]:undefined;
}
function measured(s,n,field,available,previous){
  let pairs=displacements(s,n).pairs.filter(t=>member(field,t.old)&&member(field,t.now)&&
    (previous?t.old.signature===previous.signature:available.some(q=>q.color===t.old.color)));
  pairs.sort((a,b)=>b.old.area-a.old.area);
  return pairs[0]?.old.area===pairs[1]?.old.area?undefined:pairs[0];
}
function nearby(scene,body,binding){
  const field=binding.field;
  const peers=[...body.neighbors].map(i=>scene.all[i]).filter(t=>t&&member(field.bbox,t)&&
    t.count===1&&t!==binding.actor&&t!==binding.goal&&t.color!==field.color&&t.area>1);
  return peers.length===1?peers[0]:undefined;
}
function facts(subject,other){
  if(!subject||!other)return;
  return {subject:subject.p,other:other.p,relation:[subject.color,other.kind],reading:subject.shape};
}
export class Participation{
  constructor(counts=participationCounts()){this.counts=counts;this.boundary()}
  boundary(){
    this.started=this.disabled=false;this.pending=this.current=this.body=this.prior=this.partner=undefined;
    this.moves=new Map();this.sites=new Map();this.tried=new Set();this.rejected=new Set();
    this.early=new Set();this.series=[];this.stage='discover';this.lesson=undefined;
  }
  begin(s,binding,candidates){
    if(this.disabled||this.started)return;
    const m=this.counts;m.seen++;
    const options=instrumentsBeyond(s,binding,candidates);
    if(!options)return;
    this.options=options;m.families++;m.inputs+=options.inputs.length;this.started=true;
  }
  fail(){
    this.counts.conflicts++;this.disabled=true;this.pending=undefined;
  }
  next(s,binding){
    const {inputs,singles}=this.options,body=this.body,m=this.counts;
    if(!body)return inputs.find(t=>!this.early.has(t));
    const available=inputs.filter(t=>!this.tried.has(token(body.p,t)));
    if(this.stage==='restore')return this.prior.input;
    if(this.stage==='modify')return this.modifier;
    if(this.stage==='compare')return this.trial.untreated.input;
    if(this.stage==='contact'){
      const desired=reverse(this.prior.d);
      const trial=available.find(t=>matches(this.moves.get(t),desired))??available.find(t=>!this.moves.has(t));
      if(trial)return trial;
      this.stage='discover';this.rejected.add(key(body.p));this.partner=undefined;
    }
    if(this.stage!=='discover')return;
    const u=singles.filter(t=>t.color===body.color);
    const role=nearby(s,body,binding);
    if(role&&u.length===1&&this.prior&&matches(body.p,this.prior.now.p)&&!this.rejected.has(key(body.p))){
      m.contacts++;this.modifier=key(u[0].point);this.partner=role;this.stage='contact';
      return this.next(s,binding);
    }
    const fresh=t=>this.moves.has(t)&&!this.sites.has(key(at(body.p,this.moves.get(t))));
    const continued=this.prior?.input;
    if(available.includes(continued)&&fresh(continued))return continued;
    return available.find(fresh)??available.find(t=>!this.moves.has(t))??available[0];
  }
  offer(s,binding,candidates,left,initial,actual){
    if(this.disabled||!this.started||this.lesson)return;
    const m=this.counts;
    if(left<2){this.disabled=true;return}
    const input=this.next(s,binding);
    if(!input){m.idle++;this.disabled=true;return}
    const choice=candidates.get(input);
    if(!choice){m.missing++;this.disabled=true;return}
    const proposal=opKey(actual(choice.command,choice));
    const from=this.body?.p;
    const delta=this.moves.get(input);
    const before=facts(this.body,this.partner);
    const proof={question:'participation',stage:this.stage,actor:binding.actor.p,target:binding.goal.p,
      initial,selected:proposal,cost:1,witness:[input],conditional:1,terminal:false,
      forecast:{subject:from,displacement:delta,other:this.partner?.p,shared:this.stage==='compare'},
      alternative:'fixed effect, independent subjects, or changed conditions'};
    this.pending={input,proposal,proof,before};
    return {choice,proof};
  }
  observe(s,command,n,binding,after){
    const p=this.pending,m=this.counts;
    this.pending=undefined;
    if(!p||opKey(command)!==p.proposal||!after||!matches(binding.actor.p,after.actor.p)){this.fail();return}
    m.sampled++;
    const {input,before}=p,field=binding.field.bbox;
    const pair=measured(s,n,field,this.options.singles,this.body);
    if(this.stage==='modify'){
      const body=locate(n,this.body,field,this.body.p),other=locate(n,this.partner,field,this.partner.p);
      if(!body||!other||body.shape===this.body.shape){this.fail();return}
      this.trial.intervention={input,before,after:facts(body,other)};
      this.body=body;this.partner=other;this.stage='compare';m.changes++;
      return;
    }
    if(!this.body)this.early.add(input);
    if(this.body)this.tried.add(token(this.body.p,input));
    if(!pair){
      if(this.stage==='restore'||this.stage==='compare'){this.fail();return}
      m.steady++;return;
    }
    const {old,now,d}=pair;
    if(this.moves.has(input)&&!matches(this.moves.get(input),d)){this.fail();return}
    m.translations++;this.moves.set(input,d);
    this.tried.add(token(old.p,input));
    this.sites.set(key(old.p),old.p);this.sites.set(key(now.p),now.p);
    this.series.push({input,from:old.p,to:now.p});
    this.body=now;
    if(this.stage==='discover'){
      this.prior={old,now,input,d};
      return;
    }
    const other=locate(n,this.partner,field);
    const treatment={input,before,after:facts(now,other)};
    if(this.stage==='contact'){
      if(!other||!matches(now.p,this.prior.old.p)||other.signature!==this.partner.signature){this.fail();return}
      m.counterfactual++;this.trial={untreated:treatment};this.partner=other;this.stage='restore';return;
    }
    if(this.stage==='restore'){
      if(!other||other.signature!==this.partner.signature||!matches(now.p,this.prior.now.p)){this.fail();return}
      m.restored++;this.stage='modify';this.partner=other;return;
    }
    if(this.stage==='compare'){
      m.compared++;this.trial.treated=treatment;
      const finding=changeInParticipation(this.trial);
      if(!finding.enabled||!other||!matches(vector(this.partner.p,other.p),d)){this.fail();return}
      m.confirmed++;
      this.lesson={body:now,partner:other,moves:new Map(this.moves),sites:new Map(this.sites),
        suggested:inverseSlot(this.options.inputs,this.moves,reverse),finding};
      this.stage='learned';
    }
  }
}
