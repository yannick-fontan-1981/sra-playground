import assert from 'node:assert/strict';
import {expectedCoherences} from '../../../../src/sic/expected-coherences.ts';
import {coherences} from '../../../../src/sic/coherence-library.ts';
import {catalogue,supposer,objection} from './supposer.mjs';

const exemples=[
  'marque clé losange;marque serrure losange',
  'répétition frise;place frise centre;vide centre',
  'axe médiane;horsAxe triangle médiane',
  'mesuré panier masse cinq;transformation rotation panier',
  'bout rampe jonction;départ tube jonction',
  'vise bloc trou;vise caisse trou;ressourceDélimitée trou',
  'partie pont gauche;partie pont droite;offre levier gauche;offre manivelle droite',
  'commande bouton;variable porte;marque bouton trait;marque porte trait',
  'nouvelAccès tiroir;interaction tirer tiroir',
  'acquis ligne début;reste ligne fin',
  'intervention clic cycle1;changement lampe cycle1',
  'succession jour nuit douze lundi;succession jour nuit douze mardi',
  'prévoit simple appui ouvert;prévoit inversé appui fermé;disponible appui',
  'critère sortie position;critère sortie orientation',
  'recommande alignement pousser;recommande proximité pousser',
  'effet bobine aiguille;peutAgir aiguille',
  'transition fermé ouvert lever;opposé lever baisser;disponible baisser',
  'contribue gauche total;contribue droite total;borne total;variable gauche',
  'contact plaque;occupe acteur plaque;compatible charge plaque',
  'forme clé triangle;forme jeton cercle;interface clé fente;interface jeton fente',
  'produit rotation alignement;requiert transfert alignement',
  'impulsionPossible piston ouest;contactOrienté piston bloc ouest',
  'condition accès lumière;condition accès pression;variable lumière;variable pression',
  'origine valeur capteur;utilisation répondre valeur',
  'actif pont;actif plaque;libérable plaque;indiceLien plaque pont',
  'bloqué passage;commande levier;indiceLien levier passage',
  'satisfaite motif haut;insatisfaite motif bas',
  'requiert traverser surface;manque surface;produit appuyer surface',
];
const ctx={contexte:'scène',instant:5};
const lire=s=>s.split(';').map((t,i)=>({...ctx,fait:t.split(' '),ref:'obs-'+i}));
const filtrer=(id,faits,params=ctx)=>supposer(faits,params).filter(h=>h.id===id);
assert.deepEqual(catalogue.map(r=>[r.id,r.nom]),Object.entries(coherences));
assert.equal(exemples.length,catalogue.length);
let retraits=0;
for(const [i,r] of catalogue.entries()){
  const faits=lire(exemples[i]);
  const items=filtrer(r.id,faits);
  // Also check the native matcher against the original, independently
  // written examples. Here each fact is current in the same observation.
  const current=rows=>[...expectedCoherences('obs',rows.map(f=>({source:'obs',terms:f.fait})))].filter(h=>h.id===r.id);
  const native=current(faits).flatMap(h=>h.forecasts.map(forecast=>[h.probe,forecast]));
  assert.deepEqual(native,items.map(h=>[h.essai,h.attendu]),r.id);
  assert.ok(items.length,r.id);
  for(const h of items){
    assert.equal(h.statut,'possible');
    assert.ok([...h.essai,...h.attendu].every(Boolean));
    assert.equal(h.sources[0].length,r.si.length);
  }
  for(let j=0;j<faits.length;j++){
    assert.equal(filtrer(r.id,faits.filter((_,k)=>j!==k)).length,0,r.id);
    assert.equal(current(faits.filter((_,k)=>j!==k)).length,0,r.id);
    for(const effet of [{instant:6},{fin:5},{ref:''},{contexte:'ailleurs'}]){
      const copie=structuredClone(faits);
      Object.assign(copie[j],effet);
      assert.equal(filtrer(r.id,copie).length,0,r.id);
    }
    retraits++;
  }
}
assert.equal(filtrer('C19',lire('contact p;occupe a p;compatible a p')).length,0);
assert.equal(filtrer('C19',lire('contact p;occupe a p;compatible b q')).length,0);
assert.equal(filtrer('C22',lire('impulsionPossible p est;contactOrienté p b ouest')).length,0);
const faits=lire(exemples[7]);
const ouverts=filtrer('C08',faits);
assert.deepEqual(ouverts.map(h=>h.attendu[0]),['actifSousAppui','inactifSousAppui','inchangé']);
const h=ouverts[0];
const retour={cle:h.cle,instant:6,ref:'retour-6',contexte:ctx.contexte,comparable:true,verdict:'contredit'};
for(const t of [{verdict:'illisible'},{comparable:false},{instant:5},{cle:'autre'},{contexte:'autre'}])
  assert.equal(objection(h,{...retour,...t}),undefined);
const memoire=[objection(h,retour)];
assert.equal(filtrer('C08',faits,{...ctx,memoire})[0].statut,'possible');
assert.deepEqual(filtrer('C08',faits,{...ctx,instant:6,memoire}).map(h=>h.statut),['contestée','possible','possible']);
assert.equal(filtrer('C08',lire(exemples[7].replaceAll('porte','pont')),{...ctx,instant:6,memoire})[0].statut,'possible');
console.log({familles:catalogue.length,retraits,variantesDeValidité:4*retraits,objectionCiblée:true});
