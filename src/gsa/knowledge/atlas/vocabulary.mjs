// A link is a statement of meaning, never the result of matching a JS shape.
// Each entry lists ports with the same reference frame, units and identifiers.
// Unlisted ports stay private to the operation (even when names coincide).
// W, R, M expand to the three namespaces. $ denotes the output.
const names={W:'world',R:'reasoning',M:'mobilization'};
const parse=s=>s.split(' ').map(token=>{
  const [family,...rest]=token.split('.');
  if(!Object.hasOwn(names,family)||rest.length!==3)throw Error('Invalid port '+token);
  return [names[family],...rest].join('.');
});
const channels=[
  ['team.origins','path','centres avant le geste par participant',
    'W.control.followers.origins W.control.shield.origins R.projection.branch.origins R.projection.difference.origins'],
  ['team.strides','seq','pas non négatifs dans le repère des centres','W.control.followers.strides'],
  ['team.heading','p','déplacement par unité de pas','W.control.followers.direction'],
  ['team.free','path','centres prédits sans occupant, même ordre des participants',
    'W.control.followers.$ W.control.shield.freeTargets R.projection.branch.freeTargets R.projection.counterfactual.freeTargets'],
  ['team.holders','cells','centres dont les occupants restent en place','W.control.shield.holders'],
  ['team.projected','path','centres prédits au prochain retour selon le modèle de contact',
    'W.control.shield.$ W.goal.occupy.actualTargets W.goal.binding.actualTargets R.projection.branch.actualTargets R.projection.difference.actualTargets R.projection.counterfactual.actualTargets'],
  ['team.targets','path','centres visés par participant','W.goal.binding.assigned R.projection.counterfactual.assigned'],
  ['team.arrivals','bits','conditions individuelles de position satisfaites','W.goal.binding.$'],
  ['team.effects','seq','immobilité, translation, arrêt ou déviation par participant',
    'R.projection.branch.$ M.inquiry.contact.holdEvidence'],
  ['team.contribution','seq','variation signée de satisfaction par participant',
    'R.projection.counterfactual.$ M.continuity.hold.roleContribution'],
  ['team.open','bits','objectif individuel encore demandé','M.continuity.hold.stillRequired'],
  ['team.dependencies','sets','participants concernés par occupant','M.continuity.hold.affected'],
  ['team.retention','seq','statut fonctionnel par occupant','M.continuity.hold.$'],
  ['inquiry.divergent','set','participants discriminants observables',
    'M.inquiry.contact.$ M.inquiry.offer.contrastable'],
  ['inquiry.affordable','b','budget public compatible avec une sonde distincte','M.inquiry.offer.affordable'],
  ['inquiry.opportunity','z','aucun contraste, observation passive, initiative ou blocage','M.inquiry.offer.$'],
  ['public.fixed','b','commande déjà choisie extérieurement','M.inquiry.offer.fixed'],
  ['rights.observe','b','droit de lire les faits','M.relevance.rights.observe M.inquiry.contact.observe'],
  ['rights.predict','b','droit de fixer une prévision','M.relevance.rights.predict M.inquiry.contact.predict'],
  ['rights.propose','b','droit de proposer une commande','M.relevance.rights.propose M.inquiry.offer.propose'],
  ['rights.act','b','droit de dépenser un geste','M.relevance.rights.act'],
  ['rights.stages','bits','droits cumulés en ordre observer, prévoir, proposer, agir',
    'M.relevance.rights.$ M.protection.readOnly.permissions'],
  ['wait.for','edges','dépendance du demandeur vers le détenteur','W.concurrency.locks.$ W.concurrency.deadlock.waitingFor'],
  ['access.opened','set','conteneurs ouverts dans le même inventaire','W.coupling.opener.$ W.containers.accessible.opened'],
  ['control.selected','set','unités sélectionnées avant inhibition','W.control.toggle.$ W.control.inhibit.selected'],
  ['kinematics.axis','p','direction primitive dans le repère de la grille',
    'W.geometry.ray.$ W.motion.inertia.direction W.light.cast.direction W.light.periscope.direction'],
  ['kinematics.velocity','p','pas par tour de la trajectoire étudiée',
    'W.motion.inertia.$ W.motion.drift.velocity W.motion.acceleration.velocity W.motion.meeting.velocity R.projection.inertia.velocity'],
  ['kinematics.heading','p','direction initiale du mobile','W.motion.inertia.heading W.motion.turns.heading'],
  ['kinematics.origin','p','centre initial du mobile','W.motion.drift.position W.motion.sweep.start W.geometry.wrap.position W.motion.meeting.position'],
  ['kinematics.duration','n','nombre de tours complets de la projection','W.motion.drift.duration W.motion.acceleration.duration'],
  ['kinematics.path','path','positions ordonnées, extrémités incluses','W.motion.sweep.$ W.motion.trace.path'],
  ['kinematics.displacement','p','déplacement total à même horizon et dans le même référentiel',
    'W.motion.trace.$ W.motion.acceleration.$ W.motion.turns.$ W.motion.sweep.displacement W.geometry.wrap.displacement'],
  ['evidence.ages','seq','âge de chaque lecture dans son ordre de consommation',
    'W.time.staleness.$ R.evidence.support.ages'],
  ['prefix.common','seq','préfixe déjà partagé entre les hypothèses dans le même répertoire de gestes',
    'R.induction.prefix.$ M.continuity.branch.prefix M.continuity.branchCost.prefix'],
  ['inquiry.pairs','edges','paires de scénarios séparées et décisives',
    'M.relevance.partition.$ M.relevance.differentiate.alternatives M.inquiry.sequential.required'],
  ['inquiry.panels','rows','lectures par scénario selon les sondes en colonnes',
    'M.relevance.differentiate.forecasts M.inquiry.sequential.panels'],
  ['inquiry.probes','rows','sondes en lignes, scénarios en colonnes',
    'M.inquiry.decisionTree.probes M.inquiry.entropy.forecasts M.inquiry.worst.forecasts'],
  ['inquiry.decisions','seq','choix conditionnel par scénario','M.relevance.partition.choices M.inquiry.decisionTree.labels'],
  ['reflection.stalled','set','demandes ouvertes dépendant de leur propre question',
    'R.reflection.frontier.$ M.oversight.atRisk.stalledCalls'],
  ['revision.reasons','sets','prémisses touchées par voie de justification',
    'R.revision.scope.$ M.oversight.survive.revisions'],
  ['revision.rebuild','set','conclusions dont toutes les voies connues doivent être réexaminées',
    'M.oversight.survive.$'],
  ['review.attribution','sets','engagement, prévision tierce, les deux ou aucune',
    'M.surprise.scope.$ M.oversight.scope.attribution'],
  ['review.agenda','sets','méthodes à réexaminer selon les sources atteintes','M.oversight.scope.$']
];

export const vocabulary=Object.freeze(channels.map(([term,type,meaning,ports])=>
  Object.freeze({term,type,meaning,ports:Object.freeze(parse(ports))})));

// Explicit model hypotheses. A refusal or a missing premise is never inferred
// from a score. They are bindings supplied by the caller, scoped to one frame.
export const conditions=Object.freeze([
  ['model.shared','le groupe reçoit le même ordre','world.control.followers'],
  ['model.stops','l’occupation empêche l’entrée et ne dévie pas le mobile','world.control.shield'],
  ['model.straight','la trajectoire est une interpolation rectiligne','world.motion.sweep'],
  ['model.impulse','l’impulsion précède chaque pas','world.motion.acceleration'],
  ['model.turns','chaque rotation précède une avance','world.motion.turns'],
  ['model.inertia','le demi-tour immédiat est impossible','world.motion.inertia'],
  ['model.exclusive','l’attente d’une ressource est bloquante','world.concurrency.deadlock'],
  ['model.synchronous','les engagements et démentis portent sur le même retour','mobilization.surprise.scope']
].map(([term,meaning,id])=>Object.freeze({term,meaning,id})));
