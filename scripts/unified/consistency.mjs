import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { consistentBindings } from '../../src/gsa/word-relations.mjs';

const modes=['freshcycle','lexical','freshfunctional','functional'];
const views=['native','combined'];

// Reconstruct the rules *as proposed*, with no access to the outcome.
// Then check the receipt for a public credit, including the failed plan.
function diagnose(r) {
  const plans=[];
  let scene,bound,current,probes=0;
  for(const [i,d]of r.unified.decisions.entries()){
    const f=d.exchange.inference;
    if(f?.method!=='word-relation')continue;
    assert.equal(f.from,d.exchange.source);
    if(f.investigate){probes++;continue}
    if(f.opening){
      scene=f.opening.scene;
      bound=new Map();
      current={level:r.steps[i].level,first:i+1,steps:f.opening.actions.length,mode:scene.edit};
    }
    assert.equal(i+1,current.first+f.at);
    if(scene.edit==='rules'&&f.local<3)bound.set(f.cursor,{word:f.effect});
    if(!f.terminal)continue;
    const coherent=consistentBindings(scene.rules,bound);
    const credit=d.receipt.credit;
    assert.equal(f.at+1,current.steps);
    plans.push({...current,last:i+1,coherent,credit});
  }
  return {plans,probes};
}
const cases=views.flatMap(v=>casesFor(['TR87'],modes,v));
await compare('U55g-controls',cases,'functional',views.map(v=>['TR87',v,modes]),diagnose,
  {allTraces:true});
