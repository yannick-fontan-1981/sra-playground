import {Investigation,click,numberOf} from './law-program.mjs';
import {consistent} from './permutations.ts';
import {disjointEffects} from './disjoint-effects.mjs';
import {inferOrbit} from './orbit-model.mjs';
import {compatible,spans} from './quantized-reserve.mjs';
import {markedOrbits,seeArrangement,options,opposite,inverse,backward,requirements,allowance,completed,arrangement,stock} from './marked-orbits.mjs';

const inventory={laws:['correspondence'],coherences:['C04','C11','C17'],onCredit:true};
const scope={laws:['transport'],coherences:['C04','C05','C21','C22'],onCredit:true};
const holding={laws:['reservation'],coherences:['C06','C18','C21','C27'],onCredit:true};
const conjunction={laws:['joint'],coherences:['C02','C07','C13','C23'],onCredit:true};
const budget={laws:['budget'],coherences:['C11','C21','C27'],onCredit:true};
const at=(m,c)=>numberOf(c)===6?m.controls.find(t=>t.pixels.includes([c.data.x,c.data.y].join())):undefined;

export function candidatesFor(m,v,after){
  const direct=inferOrbit(m.field,m.geometry,v,after);
  const swap=v.filter((k,i)=>k!==after[i]).length===2;
  const other=direct.length&&!swap?[]:disjointEffects(v,after,m.geometry.cycles);
  return {direct:direct.length,candidates:[...new Map([...direct,...other].map(p=>[p.join(),p])).values()]};
}

export function conjecture(m,control){
  if(!control||m.models.has(control.id))return;
  const oppositeControl=opposite(control,m.controls);
  const law=m.models.get(oppositeControl?.id);
  if(law?.length===1)return {from:oppositeControl.id,p:inverse(law[0])};
}
export function study(m,control,considerInverse=true){
  const v=m.values,law=m.models.get(control?.id)??[],ns=spans(m.ns,m.units,m.time+1,Math.round);
  const facts=[{...inventory,relation:'conserved-occupants',expect:stock(v),read:o=>o&&stock(o.values),
    rival:'the command duplicates, recolours or consumes a token'}];
  const forecasts=law.map(p=>arrangement(p,v));
  let credit;
  if(law.length){
    const distinct=forecasts.filter((a,i)=>i===forecasts.findIndex(t=>t.join()===a.join()));
    facts.push({...scope,relation:'joint-permutation',expect:distinct,read:o=>o?.values,
      compare:(a,u)=>u.some(p=>p.join()===a.join()),rival:'parallel tracks can advance independently or exchange contents at random'});
    const score=[...new Set(distinct.map(a=>completed(m.field,a)))];
    if(score.length===1)credit=score[0];
    if(score.length===1)facts.push({...conjunction,relation:'joint-completion',expect:score[0],read:(_o,_n,w)=>w,
      rival:'separate visits persist or individual target matches suffice'});
    const indices=v.flatMap((k,i)=>distinct.every(a=>a[i]===k)&&law.every(p=>p[i]===i)?[i]:[]);
    const desired=new Set(m.field.targets.values());
    const guard=indices.filter(i=>desired.has(v[i]));
    if(guard.length)facts.push({...holding,relation:'stationary-reserve',expect:guard.map(i=>[i,v[i]]),
      read:o=>o&&guard.map(i=>[i,o.values[i]]),rival:'the entire marked class moves regardless of local support'});
  }else if(control)facts.push({...scope,relation:'effective-control',expect:true,
    read:o=>o&&o.values.join()!==v.join(),rival:'the control is inactive, or every change is masked by repeated values'});
  const guess=considerInverse&&conjecture(m,control);
  if(guess)facts.push({...inventory,relation:'operate-in-reverse',expect:arrangement(guess.p,v),
    read:o=>o?.values,rival:'symmetry is cosmetic or the second control acts on a different track'});
  if(credit===false&&ns.length&&ns.length<m.units/2)facts.push({...budget,relation:'visible-reserve',expect:ns,
    read:(o,n,w)=>w?undefined:o?.reserve,onCredit:false,compare:(actual,u)=>u.includes(actual),
    rival:'only productive commands have a cost'});
  return facts;
}

export class JointOrbits extends Investigation{
  constructor(k,config={}){super(k,'joint-orbits');this.config=config}
  recognize(b){if(b.o.available_action_refs.join()==='ACTION6')return markedOrbits(b.rows)}
  decide(m,b){
    if(m.stop)return;
    const ops=options(m),left=allowance(m,b.left),v=m.values;
    const result=backward(m,v,left,ops),n=m.field.targets.size;
    if(!left||result.path?.length===0)return;
    const fresh=ops.find(t=>!m.models.has(t.id));
    const room=this.config.reserveFraction?left>=1.5*result.cost:left>=result.cost+2;
    const investigate=fresh&&result.cost>ops.length+2*n&&room;
    let trial;
    if(!this.config.noInverse&&fresh&&result.cost>2){
      const test=ops.map(op=>{
        const h=conjecture(m,op);
        return h?{...op,law:[h.p],hypothesis:h.from}:op;
      });
      if(test.some(t=>t.hypothesis!=null)){
        const option=backward(m,v,left,test);
        // Prefer an unmeasured channel when a procedure with a conjectural
        // step is still as long as a survey plus a round trip per demand.
        if(option.path?.length&&option.cost+1<result.cost&&(!investigate||option.cost<=ops.length+2*n)&&
          option.path.some(e=>test.find(t=>t.id===e.id).hypothesis!=null)){
          const first=test.find(t=>t.id===option.path[0].id);
          trial={first:first.id,estimated:option.cost,uncertain:option.path
            .map(e=>test.find(t=>t.id===e.id)).filter(t=>t.hypothesis!=null).map(t=>[t.id,t.hypothesis])};
        }
      }
    }
    const path=trial||investigate?undefined:result.path;
    const control=trial?ops.find(t=>t.id===trial.first):path?ops.find(t=>t.id===path[0].id):fresh??ops.find(t=>t.law.length>1&&
      new Set(t.law.map(p=>arrangement(p,v).join())).size>1);
    if(!control)return;
    const witness=path&&requirements(m.field,ops,path);
    if(path&&!witness)return;
    const situation=control.id+'@'+v.join();
    if(!path&&m.attempts.has(situation))return;
    const law=!path?'correspondence':witness.reserves.length?'reservation':n>1?'joint':'transport';
    return {command:click(control.point),law,strength:.996,cost:path?.length??1,
      evidence:{targets:[...m.field.targets],selected:control.id,known:ops.filter(t=>t.law.length).length,trial,
        calibrations:m.ns.length,remaining:left,examined:result.nodes,status:result.status,
        prior:m.proofs.get(control.id),comparison:m.comparison,preimages:witness},
      forecast:{mode:trial?'test-inverse':path?'compose':'measure',word:path?.map(t=>t.id),possible:control.law.length}};
  }
  foresee(m,b,c){
    m.address=at(m,c);
    return study(m,m.address,!this.config.noInverse).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return seeArrangement(m,w?n.film?.[0]??n.rows:n.rows)}
  revise(m,b,c,n,w,own,o,checks){
    const {values:v,address:t}=m;
    m.history.push({hash:b.o.frame_hash,v,time:m.time});
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    m.comparison=undefined;
    if(t)m.attempts.add(t.id+'@'+v.join());
    if(!w){
      m.time++;
      if(o)m.ns=compatible(m.ns,m.units,m.time,o.reserve,Math.round);
    }
    if(!o||v.length!==o.values.length||stock(v).join()!==stock(o.values).join()||
      w!==completed(m.field,o.values)){
      m.stop=true;return;
    }
    m.values=o.values;
    if(!t)return;
    const old=m.models.get(t.id)??[],same=m.values.join()===v.join();
    const supported=old.length?consistent(old,v,m.values):[];
    const revised=supported.length?supported:same?[]:candidatesFor(m,v,m.values).candidates;
    m.models.set(t.id,revised);
    if(revised.length)m.proofs.set(t.id,{ref:n.o.observation_ref,candidates:revised.length,
      support:revised[0].flatMap((i,j)=>revised.every(p=>p[j]!==j)?[j]:[])});
    else m.proofs.delete(t.id);
    if(own&&revised.length&&!w&&!old.length&&n.canUndo&&n.left>=2){
      const ops=options(m),stay=backward(m,m.values,allowance(m,n.left),ops);
      const undo=backward(m,v,n.left-1,ops);
      m.comparison={stay:stay.path?.length,undo:undo.path&&undo.path.length+1};
      if(!this.config.noRestore&&undo.path?.length&&(!stay.path||undo.cost+1<stay.cost))
        return {learned:true,blocked:true,back:1,reason:'the measured transport is cheaper to use after restoration',...m.comparison};
    }
    return {observed:t.id,possible:revised.length,excluded:old.length-supported.length,comparison:m.comparison};
  }
  restore(m,b,op){
    const i=op.host==='reset'?0:m.history.length-1,entry=m.history[i];
    if(!entry||entry.hash!==b.o.frame_hash)return false;
    m.history.length=i;m.values=entry.v;m.time=entry.time;m.stop=false;
    return true;
  }
}
