// Compare two continuations when the planned intervention itself can
// discriminate between explanations. Each model projects the *same*
// commands. A branch may only read what their first difference exposes.
import {futures} from './contingent-future.mjs';
import {effectIndex,requestCounts} from './effect-requests.mjs';

export function chooseFork({beliefs,means,remaining,read=true,prefer,limit}){
  if(beliefs.length<2||!means.length||limit<1)return;
  const stats=requestCounts();
  // Means are created by the episode, never pre-associated with
  // another command. Feedback can change which effect is needed.
  const index=effectIndex(means.map(({effect},command)=>({effect,*ask(){yield {command}}})));
  const cases=beliefs.map((state,id)=>({state,id,effect:'objective'}));
  const offer=(view,group)=>{
    const targets=new Set(group.map(g=>g.effect));
    if(targets.size!==1)return [];
    return index.ask({effect:group[0].effect},null,stats);
  };
  const result=futures({cases,remaining,read,offer,prefer,
    identify:({id,effect,state})=>[id,effect,state.pose],
    settings:{nodes:Math.min(limit,24),depth:3},
    project:({state,id,effect},i)=>{
      const p=means[i];
      if(p.effect!==effect)return {stop:true};
      const v=p.forecast(state,id);
      if(!v||v.stop||v.goal!==false)return v;
      return {...v,next:{state:v.next,id,effect:v.need}};
    }});
  return {result,stats,decision:result.tree?.command};
}
