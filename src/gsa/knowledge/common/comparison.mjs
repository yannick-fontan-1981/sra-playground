// One comparison for every requested effect. No historical score,
// proposer order, vote count or chosen command is an input.
import {canonical} from './knowledge.mjs';
import {validates} from './contrast-inquiry.mjs';
import {validUse} from './effect-uses.mjs';

export const criteria=Object.freeze(['confirmed','open-ends','convention','time-to-fork',
  'information','keeps-commitment','recovery','shortness','exposure']);
const shape=x=>x.steps.length;
const all=criteria.map((_,i)=>i);
const useful=[0,1,2,4,3,5,6,7,8];
const simple=[7];
const first=(a,b)=>a.length-b.length||(a.stamp<b.stamp?-1:a.stamp>b.stamp?1:0);
const distinct=a=>[...new Set(a)];
const same=(a,b)=>canonical(a)===canonical(b);
const ok=(v,s)=>Number.isSafeInteger(v)&&v>=0&&v<s;
const legal=(cmd,input)=>input.menu.includes(cmd.d)&&(cmd.d!==6?
  cmd.p==null:Array.isArray(cmd.p)&&cmd.p.length===2&&ok(cmd.p[0],input.frame[0].length)&&ok(cmd.p[1],input.frame.length));

function demandEnd(p,b){
  const paid=new Set();
  const sequence=b.pairs?.map(t=>t[1])??b.sites??p.done.flat();
  for(const i of sequence)paid.add(i);
  return b.remaining.every(i=>paid.has(i));
}
// Recheck a concrete trace, including delayed discriminating evidence.
// In particular a correct terminal permutation cannot vindicate a wrong click.
function followsObservable(e,x){
  let node=e.tree;
  for(const [i,cmd] of x.commands.entries()){
    if(!node||!same(node.command,cmd))return false;
    if(i+1===x.commands.length)return node.credit.includes(x.world);
    const key=e.visible?canonical(x.effects[i]??null):'null';
    node=node.after.find(t=>t.reading===key)?.then;
  }
  return false;
}
function sameRealization(e,x,id,pairs){
  const path=e.paths.find(a=>a.id===id);
  if(!path||!pairs.length||!x.syntax)return false;
  const steps=[];
  const [i,j]=pairs[0];
  if(x.held&&x.held[1]!==[i,j][x.held[0]])return false;
  const finish=path.commands.at(-1);
  if(finish.d===6||finish.d===7)return false;
  if(path.commands[0].d!==6){
    if(x.held||x.syntax.asked||!x.syntax.ends||!same(path.effects[0],[1])&&!same(path.effects[0],[-1]))return false;
    steps.push(finish);
  }
  for(const [k,[a,b]]of pairs.entries()){
    if(k||!x.held||x.held[0])steps.push({d:6,p:x.loose[a]});
    if(k||!x.held||!x.held[0])steps.push({d:6,p:x.empty[b]});
  }
  return same(path.commands,[...steps,finish]);
}
function verify(p,input,requests){
  if(p.evidence){
    const e=p.evidence;
    if(!same(e.tree.command,p.steps[0])||e.paths.length!==p.scope.length||
       e.tree.span>input.remaining||e.paths.some(x=>x.commands.length>input.remaining||
         !same(x.commands[0],p.steps[0])||x.commands.some(c=>!legal(c,input))||
         !p.scope.includes(x.id)||!followsObservable(e,x)))
      return 'inconsistent-observable-prefix';
  }
  if(!p.steps.length||p.steps.some(t=>!legal(t,input)))return 'unavailable-command';
  if(p.steps.length>input.remaining)return 'unaffordable';
  if(!p.scope.length||p.scope.some(id=>!requests.find(t=>t.id===id&&t.ref===p.ref)))return 'no-current-warrant';
  for(const id of p.scope){
    const r=requests.find(t=>t.id===id);
    const b=p.basis.filter(t=>t.id===id);
    if(r.relation.relation!=='response'&&(!b.length||!b.some(t=>demandEnd(p,t))))return 'incomplete-outcome';
    const x=r.relation;
    if(x.relation==='response'&&(x.witness?!validUse(p,x,r):!validates(p,x)||r.law.effect!=='distinguish'))return 'unbound-contrast';
    if(p.variants){
      const compatible=p.variants.filter(v=>v.id===id);
      if(!compatible.length||!compatible.every(v=>{
        if(p.evidence&&!sameRealization(p.evidence,x,id,v.pairs))return false;
        const pairs=x.bindings.concat(v.pairs);
        if(new Set(pairs.map(t=>t[0])).size!==x.types.length||
          new Set(pairs.map(t=>t[1])).size!==x.types.length||!p.evidence&&!same(v.pairs[0],p.first))return false;
        return r.law.outcomes.some(a=>pairs.every(([i,j])=>a[j]===x.types[i]));
      }))return 'inconsistent-realization';
    }
  }
}
function evaluate(p,requests,plan,policy){
  const applicable=requests.filter(r=>r.ref===p.ref);
  const alive=applicable.filter(t=>p.scope.includes(t.id));
  const lost=applicable.filter(t=>!p.scope.includes(t.id));
  const observations=alive.flatMap(r=>r.law.sense!=null&&r.law.effect!=='check'?[r.measure]:[]);
  const cues=distinct(observations.map(m=>policy==='early'?m.early:m.reading).filter(t=>t!=null));
  const sense=policy!=='uncued'&&cues.length===1?cues[0]:null;
  const favoured=sense!=null&&alive.some(r=>r.law.sense===sense);
  const ambiguous=lost.some(r=>r.law.sense!=null)&&sense==null&&!p.permitRisk;
  const live=alive.map(t=>t.law.assumption);
  const risk=lost.map(t=>t.law.assumption);
  const span=p.shared??p.earliest;
  const evidence=p.info.filter(t=>t.in>0&&t.in<shape(p));
  const earlier=evidence.length?shape(p)-Math.min(...evidence.map(t=>t.in)):0;
  // The action list can be a single command although the obligation
  // continues. Use only a prospective difference before its resolution.
  const m=p.measurement;
  // Value an observation by the distinct pending questions it can
  // also change. Verify references in this reading and count each once.
  const linked=new Set(applicable.filter(t=>!p.scope.includes(t.id)&&
    m?.affects?.includes(t.id)&&t.measure?.affected?.includes(m.signal)).map(t=>t.law.test));
  const valuation=m&&m.after>0&&m.after<m.before&&m.signal!==m.alternative?
    Math.max(1+linked.size,earlier,m.separated??0):earlier;
  const keep=!!plan?.steps?.length&&same(p.steps[0],plan.steps[0]);
  const interruption=Number(!!plan?.steps?.length&&!keep);
  const switches=Number(p.sideEffects.includes('revisit'));
  const gains=[-lost.filter(t=>t.law.protect).length,-lost.length,Number(favoured),span,
    valuation,Number(keep),-interruption-switches,-shape(p),-p.exposure];
  // The same criterion as for an allocation whose later readings
  // have not been proved feasible. Preserve the alternatives and
  // allow a conditional project when no safer witness is available.
  if(p.depends?.length){
    gains.push(-p.depends.length);
    return {live,risk,sense,ambiguous,gains,span,keep,interruption,
      requires:p.scope.map(id=>({id,conditions:p.depends}))};
  }
  const unresolved=p.evidence?.tree.pending;
  if(unresolved){
    gains.push(-unresolved.length);
    return {live,risk,sense,ambiguous,gains,span,keep,interruption,
      requires:p.evidence.paths.filter(t=>unresolved.includes(t.world)).map(t=>({id:t.id,conditions:t.pending}))};
  }
  return {live,risk,sense,ambiguous,gains,span,keep,interruption};
}
function direct(gains,order){
  let best=[];
  for(let i=0;i<gains.length;i++){
    const j=best[0];
    if(j==null){best=[i];continue}
    const why=order.find(k=>gains[i][k]!==gains[j][k]);
    if(why==null)best.push(i);
    else if(gains[i][why]>gains[j][why])best=[i];
  }
  return best;
}
export function rank(gains,priority,cost){
  const m='reasoning.optimize.lex';
  if(!cost.assess(1,gains.length*priority.length))return;
  if(!cost.q)return direct(gains,priority);
  return cost.q.ask(m,{[m+'#priority']:priority,[m+'#gains']:gains},'preserve-feasible-outcomes').value;
}
export function compare({requests,offers,input,cost,previous,policy='protect',invertInfluence=false}){
  const rows=[],rejected=[];
  for(const [index,p] of offers.entries()){
    const checks=p.evidence?.paths.reduce((n,t)=>n+2*t.commands.length,0)??0;
    const recheck=p.uses?.operation?requests.find(r=>r.id===p.scope[0])?.relation.witness:null;
    const work=recheck?p.steps.length*(recheck.observations+1)*(2+recheck.inputs.length+2*recheck.states.length):0;
    if(!cost.assess(0,p.steps.length+p.basis.length*p.steps.length+checks+work))return {lack:'comparison-capacity',rows,rejected};
    const reason=verify(p,input,requests);
    if(reason){rejected.push({index,reason});continue}
    rows.push({index,length:shape(p),stamp:canonical(p.steps),
      ...evaluate(p,requests,previous,policy)});
  }
  if(!rows.length)return {lack:'no-admissible-project',rows,rejected};
  rows.sort(first);
  const guarded=rows.some(t=>t.gains.length>criteria.length);
  if(guarded)for(const t of rows)if(t.gains.length===criteria.length)t.gains.push(0);
  const labels=guarded?[...criteria,'unestablished-continuation']:criteria;
  const order=policy==='information'?useful.slice():
    policy==='early'?[2,7,8]:policy==='first'?simple:all.slice();
  if(guarded&&order.includes(1))order.splice(order.indexOf(1)+1,0,criteria.length);
  // Rights removal pays for the complete original comparison. Only the
  // deciding link is cut. It falls back to the first verified projection.
  const indices=rank(rows.map(t=>t.gains),order,cost);
  if(!indices?.length)return {lack:'comparison-unavailable',rows,rejected};
  const top=rows[indices[0]];
  const blocked=top.ambiguous&&!['first','unlinked'].includes(policy);
  let outcome=policy==='unlinked'?rows[0]:top;
  const inherited=rows.some(t=>offers[t.index].conditioned);
  if(inherited){
    // Compute the counterfactual winner in either arm at the same cost.
    if(!cost.assess(0,rows.length*order.length))return {lack:'comparison-unavailable',rows,rejected};
    const ordinary=rows.filter(t=>!offers[t.index].conditioned);
    if(!ordinary.length)return {lack:'no-control-outcome',rows,rejected};
    const control=direct(ordinary.map(t=>t.gains),order);
    if(offers[outcome.index].watch)outcome=ordinary[control[0]];
  }
  const hasMeasurement=rows.some(t=>offers[t.index].measurement);
  if(hasMeasurement){
    if(!cost.assess(0,rows.length*order.length))return {lack:'comparison-unavailable',rows,rejected};
    const neutral=rows.map(t=>t.gains.map((gain,i)=>
      i===4&&offers[t.index].measurement?0:gain));
    const control=direct(neutral,order);
    if(offers[outcome.index].measurement?.defer)outcome=rows[control[0]];
  }
  let issue;
  if(offers[outcome.index].contested){
    // A convention can only rerank existing feasible alternatives.
    // Keep the full unmodified answer if no alternative is available.
    const group=rows.filter(t=>!offers[t.index].contested);
    if(group.length&&cost.assess(0,group.length*order.length)){
      const former=outcome;
      const alt=group[direct(group.map(t=>t.gains),order)[0]];
      const q=offers[former.index].contested;
      const changed=!same(offers[former.index].steps[0],offers[alt.index].steps[0]);
      issue={from:former.index,to:alt.index,changed,question:q.issue,
        alternative:q.alternative,prior:offers[former.index].steps[0],proposed:offers[alt.index].steps[0]};
      if(changed&&!q.defer)outcome=alt;
    }
  }
  const ties=indices.map(i=>rows[i].index);
  if(invertInfluence&&ties.length>1&&outcome.index===ties[0]&&
     ties.every(j=>offers[j].uses?.operation)){
    outcome=rows[indices.at(-1)];
  }
  const answer={rows,rejected,...issue&&{issue},order:order.map(i=>labels[i]),ties,
    preferred:top.index,...blocked?{lack:'ambiguous-without-witness'}:{chosen:outcome.index}};
  for(const other of rows){
    delete other.stamp;
    if(other.index===outcome.index)continue;
    const decisive=order.find(i=>other.gains[i]!==outcome.gains[i]);
    rejected.push({index:other.index,reason:issue?.changed&&other.index===issue.from?'competing-role':
        policy==='unlinked'||offers[other.index].watch||offers[other.index].measurement?.defer?'right-removed':
      decisive==null?'stable-tie':labels[decisive]});
  }
  return answer;
}
