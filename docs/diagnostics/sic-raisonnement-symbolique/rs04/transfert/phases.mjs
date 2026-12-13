import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {passageForcé} from './decomposer.mjs';

const journal=[];
globalThis.étapes=(m,t,outils)=>{
  const lien=passageForcé(m,t,outils);
  if(!lien)return;
  assert.equal(passageForcé({...m,actorPiston:false},t,outils),undefined);
  assert.equal(passageForcé({...m,observedPistons:{}},t,outils),undefined);
  assert.equal(passageForcé(m,{...t,action:'inconnue'},outils),undefined);
  const autre=structuredClone(t);
  autre.after.loads=[];
  assert.equal(passageForcé(m,autre,outils),undefined);
  journal.push(lien);
  return lien;
};
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/sic/coherence-library.ts')){
    const original="check(i,'C16',occupied(b,to)&&occupied(a,from)&&owner(a,from)===owner(b,to),from,to);";
    const src=String(r.source);
    assert.equal(src.split(original).length,2);
    r.source=src.replace(original,`const trajet=globalThis.étapes(m,t,{occupied,relayGateClosed,relaySingleSteps,same});
      if(trajet)check(i,'C22',trajet.from===from&&trajet.to===to,trajet.milieu,to);
      else ${original}`);
  }
  if(url===new URL('./variantes.mjs',import.meta.url).href){
    const src=String(r.source);
    r.source=src
      .replace("['C08','C26'].includes(c.rule)","['C08','C26','C22'].includes(c.rule)");
  }
  return r;
}});
try{
  await import('./banc.mjs');
  if(process.argv[3]!=='transfert')assert.ok(journal.length);
  console.log(JSON.stringify(journal));
}finally{hook.deregister();delete globalThis.étapes}
