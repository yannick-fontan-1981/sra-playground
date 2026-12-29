// Try to falsify an apparent relation between an input available at choice
// time and a later response. No lab hypothesis gets a vote as a known fact.
import {prototypeLibrary,compareProspects,difference} from './conditioned.mjs';
import {opKey} from '../effects.mjs';
import {move,unit,locus} from '../scene.mjs';
import {physical,situations} from './situations.mjs';
import {sameEncoding as equal} from '../collections.mjs';

export const inputCounts=()=>({offered:0,changed:0,flat:0,issued:0,learned:0,declined:0,
  read:0,unread:0,rival:0,neutral:0,other:0,correct:0,simple:0,missing:0,novel:0,newCorrect:0,
  flatRead:0,flatRival:0,flatNeutral:0,flatOther:0,flatChanged:0,switchedRival:0,switchedNeutral:0,
  switchedOther:0,credit:0});

const canTry=p=>!!p&&!p.route&&['response','responseTo','activation'].includes(p.relation);
const finite=x=>Number.isSafeInteger(x);
const sizeOf=values=>Math.max(2,Math.min(8,Math.max(...values)-Math.min(...values)));
const address=c=>move(c.d)?unit[c.d]:c.p;
function before(scene,command,prior){
  const fields={};
  if(!prior)return fields;
  const p=address(command),q=address(prior.command),last=prior.readings;
  if(p){
    const kind=move(command.d)?'direction':'point';
    fields[kind]=p;
    if(q&&move(command.d)===move(prior.command.d)){
      fields[kind+'Length']=difference(p,q);
      fields[kind+'Delta']=[p[0]-q[0],p[1]-q[1]];
    }
  }
  if(command.p){
    const t=locus(scene,command.p);
    if(t){
      fields.area=t.area;fields.span=[t.a,t.b];
      fields.edge=t.margin;fields.copies=t.copies;
    }
  }
  if(last)for(const f of ['changed','central','perimeter','shifts','distances','appearing','disappearing'])
    if(finite(last[f]))fields[f]=last[f];
  return fields;
}
const witnesses=(rows,cell)=>rows.filter((_,i)=>i!==cell);
const valid=known=>known.every(r=>r&&!r.conflict&&r.cues)&&new Set(known.map(r=>r.ref)).size===3;
export class InputStudy{
  constructor(source,counts=inputCounts(),history=new Map(),index=prototypeLibrary){
    this.source=source;
    this.open=new WeakSet();
    source.readCues=before;
    this.counts=counts;this.history=history;this.index=index;
  }
  predict(s,c,test,cues=before(s,c,this.source.previous)){
    const {name,quantity,cell}=test;
    const rows=this.source.records.get(name);
    if(!rows||rows[cell])return;
    const known=witnesses(rows,cell);
    if(!valid(known))return;
    const maximum=s.w*s.h*(quantity==='distances'?s.w+s.h:1);
    const values=rows.map(t=>t?.value??null),refs=rows.map(t=>t?.ref??null);
    const size=sizeOf(known.map(t=>t.value));
    const support=Math.min(...known.map(t=>t.count));
    const candidates=[];
    for(const [feature,v]of Object.entries(cues)){
      const signals=rows.map((x,i)=>i===cell?v:x?.cues?.[feature]);
      if(signals.some(x=>x==null)||equal(signals[cell],signals[cell^1]))continue;
      const claim=compareProspects(this.index(size),signals,values,cell,{maximum});
      if(!claim||claim.rival==null)continue;
      const {rival,neutral,rivalWitness,flat,families}=claim;
      const key=JSON.stringify([name,quantity,feature,claim.group,size,
        (rival-neutral)/claim.unit,rivalWitness.family,rivalWitness.name]);
      const counts=this.history.get(key)??{live:0,inert:0,other:0};
      const total=counts.live+counts.inert+counts.other;
      // An unfamiliar transfer earns a chance to be tested. A contradiction
      // lowers its value. Give each family one voice, never one per copy.
      const challenge=(counts.live+1)/(total+2);
      const value=Number(!values.includes(rival))*support/(support+1)*
        families/(families+1)*challenge;
      candidates.push({key,feature,signals,live:rival,neutral,flat,source:rivalWitness,
        alternatives:claim.options,simple:claim.elementary,total,counts:{...counts},value,families});
    }
    candidates.sort((a,b)=>b.value-a.value||b.families-a.families);
    const candidate=candidates[0];
    if(!candidate)return;
    const {live,neutral,counts}=candidate;
    return {...test,command:opKey(c),values,refs,...candidate,
      forecast:counts.live>counts.inert+counts.other?live:neutral};
  }
  propose(scene,initial,plans,left,tried,actual=c=>c){
    if(!this.source.previous||!initial)return;
    const stats=this.counts,cache=new Map();
    const match=p=>{
      const command=actual(p.command,p),id=opKey(command);
      if(!cache.has(id)){
        let answer;
        const inputs=before(scene,command,this.source.previous);
        for(const test of situations(scene,command,this.source.previous)){
          const t=this.predict(scene,command,test,inputs);
          if(t&&(!answer||t.value>answer.value))answer=t;
        }
        cache.set(id,answer);
      }
      return cache.get(id);
    };
    const start=match(initial);
    let proof=start,choice=initial,gain=0;
    if(canTry(initial)&&left>=3&&plans?.length&&plans[0].relation===initial.relation&&
       opKey(plans[0].command)===opKey(initial.command))for(const plan of plans){
      if(!canTry(plan)||plan.relation!==initial.relation||opKey(plan.command)===opKey(initial.command)||
        tried(plan.command))continue;
      const cost=initial.utility-plan.utility;
      if(!(cost>=0&&cost<.05))continue;
      const t=match(plan);
      if(!t||!t.value||!t.families||t.counts.inert+t.counts.other>t.counts.live)continue;
      stats.offered++;
      const benefit=.1*(t.value-(start?.value??0))-cost;
      if(benefit>gain){gain=benefit;choice=plan;proof=t}
    }
    if(!proof)return;
    stats.issued++;stats.changed+=Number(!!gain);stats.flat+=Number(proof.flat);
    stats.learned+=Number(!!proof.total);stats.declined+=Number(proof.forecast===proof.neutral);
    const ticket={...proof,gain,changed:!!gain,initial:opKey(actual(initial.command,initial))};
    this.open.add(ticket);
    return {choice,proof:ticket};
  }
  observe(event,command,proof,credit=false){
    if(!proof||!this.open.delete(proof))return;
    const stats=this.counts,s=event?.old?.raw??event?.old;
    const reading=!credit&&s&&physical(event);
    const same=reading&&command&&!proof.refs.includes(event.ref)&&opKey(command)===proof.command&&
      equal(before(s,command,this.source.previous)[proof.feature],proof.signals[proof.cell])&&
      situations(s,command,this.source.previous).some(t=>t.cell===proof.cell&&t.name===proof.name&&
        t.quantity===proof.quantity);
    if(credit)stats.credit++;
    const observed=same?reading[proof.quantity]:undefined;
    if(!finite(observed)){stats.unread++;return {measured:false}}
    const novel=!proof.values.includes(observed),right=observed===proof.forecast;
    const effect=observed===proof.live?'rival':observed===proof.neutral?'neutral':'other';
    const limit=effect[0].toUpperCase()+effect.slice(1);
    stats.read++;stats[effect]++;stats.correct+=Number(right);
    stats.simple+=Number(proof.simple===observed);stats.missing+=Number(effect==='other'&&!proof.alternatives.includes(observed));
    stats.novel+=Number(novel);stats.newCorrect+=Number(novel&&right);
    if(proof.flat){stats.flatRead++;stats['flat'+limit]++;stats.flatChanged+=Number(proof.changed)}
    if(proof.changed)stats['switched'+limit]++;
    const previous=this.history.get(proof.key)??{live:0,inert:0,other:0};
    const field={rival:'live',neutral:'inert',other:'other'}[effect];
    this.history.set(proof.key,{...previous,[field]:previous[field]+1});
    return {measured:true,observed,effect,right,novel};
  }
}
