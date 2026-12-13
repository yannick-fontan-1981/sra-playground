// Rejouer le classement avec les mêmes rôles, sans exécuter de commandes.
// Les résultats de la campagne ne sont lus qu'après la recherche locale.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const hook=registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  if(url.endsWith('/sic/observed-relay-plan.ts')){
    result.source=String(result.source).replace('    const node=dequeue(queue);',
      '    rank.inspect(read,queue);const node=dequeue(queue);')+'\nexport {ordering};';
  }
  return result;
}});
const {captures}=await import('./scenes.mjs');
const {findRelayPlan,ordering}=await import('../../../../src/sic/observed-relay-plan.ts');
const {preparer}=await import('./priorite.mjs');
hook.deregister();

for(const [id,{scene,input}] of captures){
  const {model,start}=scene;
  const base=ordering(model,19);
  const essais={};
  for(const mode of 'BCDE'){
    const {trace,rank,inspect}=mode==='B'?{rank:base,inspect:()=>{}}:preparer(scene,input,base,mode);
    const suite=[];
    rank.inspect=(n,q)=>{
      inspect(n,q);
      const {branch,cost}=q[0];
      suite.push(JSON.stringify([branch.state,branch.steps.at(-1)?.actor,cost]));
    };
    const line=await findRelayPlan(model,start,{maxNodes:65000,singleStep:true,yieldControl:async()=>{},
      objective:{accept:s=>model.goals.every(c=>s.actors.includes(c)),rank}});
    const résultat={extractions:suite.length,physiques:line?.length??0,
      empreinte:createHash('sha256').update(JSON.stringify(suite)).digest('hex')};
    essais[mode]={suite,résultat,trace,rank};
    console.log(id,mode,résultat);
  }
  const {B,C,D,E}=essais;
  assert.deepEqual(B.résultat,C.résultat);
  const écart=D.suite.findIndex((s,i)=>E.suite[i]!==s);
  if(id===10){
    const {retenu,rival,extraction}=D.trace.inversion;
    for(const o of [retenu,rival]){
      assert.equal(D.rank(o.état)+o.coût,o.avec);
      assert.equal(E.rank(o.état)+o.coût,o.sans);
    }
    assert.ok(retenu.avec<rival.avec&&retenu.sans>rival.sans);
    assert.ok(écart>=0);
    console.log({extraction,premièreDifférence:écart+1,D:D.suite[écart],E:E.suite[écart]});
  }else assert.deepEqual(D.résultat,E.résultat);
  if(process.argv[2])for(const [mode,v] of Object.entries(essais)){
    const nom=process.argv[2]+mode+id+'.jsonl.audit.json';
    const t=JSON.parse(readFileSync(nom)).traces[0];
    assert.equal(v.résultat.extractions,t.examines);
    assert.equal(v.résultat.physiques,t.physiques);
    assert.deepEqual(v.trace?.inversion,t.inversion);
    assert.deepEqual(v.trace?.départ,t.départ);
    assert.deepEqual(v.trace?.projections,t.projections);
    const schéma=h=>[h.id,h.roles,h.attendu,h.statut];
    assert.deepEqual(v.trace?.propositions.map(schéma),t.propositions?.map(schéma));
  }
}
