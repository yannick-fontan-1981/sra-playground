// A free initial state and a fixed word are the dual of an editable
// sequence. The same action table supplies the forward forecast and
// the set of all acceptable starts. Neither the trace nor the source
// of the word says which on-screen button, if any, executes it.
import {EquivalentInputs} from './equivalent-inputs.mjs';
import {diagrams} from './marked-graphs.mjs';
import {theories,consider,explanation,learnBindings} from './induced-effects.mjs';
import {distinct,only,encoded,indices} from './collections.mjs';
import {contains} from './scene.mjs';

const point=(r,[x,y])=>r[y]?.[x];
const uniform=(r,t,v)=>t.mask.every(([x,y])=>r[y+t.y]?.[x+t.x]===v);
export function setting(m,rows){
  const changed=m.cells.flatMap((t,i)=>uniform(rows,t,t.color)?[]:[i]);
  if(changed.length!==1)return;
  const p=changed[0],cell=m.cells[p],ink=point(rows,cell.p);
  if(!uniform(rows,cell,ink))return;
  const lit=m.glyphs.filter(({f})=>point(rows,f.point)!==f.color);
  const active=only(lit)?.f;
  const cue=only(distinct(m.glyphs.map(({t})=>point(rows,t.point))));
  const pointer=active&&point(rows,active.point);
  return {p,ink,pointer,action:active?.p,cue};
}
// Group motion by the visibly highlighted operator. Repeated samples
// from a single animation are not evidence of extra symbol executions.
export function itinerary(m,arm,film,beat){
  if(!film?.length||arm?.pointer==null)return;
  const groups=[];
  for(const r of film){
    const at=m.glyphs.findIndex(({f})=>point(r,f.point)===arm.pointer);
    if(at<0||at>groups.length||at<groups.length-1){
      if(groups.length)break;
      continue;
    }
    const p=only(m.cells.flatMap((t,i)=>uniform(r,t,arm.ink)?[i]:[]));
    (groups[at]??=[]).push(p);
  }
  if(!groups.length)return;
  const ends=groups.map(g=>g.at(-1));
  const lengths=groups.map(g=>g.length);
  const viable=indices(Math.min(...lengths)).map(i=>i+1).filter(k=>groups.every((g,i)=>{
    const left=g.length%k;
    if(left&&!(i===groups.length-1&&left===1&&g.at(-1)===g.at(-2)))return false;
    return g.every((v,j)=>(j+1)%k||v!=null);
  }));
  const period=viable.includes(beat)?beat:viable[0];
  const paths=period&&groups.map(g=>g.filter((_,i)=>(i+1)%period===0));
  return {ends,lengths,viable,period,paths};
}
export function variants(arm,menu){
  return [...menu.includes(5)?[{d:5}]:[],...arm?.action&&menu.includes(6)?[{d:6,p:arm.action}]:[]];
}
function assignTarget(h,memory,target){
  h.target=target;
  const kinds=h.colors.filter(c=>c!==target&&c!==h.common);
  // Missing links at the end of a visible chain can mean a stop,
  // or an implicit return to its first site. Preserve both extensions
  // until an execution distinguishes them.
  const build=prior=>theories(kinds,prior).flatMap(({fields,weight})=>
    [true,false].flatMap(cycle=>{
      const binding=new Map([...fields,['cycle',cycle]]);
      if(prior.length&&!prior.some(m=>[...binding].every(([k,v])=>!m.has(k)||m.get(k)===v)))return [];
      return [{fields:binding,weight}];
    }));
  h.models=build(memory);
  if(!h.models.length)h.models=build([]);
}
function receiver(h,command){
  return command.d===6?h.cells.findIndex(t=>contains(t.bbox,command.p)):-1;
}
export class Prescribed{
  constructor(options={}){
    this.oriented=options.eventLaws;
    this.history=[];this.response=new Map();
    if(options.jointTests)this.access=new EquivalentInputs();
    this.boundary();
  }
  boundary(){this.context=undefined;this.examined=false;this.streak=0}
  plan(s,menu,left){
    if(!this.examined){
      this.examined=true;
      if(!menu.includes(6))return;
      const [m,rival]=diagrams(s);
      if(!m||m.rank===rival?.rank)return;
      const colors=m.cells.map(t=>t.color),accents=distinct(colors.filter(c=>c!==m.common));
      const target=accents.includes(this.target)?this.target:only(accents);
      const h=this.context={...m,colors,accents,oriented:this.oriented,word:m.glyphs.map(t=>t.d),ignored:new Set(),
        channels:new Set(),ref:s.observation};
      if(target!=null)assignTarget(h,this.history,target);
    }
    const h=this.context;
    if(!h||left<1)return;
    const options=indices(h.cells.length).filter(i=>h.colors[i]===h.common&&!h.ignored.has(i));
    if(!options.length)return;
    const proposal=h.proposal??=(h.models?consider({...h,options})[0]:{start:options[0]});
    if(!proposal)return;
    const {start,vote,coverage,risk,information}=proposal;
    const active=h.arm?.p===start;
    const controls=variants(h.arm,menu).filter(c=>!h.channels.has(c.d));
    // When two interfaces could release the word, try the less tested
    // one after a successful execution. An unchanged marker without
    // any observed execution directs the next test to the other input.
    const price=c=>this.response.get(c.d)??0;
    const gate=h.gate=active?this.access?.project('armAndWord',controls.map(c=>c.d)):undefined;
    const preferred=gate?.priority[0]?.channel;
    const command=!active?{d:6,p:h.cells[start].p}:preferred!=null?
      controls.find(t=>t.d===preferred):controls.sort((a,b)=>price(a)-price(b))[0];
    if(!command||active&&!vote||!active&&left<2)return;
    const test=n=>n&&(active?!setting(h,n.rows):setting(h,n.rows)?.p===start);
    const proof={law:'prescribed',role:active?'release':'initialCondition',start,word:h.word,
      layers:h.layers,links:h.links,target:h.target,scope:h.colors.length,
      models:h.models?.length,origins:options.length,channels:controls.map(c=>[c.d,price(c)]),
      vote,coverage,risk,information,rejected:h.ignored.size,...gate&&{gate}};
    return {command,terminal:active&&vote.success,test,proof,setup:!active,
      predicate:'prepared',rival:'placement edits a command or sets a different origin',
      box:active?h.glyphs[0].f.bbox:h.cells[start].bbox,support:Math.min(h.links,h.cells.length),remaining:active?1:2};
  }
  observe(c,n,credit,film,ref){
    const h=this.context;
    if(!h)return;
    const selected=receiver(h,c);
    if(selected>=0&&n&&!credit){
      const arm=setting(h,n.rows);
      if(arm){
        h.arm=arm;
        if(h.accents.includes(arm.cue)&&arm.cue!==h.target){
          assignTarget(h,this.history,arm.cue);
          h.proposal=undefined;
        }
      }
      const confirmed=arm?.p===selected;
      if(!confirmed)h.ignored.add(selected);
      if(!confirmed||selected!==h.proposal?.start)h.proposal=undefined;
      this.streak=confirmed?this.streak+1:0;
      return {selected,confirmed,arm};
    }
    if(!h.arm||!h.models||!(c.d===5||c.d===6&&h.glyphs.some(t=>contains(t.f.bbox,c.p))))return;
    const trace=itinerary(h,h.arm,film,this.beat);
    const persisted=n&&setting(h,n.rows);
    const same=!!trace?.ends.length||credit?true:persisted?.p===h.arm.p?false:undefined;
    const gate=this.access?.watch(h.gate,c.d,same,ref);
    if(!trace&&!credit&&persisted?.p===h.arm.p){
      h.channels.add(c.d);return {confirmed:false,unresponsive:c.d,...gate&&{gate}};
    }
    const origin=h.arm.p,prior=h.models.length;
    let models=explanation(h,origin,{credit,...trace});
    if(!models.length&&trace)models=explanation(h,origin,{credit,ends:trace.ends});
    if(!models.length)models=explanation(h,origin,{credit});
    const contradiction=!models.length;
    if(!contradiction){
      h.models=models;
      this.history=learnBindings(this.history,models.map(t=>t.fields));
    }
    if(trace?.period)this.beat=trace.period;
    if(credit||trace?.ends?.length){
      this.response.set(c.d,1+(this.response.get(c.d)??0));
      this.streak++;
    }
    if(credit)this.target=h.target;
    if(!credit)h.ignored.add(origin);
    const expected=h.proposal?.vote;
    const confirmed=!!expected&&expected.success===credit&&
      (!trace?.paths||encoded(trace.paths)===encoded(expected.paths));
    h.arm=persisted;h.channels.clear();h.proposal=undefined;
    return {confirmed,origin,trace,contradiction,prior,remaining:models.length,interfaces:[...this.response],...gate&&{gate}};
  }
}
