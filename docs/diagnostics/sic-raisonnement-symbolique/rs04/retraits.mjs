import assert from 'node:assert/strict';
import {preparer} from './priorite.mjs';
import {reviser,reprendre} from './retour.mjs';

export function retraits({scene,input},id){
  const calcul=(options={},entrée=input)=>preparer(scene,entrée,()=>0,'D',options);
  const {trace}=calcul();
  const relève=id===11;
  assert.equal(trace.choix.type,relève?'relève':'passage');
  const prémisses=relève?['compatible','occupe','contact']:
    ['marque','indiceLien','bloqué','commande','impulsionPossible','contactOrienté','produit','manque','requiert'];
  for(const nom of prémisses){
    const essai=calcul({omettre:f=>f[0]===nom});
    assert.equal(essai.trace.choix,null,nom);
    assert.equal(essai.rank(scene.start),0);
  }
  // Faute injectée : la charge a bien bougé et prend le contact, mais
  // la fonction présumée ne suit pas. Le mouvement reste acquis.
  const retour={source:trace.source,ref:'simulation:retour',acteur:scene.model.activeActor,
    commande:trace.choix.action??scene.model.controls[scene.model.activeActor][0].action,
    site:trace.choix.pont?.[0]??trace.choix.contact,comparable:true,mouvement:true,contact:true,ouvert:false};
  const bilan=reviser(trace,retour);
  assert.ok(bilan.objection);
  assert.deepEqual(bilan.propose.keep,['mouvement','contact']);
  assert.equal(bilan.verdicts.traversée,'suspended');
  for(const delta of [{ouvert:null},{comparable:false},{contact:false},{ouvert:true}]){
    assert.equal(reviser(trace,{...retour,...delta}).objection,undefined);
  }
  assert.throws(()=>reviser(trace,{...retour,source:'autre'}));
  const entrée={...input,evidence:'nouvelle-révision:frame:'+input.evidence.split(':frame:').at(-1)};
  const réessai=calcul({},entrée).trace;
  const memoire=reprendre(réessai,[bilan.objection]);
  assert.equal(memoire.length,1);
  const relu=calcul({memoire},entrée).trace;
  assert.equal(relu.choix,null);
  assert.equal(relu.propositions.filter(h=>h.statut==='contestée').length,1);
  const autres=relu.propositions.filter(h=>h.statut==='possible');
  assert.ok(autres.some(h=>h.attendu[0]===(relève?'fonctionPerdue':'inactifSousAppui')));
  if(relève)assert.equal(autres.length,trace.propositions.length-1);
  else{
    assert.ok(autres.some(h=>h.id==='C22'));
    assert.ok(!autres.some(h=>h.id==='C28'));
  }
  assert.deepEqual(reprendre({...réessai,scope:'autre'},[bilan.objection]),[]);
  assert.deepEqual(reprendre({...réessai,source:'autre:frame:autre'},[bilan.objection]),[]);
  console.log('RS-04A',id,prémisses.length,'retraits, objection ciblée et reprise OK');
}
