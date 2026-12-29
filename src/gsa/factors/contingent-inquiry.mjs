// Compare contingent experiments on the *same* finite explanations.
// A branch is indexed by the paid observation, never the private cause.
// Each intervention is used at most once. If continuing requires a
// restoration, the caller must arrange and verify it before advancing.
import {encoded,indices} from './collections.mjs';
import {verify} from './inquiry-methods.mjs';
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const empty=()=>({hits:0,cost:0,height:0,cases:[],branches:new Map()});
const better=(x,y)=>!y||x.hits>y.hits||x.hits===y.hits&&
  (x.cost<y.cost||x.cost===y.cost&&x.height<y.height);
export function nextExperiment(tree,observed){
  if(!tree||verify({observed,predicted:observed})!==true)return;
  return tree.branches.get(encoded(observed))??tree.branches.get('*');
}
function prepare(effect){
  if(!effect)return;
  if(effect.goal===true)return {won:true};
  if(effect.goal!==false||effect.stop)return;
  const signal=effect.signal;
  if(!valid(effect.restore??0))throw RangeError('Unknown restoration cost');
  if(verify({observed:signal,predicted:signal})===true)
    return {key:encoded(signal),restore:effect.restore??0};
}
export function inquiryTree({worlds,choices,predict,budget,depth=4,
    protect=[],limit=12000,read=true}){
  if(![budget,depth,limit].every(valid)||depth>12||choices.length>32||worlds.length>512)
    throw RangeError('Unbounded conditional search');
  if(choices.some(t=>!valid(t.cost)||!t.cost||!valid(t.restore??0)))
    throw RangeError('Experiments require a positive cost');
  if(protect.some(i=>!valid(i)||i>=worlds.length))throw RangeError('Unknown case to protect');
  const required=new Set(protect),memo=new Map();
  const table=choices.map(q=>worlds.map(w=>prepare(predict(w,q))));
  let work=0,cut=false,reuse=0;
  function choose(live,available,left,steps){
    const label=[left,steps,available.join(','),live.join(',')].join('/');
    if(memo.has(label)){reuse++;return memo.get(label)}
    const must=live.filter(i=>required.has(i));
    let best=must.length?undefined:empty();
    if(steps&&left&&live.length)for(const k of available){
      const action=choices[k];
      if(action.cost>left)continue;
      if(work>=limit){cut=true;break}
      work++;
      const candidate=empty(),groups=new Map(),restore=action.restore??0;
      const remaining=left-action.cost-restore;
      candidate.choice=action;
      candidate.index=k;
      candidate.height=1;
      candidate.cost=live.length*action.cost;
      for(const i of live){
        const outcome=table[k][i];
        if(outcome?.won){candidate.cases.push(i);continue}
        if(outcome?.key==null||remaining<=0||steps===1)continue;
        const symbol=read?outcome.key:'*';
        if(!groups.has(symbol))groups.set(symbol,[]);
        groups.get(symbol).push(i);
      }
      let complete=true;
      const rest=available.filter(i=>i!==k);
      for(const [symbol,group]of groups){
        // Outcomes with an indistinguishable reading share the same
        // next decision. Allow for the largest cost compatible with it.
        const charge=Math.max(...group.map(i=>table[k][i].restore));
        if(remaining<=charge)continue;
        const follow=choose(group,rest,remaining-charge,steps-1);
        if(!follow){complete=false;break}
        if(!follow.choice)continue;
        candidate.cost+=follow.cost+group.length*(restore+charge);
        candidate.height=Math.max(candidate.height,1+follow.height);
        candidate.cases.push(...follow.cases);
        candidate.branches.set(symbol,follow);
      }
      if(!complete||must.some(i=>!candidate.cases.includes(i)))continue;
      candidate.hits=candidate.cases.length;
      if(better(candidate,best))best=candidate;
      if(best.hits===live.length&&best.cost===live.length)break;
    }
    memo.set(label,best);
    return best;
  }
  const tree=choose(indices(worlds.length),indices(choices.length),budget,depth);
  return {tree,states:memo.size,work,reuse,cut,feasible:!!tree};
}
