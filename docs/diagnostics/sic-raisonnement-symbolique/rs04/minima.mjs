// Retrait unitaire sur les observations capturées. Le modèle physique et
// les projections restent fixes. Une dépendance du décodeur n'est pas un fait retiré.
import assert from 'node:assert/strict';
import {cell} from './indices.mjs';
import {preparer} from './priorite.mjs';

export async function minimaux({scene,input},base,findRelayPlan){
  const {start,model}=scene;
  const produire=omettre=>preparer(scene,input,base,'D',{omettre});
  const {trace}=produire();
  const clé=f=>JSON.stringify(f);
  const candidat=({choix:c})=>c&&[c.type,c.contact,c.axe,c.action];
  const même=t=>clé(candidat(trace))===clé(candidat(t));
  const faits=new Map(trace.indices.map(({fait})=>[clé(fait),fait]));
  const essentiels=new Set();
  const retraits=new Map();
  for(const k of faits.keys()){
    const t=produire(f=>clé(f)===k).trace;
    retraits.set(k,new Set(t.propositions.map(h=>h.cle)));
    if(!même(t))essentiels.add(k);
  }
  const garder=liste=>produire(f=>!liste.has(clé(f)));
  // Vérifier aussi la suffisance conjointe, qui ne se déduit pas des retraits indépendants.
  const réduit=garder(essentiels);
  assert.ok(même(réduit.trace));
  for(const k of essentiels)assert.ok(!même(garder(new Set([...essentiels].filter(v=>v!==k))).trace));
  const {choix}=réduit.trace;
  assert.ok(!choix.portes?.length);
  if(choix.type==='relève')assert.equal(essentiels.size,3);
  const parLien=trace.propositions.filter(h=>trace.choix.liens.includes(h.cle)).map(h=>({
    règle:h.id,attendu:h.attendu,
    nécessaires:[...faits].filter(([k])=>!retraits.get(k).has(h.cle))
      .map(([,f])=>f)
  }));
  let extractions=0;
  réduit.rank.inspect=n=>{extractions=n+1};
  const line=await findRelayPlan(model,start,{maxNodes:65000,singleStep:true,yieldControl:async()=>{},
    objective:{accept:s=>model.goals.every(c=>s.actors.includes(c)),rank:réduit.rank}});
  return {vue:input.evidence.split(':frame:').at(-1),disponibles:faits.size,
    nécessairesAuChoix:[...essentiels].map(k=>faits.get(k)),parLien,
    rechercheAvecCesSeulsFaits:{extractions,physiques:line?.length??0}};
}
