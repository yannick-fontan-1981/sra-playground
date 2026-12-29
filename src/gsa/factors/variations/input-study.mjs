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
// Presence and intervention are two different questions. One vote per
// decision at each stage, even with several physical measurements.
export const activityCounts=()=>({called:0,first:0,empty:0,prior:0,records:0,present:0,gap:0,ready:0,stable:0,varied:0,original:0,repeatedReady:0,repeatedStable:0,recovered:0,eligible:0,room:0,menu:0,aligned:0,alternative:0,fresh:0,cheap:0,nominated:0,valuable:0,allowed:0,chosen:0,protected:0,protectedMatch:0,protectedMeasured:0,protectedCorrect:0,promoted:0,presented:0,offeredVarying:0,observedVarying:0,liveVarying:0,choiceVarying:0,couldExplain:0,toLearn:0,outside:0,unseen:0,tested:0,correct:0,stableSimple:0,repeat:0,rightMore:0,lostMore:0,altered:0,unmeasured:0});
function ladder(g,items,stats){
  const marks=new Set();
  const repeats=[];
  for(const {name,cell} of items){
    const rows=g.records.get(name);
    if(!rows)continue;
    marks.add('records');
    const filled=!!rows[cell],known=witnesses(rows,cell);
    marks.add(filled?'present':'gap');
    if(!known.every(Boolean))continue;
    marks.add(filled?'repeatedReady':'ready');
    if(!valid(known))continue;
    marks.add(filled?'repeatedStable':'stable');
    if(filled)repeats.push({name,cell});
    else if(new Set(known.map(r=>r.value)).size>=2)marks.add('varied');
  }
  for(const key of marks)stats[key]++;
  return repeats;
}
function affordance(initial,plans,left,tried,t){
  if(!canTry(initial))return;
  t.eligible++;
  if(left<3)return;
  t.room++;
  if(!plans?.length)return;
  t.menu++;
  if(plans[0].relation!==initial.relation||opKey(initial.command)!==opKey(plans[0].command))return;
  t.aligned++;
  const set=plans.filter(p=>canTry(p)&&p.relation===initial.relation&&opKey(p.command)!==opKey(initial.command));
  if(!set.length)return;
  t.alternative++;
  const fresh=set.filter(p=>!tried(p.command));
  if(!fresh.length)return;
  t.fresh++;
  if(fresh.some(p=>initial.utility-p.utility>=0&&initial.utility-p.utility<.05))t.cheap++;
}
export class InputStudy{
  constructor(source,counts=inputCounts(),history=new Map(),index=prototypeLibrary){
    this.source=source;
    this.open=new WeakSet();
    source.readCues=before;
    this.counts=counts;this.history=history;this.index=index;
  }
  // For the original action only. In the repeat control, the measurement
  // of exactly the same cell is retained by an independent baseline.
  // It is never fed into the three-witness prediction.
  monitor(scene,initial,plans,left,tried,actual,first){
    const c=actual(initial.command,initial),source=this.source,t=this.activity;
    t.prior++;
    const items=situations(scene,c,source.previous);
    if(!items.length)t.empty++;
    const repeated=ladder(source,items,t);
    const locked=!canTry(initial);
    t.protected+=Number(locked);
    affordance(initial,plans,left,tried,t);
    if(first){
      t.original++;
      t.protectedMatch+=Number(locked);
      return;
    }
    if(!repeated.length)return;
    const inputs=before(scene,c,source.previous);
    let best;
    for(const {name,cell}of repeated){
      const test=items.find(i=>i.name===name&&i.cell===cell);
      const p=this.predict(scene,c,test,inputs,true);
      if(p&&(!best||p.value>best.value))best=p;
    }
    if(!best)return;
    t.recovered++;
    this.prospective={...best,baseline:source.records.get(best.name)[best.cell].value};
  }
  checkMonitor(event,command,credit){
    const p=this.prospective,t=this.activity;
    this.prospective=undefined;
    if(!p)return;
    const s=event?.old?.raw??event?.old;
    const value=!credit&&s&&command&&opKey(command)===p.command&&!p.refs.includes(event.ref)&&
      equal(before(s,command,this.source.previous)[p.feature],p.signals[p.cell])&&
      situations(s,command,this.source.previous).some(r=>r.name===p.name&&r.cell===p.cell&&r.quantity===p.quantity)?
        physical(event)?.[p.quantity]:undefined;
    if(!finite(value)){t.unmeasured++;return}
    const right=value===p.forecast,repeat=value===p.baseline;
    t.tested++;t.correct+=Number(right);
    t.stableSimple+=Number(p.simple===value);
    t.repeat+=Number(repeat);t.rightMore+=Number(right&&!repeat);t.lostMore+=Number(!right&&repeat);
    t.altered+=Number(p.baseline!==p.forecast);
  }
  predict(s,c,test,cues=before(s,c,this.source.previous),hide=false){
    const {name,quantity,cell}=test;
    const stored=this.source.records.get(name);
    const rows=hide?stored?.map((r,i)=>i===cell?null:r):stored;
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
    const flow=this.activity;
    if(flow){
      this.prospective=undefined;
      flow.called++;flow.first+=Number(!this.source.previous);
    }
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
    if(flow)this.monitor(scene,initial,plans,left,tried,actual,start);
    let proof=start,choice=initial,gain=0;
    let found=false,valuable=false,allowed=false;
    if(canTry(initial)&&left>=3&&plans?.length&&plans[0].relation===initial.relation&&
       opKey(plans[0].command)===opKey(initial.command))for(const plan of plans){
      if(!canTry(plan)||plan.relation!==initial.relation||opKey(plan.command)===opKey(initial.command)||
        tried(plan.command))continue;
      const cost=initial.utility-plan.utility;
      if(!(cost>=0&&cost<.05))continue;
      const t=match(plan);
      if(!t)continue;
      found=true;
      if(!t.value||!t.families)continue;
      valuable=true;
      if(t.counts.inert+t.counts.other>t.counts.live)continue;
      allowed=true;
      stats.offered++;
      const benefit=.1*(t.value-(start?.value??0))-cost;
      if(benefit>gain){gain=benefit;choice=plan;proof=t}
    }
    if(flow){
      flow.nominated+=Number(found);flow.valuable+=Number(valuable);
      flow.allowed+=Number(allowed);flow.chosen+=Number(!!gain);
    }
    if(!proof)return;
    if(flow){
      flow.presented++;
      flow.promoted+=Number(proof.forecast===proof.live);
      flow.offeredVarying+=Number(!proof.values.includes(proof.live));
      flow.choiceVarying+=Number(!proof.values.includes(proof.forecast));
    }
    stats.issued++;stats.changed+=Number(!!gain);stats.flat+=Number(proof.flat);
    stats.learned+=Number(!!proof.total);stats.declined+=Number(proof.forecast===proof.neutral);
    const ticket={...proof,gain,changed:!!gain,initial:opKey(actual(initial.command,initial))};
    if(flow&&!canTry(initial))(this.locks??=new WeakSet()).add(ticket);
    this.open.add(ticket);
    return {choice,proof:ticket};
  }
  observe(event,command,proof,credit=false){
    if(this.activity)this.checkMonitor(event,command,credit);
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
    if(this.activity){
      const t=this.activity;
      if(this.locks?.has(proof)){
        t.protectedMeasured++;
        t.protectedCorrect+=Number(right);
      }
      if(novel){
        t.observedVarying++;
        t.liveVarying+=Number(effect==='rival');
        t.couldExplain+=Number(proof.alternatives.includes(observed));
        t.outside+=Number(!proof.alternatives.includes(observed));
        t.toLearn+=Number(!proof.total);
        t.unseen+=Number(!proof.values.includes(proof.live));
      }
    }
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
