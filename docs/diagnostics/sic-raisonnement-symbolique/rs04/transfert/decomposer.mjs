// Expérience indépendante de la sélection de priorité. Un déplacement non adjacent
// doit toujours avoir une explication. Distinguer un échange d'une entrée suivie
// d'une impulsion calculée dans la même commande.
export function passageForcé(m,t,{occupied,relayGateClosed,relaySingleSteps,same}){
  if(!m.actorPiston||t.projected.length)return;
  const {actor,action,before:b,after:a}=t;
  const from=b.actors[actor],to=a.actors[actor];
  const axe=m.controls[actor].find(c=>c.action===action)?.axis;
  if(!axe||occupied(b,to))return;
  const milieu=from+axe;
  const porte=m.gates.find(g=>g.cell===milieu);
  if(!porte||occupied(b,milieu)||occupied(a,milieu)||porte.control===undefined||
    !m.observedPistons?.[milieu]||milieu+m.observedPistons[milieu]!==to)return;
  if(relayGateClosed(porte,b,m.plate)||!relayGateClosed(porte,a,m.plate))return;
  // Décomposer la transition. Neutraliser seulement la réaction de la porte pour
  // établir la case atteinte par la commande de l'acteur.
  const sans={...m,gates:m.gates.filter(g=>g!==porte)};
  const étape=relaySingleSteps(sans,b).find(v=>v.actor===actor&&v.action===action
    &&v.after.actors[actor]===milieu);
  if(!étape||occupied(étape.after,to)||!relayGateClosed(porte,étape.after,m.plate))return;
  const attendu=structuredClone(étape.after);
  attendu.actors[actor]=to;
  if(!same(attendu,a))return;
  if(!relaySingleSteps(m,b).some(v=>v.actor===actor&&v.action===action&&same(v.after,a)))return;
  return {from,milieu,to};
}
