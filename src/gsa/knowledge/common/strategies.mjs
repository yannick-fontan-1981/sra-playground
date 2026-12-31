// A strategy acts on the observable history, not the index of a possible
// world. A witness is a complete, already checked physical trace under ONE
// hypothesis. Recombination is allowed between disjoint observations only.
import {canonical,plain} from './knowledge.mjs';
import {rank} from './comparison.mjs';
import {record} from '../atlas/catalogue.mjs';

const uniq=xs=>Array.from(new Set(xs));
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const compare=(a,b)=>a<b?-1:a>b?1:0;
const requireProof=(x,why)=>{if(!x)throw Error(why)};
const choices=['preserve','information','first','disconnected'];
const readKey=(step,visible)=>step.credit?'credit':visible?canonical(step.seen):'null';
const utterance=cmd=>canonical(cmd);
const stamp=t=>canonical(t.steps.map(v=>v.command));

function check(rows,size,horizon){
  requireProof(natural(size)&&size>0&&size<=32&&natural(horizon),'scenario-domain');
  plain(rows);
  const coherent=new Map();
  for(const row of rows){
    record(row,['world','steps'],['pending']);
    if(row.pending!=null)requireProof(Array.isArray(row.pending)&&
      row.pending.every(x=>typeof x==='string'&&x.length)&&
      uniq(row.pending).length===row.pending.length,'invalid-continuation-requirement');
    requireProof(natural(row.world)&&row.world<size&&row.steps.length>0&&
      row.steps.length<=horizon,'invalid-completion');
    let prefix=''+row.world;
    for(const [i,step] of row.steps.entries()){
      record(step,['command','seen','credit']);
      const c=step.command;
      record(c,c.d===6?['d','p']:['d']);
      requireProof(Number.isSafeInteger(c.d)&&c.d>0&&
        (c.d!==6||Array.isArray(c.p)&&c.p.length===2&&c.p.every(natural)),'bad-command');
      requireProof(step.seen===null||Array.isArray(step.seen)&&
        step.seen.every(Number.isSafeInteger),'invalid-reading');
      requireProof(step.credit===(i===row.steps.length-1)&&(!step.credit||step.seen==null),
        'credit-boundary');
      prefix+='|'+utterance(c);
      const v=readKey(step,true);
      requireProof(!coherent.has(prefix)||coherent.get(prefix)===v,'incompatible-effects-within-world');
      coherent.set(prefix,v);
    }
  }
}

// A certificate is checked against the actual selected branches, not just
// membership of the first gesture in each world's set of possibilities.
export function follows(tree,row,visible=true){
  for(const s of row.steps){
    if(!tree||utterance(s.command)!==utterance(tree.command))return false;
    if(s.credit)return tree.credit.includes(row.world);
    tree=tree.after.find(t=>t.reading===readKey(s,visible))?.then;
  }
  return false;
}

const exhaust=Symbol('resource-limit');
export function weave({rows,size,horizon,cost,visible=true,policy='preserve',risk=false,previous,externalRank=false}){
  check(rows,size,horizon);
  requireProof(choices.includes(policy),'unknown-policy');
  const scenarios=Array.from({length:size},(_,i)=>i);
  const roots=[],costs={rows:rows.length,checks:0,forks:0,nodes:0,comparisons:0,maxDepth:0};
  const no=(reason)=>({reason,roots,costs,missing:scenarios.filter(k=>!rows.some(r=>r.world===k))});
  const pay=(n=0,m=1)=>{
    if(!cost.assess(n,m))throw exhaust;
    costs.checks+=m;
  };
  const shortest=(a,b)=>a.steps.length-b.steps.length||compare(stamp(a),stamp(b));
  const base=rows.slice().sort(shortest);
  const distinct=uniq(rows.map(r=>r.world)).sort((a,b)=>a-b);
  const key=previous&&utterance(previous);
  const order=policy==='information'?[0,2,3,4,1]:[0,1,2,3,4];
  const track=rows.some(t=>t.pending!=null);
  if(track)order.splice(1,0,5);
  function build(group,depth){
    costs.maxDepth=Math.max(costs.maxDepth,depth+1);
    const buckets=Map.groupBy(group,r=>utterance(r.steps[depth].command));
    const options=[];
    for(const [cmd,lines]of buckets){
      const branch=buckets.size>1;
      pay(Number(branch),lines.length);
      costs.nodes++;
      if(branch)costs.forks++;
      const command=lines[0].steps[depth].command;
      const bins=Object.groupBy(lines,r=>readKey(r.steps[depth],visible));
      const credit=uniq((bins.credit??[]).map(r=>r.world)).sort((a,b)=>a-b);
      const after=[];
      for(const reading of Object.keys(bins).sort()){
        if(reading==='credit')continue;
        const then=build(bins[reading],depth+1);
        after.push({reading,then});
      }
      const children=after.map(x=>x.then);
      const kept=credit.concat(children.flatMap(t=>t.kept)).sort((a,b)=>a-b);
      requireProof(kept.length===uniq(kept).length,'double-counted-world');
      const span=1+Math.max(0,...children.map(t=>t.span));
      const informative=uniq(children.map(t=>utterance(t.command))).length>1;
      const gain=informative?span-1:Math.max(0,...children.map(t=>t.information));
      const next=children.length>1?1:1+(children[0]?.common??0);
      const hold=Number(depth===0&&cmd===key);
      const values=[kept.length,-span,gain,hold,next];
      // Keep separate worlds. A branch requiring an extra event cannot
      // claim the same rights as an equally good unconditional witness.
      const pending=track?[
        ...credit.filter(w=>bins.credit.filter(t=>t.world===w).every(t=>t.pending?.length)),
        ...children.flatMap(t=>t.pending)
      ].sort((a,b)=>a-b):null;
      if(track)values.push(-pending.length);
      options.push({command,after,credit,kept,span,information:gain,common:next,values,
        ...track&&{pending}});
    }
    if(depth===0)roots.push(...options);
    if(depth===0&&externalRank)return; // The emitter compares all validated roots once.
    if(options.length===1)return options[0];
    if(policy==='first')return options[0];
    costs.comparisons++;
    const best=rank(options.map(t=>t.values),order,cost);
    if(!best?.length)throw exhaust;
    return options[best[0]];
  }

  if(!rows.length)return no('no-witness');
  try{
    pay(0,rows.reduce((s,r)=>s+r.steps.length,0));
    const best=build(base,0);
    // Validate every candidate before granting or withholding the right
    // to change the choice. The actual cost may not depend on this switch.
    const witnessed=new Map();
    for(const root of roots){
      const certificates=[];
      for(const k of root.kept){
        const i=rows.findIndex(r=>{
          if(track&&!root.pending.includes(k)&&r.pending?.length)return false;
          if(r.world!==k||utterance(r.steps[0].command)!==utterance(root.command))return false;
          pay(0,r.steps.length);
          return follows(root,r,visible);
        });
        requireProof(i>=0,'spliced-scenarios');
        certificates.push(i);
      }
      witnessed.set(root,certificates);
    }
    if(externalRank)return {validated:true,roots,costs,
      missing:scenarios.filter(k=>!distinct.includes(k))};
    const plan=policy==='disconnected'?roots[0]:best;
    const witnesses=witnessed.get(plan);
    const sacrificed=distinct.filter(k=>!plan.kept.includes(k));
    const missing=scenarios.filter(k=>!distinct.includes(k));
    const contested=!!(sacrificed.length||missing.length);
    const blocked=contested&&!risk&&policy!=='first'&&policy!=='disconnected';
    return {plan,preferred:best.command,roots,missing,sacrificed,witnesses,costs,
      ...blocked?{reason:missing.length?'unproved-continuation':'incompatible-before-evidence'}:
        {command:plan.command}};
  }catch(e){
    if(e!==exhaust)throw e;
    return no('search-limit');
  }
}
