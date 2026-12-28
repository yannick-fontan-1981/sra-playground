// A transferable role is a relation to a resource. Compare possible
// recipients, including through intermediate custodians. The caller
// supplies a predictive model and the obligations at the end of the
// exchange. No vocabulary of materials, axes or group sizes is assumed.
import {alternatives,costGoal} from './search.mjs';
import {distinct,encoded} from './collections.mjs';

export function relays(initial,{from,site,recipients,operators,identify,advance,
    accept,remaining,limit=1000,riskLimit=Infinity,riskWeight=0}){
  const roles=distinct(recipients).filter(x=>x!==from);
  if(!roles.length||remaining<1)return {plans:[],expanded:0,cut:false};
  // A pose reached with more effort but less hazard may be the only
  // feasible predecessor. Do not collapse the two costs into one number.
  const dominates=(a,b)=>a.cost<=b.cost&&a.risk<=b.risk;
  const goals=roles.map(recipient=>costGoal(w=>w.holder===recipient&&accept(w.state,w.site,recipient),
    {risk:riskWeight}));
  const start={state:initial,holder:from,site,exposure:0};
  const propose=(cur,left)=>operators(cur.state,left).map(op=>({
    command:op.command,
    project(w){
      const step=op.project(w.state);
      if(!step)return;
      const {cost=1,risk=0}=step;
      if(!Number.isFinite(cost+risk)||cost<=0||risk<0||w.exposure+risk>riskLimit)return;
      // An uncertain identity breaks the chain. A change of position
      // caused by the environment need not imply a new custodian.
      const motion=advance(w.state,w.site,op.command,step);
      if(!motion||motion.site==null||motion.ambiguous)return;
      const holder=motion.by??w.holder;
      return {state:{state:step.state,site:motion.site,holder,exposure:w.exposure+risk},
        cost,risk,step,holder,previous:w.holder,at:w.site};
    }
  }));
  const report=alternatives(start,propose,goals,{
    identify:w=>encoded([identify(w.state),w.holder,w.site]),remaining,limit,dominates
  });
  const plans=report.paths.map(({path,goal,value})=>{
    const chain=[],commands=[];
    let cost=0,risk=0;
    for(const {command,edge} of path){
      if(edge.previous!==edge.holder)chain.push({from:edge.previous,to:edge.holder,
        site:edge.at,index:commands.length});
      commands.push({command,edge:edge.step});
      cost+=edge.cost;risk+=edge.risk;
    }
    return {receiver:roles[goals.indexOf(goal)],cost,risk,score:value,chain,path:commands};
  });
  return {plans,expanded:report.expanded,cut:report.cut};
}
