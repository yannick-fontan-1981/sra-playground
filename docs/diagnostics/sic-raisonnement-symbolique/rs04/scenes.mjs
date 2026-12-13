// Deux diagnostics d'entrée. Le banc natif fournit l'observation et les rôles
// archivés. On interrompt la proposition AVANT la recherche d'un chemin.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {projectRelayReflection} from '../../../../src/sic/observed-relay-plan.ts';
import {supposer} from './supposer.mjs';
const banc=new URL('../../sic-bca-experiment/bca28/transfert.mjs',import.meta.url);
const stop=new Error('observation capturée');
let capture;
const hook=registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  if(url===banc.href){
    const src=String(result.source);
    const i=src.indexOf('  let b=await read(start);');
    assert.ok(i>0);
    result.source=src.slice(0,i).replace('async function exercise','export async function exercise')+
      '  const b=await read(start);await family.propose(b.o,b.rows,[],150); }';
  }
  if(url.endsWith('/sic/coherence-access.ts')){
    const needle='  const scene=interpretAccess(input);';
    assert.equal(String(result.source).split(needle).length,2);
    result.source=String(result.source).replace(needle,needle+'globalThis.captureBeforeSearch(scene,input);');
  }
  return result;
}});
globalThis.captureBeforeSearch=(scene,input)=>{capture={scene,input};throw stop};

const cell=n=>'case('+n%64+','+Math.floor(n/64)+')';
function indices({scene,input}){
  const {model,access,start}=scene;
  const contexte=input.evidence;
  const faits=[];
  const ajouter=(...fait)=>faits.push({fait,instant:1,ref:contexte,contexte});
  const corps=[...start.actors,...start.loads].map(n=>[n,(start.actors.includes(n)?'acteur':'charge')+'@'+cell(n)]);
  for(const [site,pigment] of Object.entries(access.switches)){
    const c=cell(+site);
    ajouter('commande',c);
    ajouter('contact',c);
    ajouter('marque',c,'indice-'+pigment);
    for(const [n,objet] of corps){
      if(+site===n)ajouter('occupe',objet,c);
      // Compatibilité géométrique faible. Le corps occupe une seule case
      // du même pavage. Son trajet et sa capacité à activer restent inconnus.
      else ajouter('compatible',objet,c);
    }
  }
  for(const g of model.gates){
    // Aucune marque visible sous le corps qui masque cette porte.
    if(g.cell===access.covered)continue;
    ajouter('variable',cell(g.cell));
    ajouter('marque',cell(g.cell),'indice-'+access.links[g.cell]);
  }
  for(const p of access.platforms){
    ajouter('variable',cell(p.cell));
    ajouter('marque',cell(p.cell),'indice-'+access.switches[p.control]);
    ajouter('indiceLien',cell(p.control),cell(p.cell));
    if(!corps.some(([n])=>n===p.control))ajouter('bloqué',cell(p.cell));
  }
  return {faits,contexte};
}
try{
  const {exercise}=await import(banc.href);
  for(const id of [10,11]){
    capture=undefined;
    await assert.rejects(exercise(id),error=>error===stop);
    const {faits,contexte}=indices(capture);
    const hypotheses=supposer(faits,{contexte,instant:1});
    assert.ok(hypotheses.every(h=>h.statut==='possible'));
    const groupes={};
    for(const h of hypotheses)groupes[h.id]=(groupes[h.id]??0)+1;
    const relèves=hypotheses.filter(h=>h.id==='C19'&&h.attendu[0]==='fonctionMaintenue'
      &&h.roles.A.startsWith('acteur')&&h.roles.B.startsWith('charge'));
    assert.ok(relèves.length);
    const test=relèves[0];
    const sans=faits.filter(f=>!(f.fait[0]==='compatible'&&f.fait[1]===test.roles.B&&f.fait[2]===test.roles.C));
    assert.ok(!supposer(sans,{contexte,instant:1}).some(h=>h.cle===test.cle));
    // Comparer l'occupation projetée par une commande disponible avec
    // les candidats C19, sans exécuter la commande ni chercher un trajet.
    const {model,start}=capture.scene;
    const projet=projectRelayReflection(model,start,model.activeActor);
    const immédiates=relèves.filter(h=>projet&&
      start.actors.some((a,i)=>'acteur@'+cell(a)===h.roles.A&&
        'charge@'+cell(projet.after.actors[i])===h.roles.B&&
        projet.after.loads.includes(a)&&cell(a)===h.roles.C));
    // Assertions du banc uniquement. Ces témoins ne participent ni à la
    // production des suppositions ni au calcul du reflet.
    assert.equal(relèves.length,3);
    assert.deepEqual(immédiates.map(h=>[h.roles.A,h.roles.B]),
      id===11?[['acteur@case(4,6)','charge@case(9,11)']]:[]);
    console.log(JSON.stringify({id,vue:contexte.split(':frame:').at(-1),groupes,relèves:relèves.length,
      charges:relèves.map(h=>h.roles.B),relèvesParReflet:immédiates.map(h=>h.essai),actionExécutée:false}));
  }
}finally{hook.deregister();delete globalThis.captureBeforeSearch}
