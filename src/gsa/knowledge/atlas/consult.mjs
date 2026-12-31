import {episode} from './episode.mjs';
import {record} from './catalogue.mjs';
import {bounds} from './scenarios.mjs';

// One account per decision, including intake after the command. No caller
// can supply a kernel, precomputed conclusion or an authority field.
export function account(atlas,options={},profile) {
  const {limit}=bounds(atlas,options,['strategy']);
  const {strategy='index',withdraw=[]}=options;
  const records=[];
  const cost={branches:0,applications:0,considered:0,questions:0,actions:0};
  function ask(term,values,source='projection') {
    record(values,[],Object.keys(values));
    const candidates=atlas.find('effect',term);
    if(profile){
      const blocked=candidates.map(f=>profile(f.id)).find(x=>!['supported','hypothesis'].includes(x.status));
      if(blocked){
        const status=blocked.status==='incompatible'?'incompatible':'missing';
        cost.questions++;
        records.push({source,term,status,reason:'model',model:blocked,used:[],branches:0});
        return {term,status,reason:'model'};
      }
    }
    const e=episode(atlas);
    const add=Object.entries(values).map(([k,value])=>{
      if(k===term)throw Error('Cannot supply the requested conclusion');
      return {term:k,value,kind:'assumption'};
    });
    e.revise({add});
    const q=e.ask(term,{limit:limit-cost.branches,strategy,withdraw});
    cost.questions++;
    for(const k of ['branches','applications','considered']) cost[k]+=q.cost[k];
    const a=q.answers[0];
    const used=q.proof.flatMap(n=>n.methods?.filter(r=>r.status==='found').map(r=>r.id)??[]);
    records.push({source,term,status:a.status,reason:a.reason,used,branches:q.cost.branches,
      premises:q.dependencies.filter(k=>Object.hasOwn(values,k)),value:a.value});
    return a;
  }
  return {ask,cost,records};
}
