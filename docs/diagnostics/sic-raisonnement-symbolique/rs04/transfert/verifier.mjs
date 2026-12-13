// Contrôle des reçus produits par banc.mjs. Les reçus ne sont jamais fournis au classeur.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {checkRun} from '../../../../../scripts/verify-sic-continuity.mjs';
import {apprendre,prémisses,vue} from './apprendre.mjs';
import {valide} from './rappel.mjs';
const dir=process.argv[2];
const json=f=>JSON.parse(readFileSync(f,'utf8'));
const somme=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex');
const résultats=[];
for(const id of [10,11]){
  let référence,initial;
  const donneur=json(new URL('source'+(id===10?11:10)+'.json',import.meta.url));
  const archive=json(new URL('../SS'+id+'.json',import.meta.url)).analyse[0];
  for(const mode of ['sans','avec','secours']){
    const fichier=dir+'/rs04b-'+mode+id+'.jsonl';
    const run=json(fichier);
    const [trace,...reste]=json(fichier+'.json');
    assert.equal(reste.length,0);
    const contrôles=checkRun(run);
    const ts=run.executedTickets.filter(t=>t.level===run.finish);
    assert.equal(vue(trace.source),vue(ts[0].planId));
    const série=run.executedTickets.map(t=>[t.level,t.action,t.data,t.resets,vue(t.outcome?.observation_ref),t.outcome?.matched]);
    const empreinte=somme(série);
    if(mode==='sans')initial=série;
    const indice=série.findIndex((x,i)=>JSON.stringify(x)!==JSON.stringify(initial[i]));
    const premierÉcart=indice<0?undefined:{geste:indice-(série.length-ts.length)+1,référence:initial[indice],variante:série[indice]};
    if(id===10&&mode==='secours'){
      assert.equal(premierÉcart.geste,75);
      assert.equal(ts.length,82);
      assert.equal(contrôles.at(-1).continued,59);
    }else assert.equal(empreinte,archive.empreinte);
    const recours=ts.flatMap((t,i)=>(t.actorPlan?.applications??[]).filter(a=>a.relation===donneur.relation)
      .map(a=>{
        assert.deepEqual(a.proof,donneur);
        assert.ok(t.outcome.matched);
        return i+1;
      }));
    const preuve=apprendre(run);
    assert.ok(preuve&&valide(preuve,donneur.source));
    assert.ok(!valide(preuve,trace.source)&&!valide({...preuve,credit:''},donneur.source));
    assert.ok(!valide({...preuve,evidence:preuve.evidence.slice().reverse()},donneur.source));
    assert.equal(apprendre({...run,levels:[{...run.levels.at(-1),won:false}]}),undefined);
    for(const p of prémisses){
      assert.ok(!valide({...preuve,premises:prémisses.filter(x=>x!==p)},donneur.source));
      const sans=structuredClone(run);
      for(const t of sans.executedTickets)if(t.actorPlan?.coherences)
        t.actorPlan.coherences=t.actorPlan.coherences.filter(c=>c.rule!==p);
      assert.equal(apprendre(sans),undefined);
    }
    const perte=structuredClone(run);
    perte.executedTickets.at(-2).outcome.matched=false;
    assert.equal(apprendre(perte),undefined);
    if(mode==='sans'){
      référence=trace;
      assert.equal(recours.length,0);
      assert.equal(trace.changements,0);
    }else{
      assert.equal(vue(référence.source),vue(trace.source));
      if(id===10){
        assert.deepEqual(trace.preuve,donneur);
        assert.equal(recours.length,4);
        assert.ok(trace.extractions<référence.extractions);
        assert.ok(trace.écart.retenu.avec<trace.écart.autre.avec&&trace.écart.retenu.sans>trace.écart.autre.sans);
      }else{
        assert.ok(trace.accord);
        assert.equal(trace.changements,0);
        assert.equal(recours.length,0);
        assert.equal(trace.extractions,référence.extractions);
      }
    }
    résultats.push({jeu:run.code,mode,gestes:run.levels.map(l=>l.actions),total:run.executedTickets.length,
      continus:contrôles.at(-1).continued,reprises:run.resets,premierÉcart,empreinte,recours,motif:trace.motif,extractions:trace.extractions,
      écart:trace.écart,apprentissage:{activation:vue(preuve.evidence[0]),passage:vue(preuve.evidence[1]),crédit:vue(preuve.credit)}});
  }
}
console.log(JSON.stringify(résultats,null,2));
