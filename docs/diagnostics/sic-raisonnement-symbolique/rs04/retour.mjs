import {review} from '../../../../src/sic/inner-voice-common.ts';
import {objection} from './supposer.mjs';
import {cell} from './indices.mjs';

// Les indices sont valables dans la vue initiale. Une reprise doit rétablir
// l'interface, la géométrie, les capacités et l'image avant de relire une objection.
function signature(trace){
  return JSON.stringify([trace.scope,trace.source.split(':frame:').at(-1),trace.indices.map(f=>f.fait)]);
}
function contenu(h){
  return JSON.stringify([h.id,h.roles,h.essai,h.attendu]);
}

export function reviser(trace,retour){
  const {ref,acteur,commande,comparable,mouvement,contact,ouvert,traversé,site}=retour;
  const choix=trace.choix;
  if(!choix||!ref||acteur==null||!commande||retour.source!==trace.source)
    throw Error('Retour sans provenance comparable');
  const relève=choix.type==='relève';
  const attente=relève?'fonctionMaintenue':'actifSousAppui';
  const attendue=trace.propositions.find(h=>choix.liens.includes(h.cle)&&h.attendu[0]===attente
    &&(relève?h.roles.C===cell(site):h.roles.P===cell(site)));
  if(!attendue)throw Error('Prédiction absente');
  const lisible=comparable===true;
  const constat=review({
    premises:{comparable:lisible,contact:contact===true,ouverture:ouvert===true},
    claims:[
      {id:'mouvement',needs:['comparable'],tested:true,witness:mouvement},
      {id:'contact',needs:['comparable'],tested:true,witness:contact},
      {id:'fonction',needs:['comparable','contact'],tested:true,witness:ouvert},
      {id:'traversée',needs:['comparable','ouverture'],tested:traversé!=null,witness:traversé}
    ],goal:'fonction',boundary:true,handled:false
  });
  const écart=objection(attendue,{cle:attendue.cle,contexte:trace.source,ref,instant:2,comparable,
    verdict:constat.verdicts.fonction==='contradicted'?'contredit':'indécis'});
  return {retour,prévision:attendue.attendu, ...constat,
    ...(écart&&{objection:{...écart,signature:signature(trace),contenu:contenu(attendue),acteur,commande}})};
}

export function reprendre(trace,objections){
  return objections.flatMap(o=>{
    if(!o||o.signature!==signature(trace))return [];
    const h=trace.propositions.find(p=>contenu(p)===o.contenu);
    // L'observation antérieure précède le nouveau tour local.
    return h?[{...o,cle:h.cle,instant:0}]:[];
  });
}
