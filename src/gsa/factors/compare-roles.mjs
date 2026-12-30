// Each parent predicts a public outcome for every reachable experiment.
// A shared prediction is one behavioural alternative, even if several
// descriptions yield it. Cost and return belong to the proposed trial.
import {valueOfTests} from './decision-value.mjs';

const achieved=s=>s==='credit'||s==='remote';
export function separateRoles(options,remaining){
  if(!options.length)return;
  const parents=new Set(options.flatMap(x=>Object.keys(x.predictions)));
  const retained=new Map();
  for(const parent of parents){
    const effects=options.map(x=>x.predictions[parent]);
    if(!effects.some(t=>t!=null))continue;
    const signature=JSON.stringify(effects);
    if(!retained.has(signature))retained.set(signature,{effects,parents:[]});
    retained.get(signature).parents.push(parent);
  }
  const hypotheses=[...retained.values()];
  if(!hypotheses.length)return;
  const probes=options.map((q,i)=>({i,cost:q.cost,risk:q.risk,
    restore:q.restore??0,available:q.restore!=null}));
  const {best,classes}=valueOfTests({hypotheses,targets:[probes],probes,remaining,
    observe:(h,q)=>h.effects[q.i],achieves:(h,q)=>{
      const y=h.effects[q.i];return y==null?undefined:achieved(y);
    }});
  const rows=options.map((q,i)=>{
    const predictions=hypotheses.map(h=>h.effects[i]);
    const support=predictions.filter(achieved).length;
    const refused=predictions.filter(y=>y==='loss').length;
    const terminal=predictions.filter(y=>y==='credit').length;
    const value=support?((support+terminal)/hypotheses.length)*q.strength/(q.cost+q.risk):0;
    return {q,i,value,refused,support,terminal,predictions};
  });
  const eligible=rows.filter(r=>r.support&&!r.refused&&r.q.cost<=remaining&&r.value>0);
  if(!eligible.length)return;
  const direct=eligible.sort((a,b)=>b.value-a.value);
  const first=direct[0],tie=direct.some(r=>Math.abs(r.value-first.value)<1e-10&&r.q.first!==first.q.first);
  // A separating trial only earns priority when it too is a plausible
  // useful contact. The gain concerns which intervention to try next.
  const test=best&&eligible.find(r=>r.i===best.probe.i);
  const chosen=test??(!tie&&first);
  if(!chosen)return;
  const {q,predictions,value,support,terminal}=chosen;
  return {choice:q,value,classes,parents:parents.size,conflict:new Set(predictions).size>1,
    proof:{predictions,support,terminal,parents:hypotheses.map(h=>h.parents),cost:q.cost,
      ...test&&{reserve:best.probe.restore,gain:best.gain,discriminates:best.outcomes}}};
}
