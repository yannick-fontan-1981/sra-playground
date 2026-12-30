// A missing effect may need to be produced earlier than the point
// where the simulated path first fails. Request one new kind of means,
// revisit the initial belief, and charge every search to one account.
import {encoded} from './collections.mjs';
import {futures,limits} from './contingent-future.mjs';
import {requestCounts} from './effect-requests.mjs';

export function investigate({index,goal,scope,project,read=true,extra=2,initial,
    cases,remaining,identify,settings={},expense,information,offerable=()=>true}){
  if(!Number.isSafeInteger(extra)||extra<0||extra>2)throw RangeError('Bound method revision');
  const questions=new Map([[encoded(goal),goal]]),expanded=new Set();
  const counts=requestCounts(),actions=new Map(),rounds=[];
  const budget={...limits,...settings};
  const cost={nodes:0,predictions:0,peak:0};
  const result=(verdict,tree)=>({verdict,tree,rounds,counts,cost});
  for(let pass=0;pass<=extra;pass++){
    if(budget.nodes<=0||budget.predictions<=0)return result('budget');
    const before=actions.size,added=[];
    for(const [key,q] of questions){
      if(expanded.has(key))continue;
      expanded.add(key);
      for(const a of index.ask(q,scope,counts)){
        const name=encoded(a);
        if(actions.has(name))continue;
        if(actions.size===budget.offers)return result('budget');
        actions.set(name,a);added.push(a);
      }
      if(counts.cut)return result('budget');
    }
    if(actions.size===before)return result('open');
    const ask=t=>{
      if(!t)return;
      const k=encoded(t);
      if(questions.size>=64&&!questions.has(k)){counts.cut=true;return}
      questions.set(k,t);
    };
    const pending=new Map();
    // Collect disagreement only among rival effects of the same command
    // from the same observable belief, never between unrelated branches.
    const offer=(view,belief)=>{
      pending.clear();
      return [...actions.values()].filter(a=>offerable(a,view,belief));
    };
    function predict(state,action){
      const r=project(state,action);
      if(r?.missing)for(const q of r.missing)ask(q);
      if(information&&cases.length>1){
        const key=encoded(action),signal=encoded([!!r?.stop,r?.goal,r?.signal]);
        if(pending.has(key)&&pending.get(key)!==signal)ask(information);
        pending.set(key,signal);
      }
      return r;
    }
    const answer=futures({cases,offer,project:predict,initial,remaining,identify,read,expense,
      settings:budget});
    const {counts:used,first,verdict,tree}=answer;
    budget.nodes-=used.expanded;budget.predictions-=used.predictions;
    cost.nodes+=used.expanded;cost.predictions+=used.predictions;cost.peak=Math.max(cost.peak,used.peak);
    rounds.push({added,first,verdict,used,missing:[...questions].filter(([k])=>!expanded.has(k)).map(([,v])=>v)});
    if(counts.cut||used.cut)return result('budget');
    if(tree)return result('projected',tree);
    if(questions.size===expanded.size)break;
  }
  return result('open');
}
