// Examiner only. This register never supplies goals, tags, models, a
// list of candidate games or a policy to the pilot. Only A+B are open.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {read,digest} from './harness.mjs';
import {verdict} from './historical-verdict.mjs';
import {entry} from './historical-report.mjs';

export const target='docs/unified/distillation/registre.md';
export const versions=[
  ['H','U722b-intact'],['R','U723b-coexistence','relay'],
  ['K','U761b-native','model'],['F','U761c-relay','model'],
  ['K2','U764b-native','model'],['K3','U771b-native','model'],
  ['F3','U771c-relay','model'],['K4t','U772b-native','first'],
  ['K4','U774d-native','model'],['K5','U784b-native','model'],
  ['F5','U785b-relay','model'],['F5p','U785b-relay','prior'],
  ['F6g','U787b-commitment','guarded'],['F6c','U787b-commitment','cautious'],
  ['F7m','U789b-matched','keep'],['F7r','U789f-roles','carry'],['F8','U790d-live','joint'],
  ['K6','U794b-native','model'],['F9','U796b-initiative','joint'],['K7','U806b-native','model'],
  ['F10','U807b-steering','single'],['K8','U808b-native','model'],['F11','U810b-relay','single'],
  ['K9','U812b-native','model'],['K9i','U813b-native','model'],['K10','U814b-native','model'],['F12','U815b-relay','either'],
  ['K10e','U832b-native','adjacent']
];
const particular={
  SS07:{up:'Continuité, dépendance du contrôle et limite du chemin à pied',
    down:'Huit niveaux par K, déplacement du moyen et maintien vérifié',
    method:'Relier deux régions et stabiliser leur accès',
    next:'U788, gain à budget réduit. Apprendre à réfuter une position irréalisable',page:'SS07.md'},
  FT09:{up:'Loi relative et limite du témoin sans voisin',down:'Réemploi local et transfert partiel en C',
    method:'Apprendre une relation puis combiner les effets',next:'Départager deux fins réalisables',page:'FT09.md'},
  AMZE:{up:'Restriction confirmée sur source',down:'Reconstruction et contraste avec ZIPP',
    method:'Arrivée et effet du départ',next:'Retarder la disparition de la trace',page:'AMZE.md'},
  CAVA:{up:'Portée locale et retour sous hypothèse',down:'Source et C avec perte en sens unique',
    method:'Préconditions et liaison occultée',next:'Distinguer retour et contournement',page:'CAVA.md'},
  DNOI:{up:'Répétition et induction confirmées',down:'Source et réemploi sur deux tâches exposées',
    method:'Induire par classes de position',next:'Varier la classe et le bruit',page:'DNOI.md'},
  SB26:{up:'Affectation et validation confirmées',down:'Source et placement C, test natif superflu',
    method:'Suite sous plusieurs lectures',next:'Isoler le coût du test tardif',page:'SB26.md'},
  SYME:{up:'Composition confirmée dès le niveau 4',down:'Source et réemploi du mode sur cas exposés',
    method:'Composer les symétries',next:'Retirer un seul générateur nécessaire',page:'SYME.md'},
  ZIPP:{up:'Préserver la couverture dès le départ',down:'Source et abstention utile sur AMZE',
    method:'Prévenir une impasse',next:'Contrôler la durée du marquage',page:'ZIPP.md'},
  DIM6:{up:'Portée restreinte sur la source',down:'Confirmée sur source et C, calcul fourni',
    method:'Distinguer fonction et titulaire',next:'Réduire le coût des choix concurrents',page:'DIM6.md'}
};
function readVersion([mode,tag,arm]){
  const batch=read('docs/unified/evidence/'+tag+'.json.gz');
  const rows=mode==='H'?batch.run.records:batch.items.filter(v=>v.arm===arm).map(t=>{
    assert.equal(t.seal,digest(t.result));
    return t.result;
  });
  const map=new Map();
  for(const t of rows){
    const {levels,rights}=openCode(t.code);
    assert.equal(rights,'development-native');
    assert(!map.has(t.code)&&t.won<=levels);
    if(t.finished){
      assert.equal(t.won,levels);
      assert.equal(t.state,'WIN');
    }
    // Keep the fields used to compare the sealed histories. Do not
    // retain all the proposals and search traces of twenty batches.
    const {opening,seed,steps,finished,decisions,modelCredits,delegatedCredits,modelSteps}=t;
    const events=[{admission:t.events?.[0]?.admission}];
    map.set(t.code,{opening,seed,steps,finished,decisions,modelCredits,delegatedCredits,modelSteps,events});
  }
  if(mode==='F7m'){
    assert.equal(map.size,4);
    for(const [code]of map)if(!batch.report.cases[code].keep.changes)map.delete(code);
    return map;
  }
  if(mode==='F8'){
    assert.equal(map.size,1);assert(map.has(batch.report.code));
    return map;
  }
  if(mode==='F7r'){
    assert.equal(map.size,1);
    for(const [code]of map)assert(!batch.report.cases[code].carry.equalToKeep);
    return map;
  }
  assert.equal(map.size,registry.length);
  if(mode==='K4t'){
    // A diagnostic win is listed only where keeping a tie was causal.
    for(const [code]of map)if(!(batch.report.contrasts[code]?.first.change>0))map.delete(code);
  }
  return map;
}
// A controller seal includes the policy. Compare the actual public
// commands and their returns, not that policy-specific identifier.
const trajectory=t=>digest(t.steps.map(s=>[s.level,s.action,s.point?.x??null,s.point?.y??null,s.changed,s.after]));
const pending='Absence de preuve';
const practice={
  SS04:{method:'Réorienter la recherche vers un accès dont le détour augmente la dépense',
    up:'Deux accès au dernier niveau. Leur coût marginal est vérifié, la sélection reste facultative',
    down:'8/8 avec K, 7/8 sans le surcoût, 8/8 en retenant toutes les causes',
    next:'Tester un détour où une condition coûteuse est sans effet',page:'SS04.md'},
  SS05:{method:'Distinguer expérience d’activation et projet complet',
    up:'Interaction de deux niveaux entre recherche de contact et mise en charge',
    down:'8/8 avec K, 6/8 avec chaque mécanisme seul. Test anticipé également efficace',
    next:'Créer la même enquête sans fournir la famille des influences',page:'SS05.md'},
  SS02:{method:'Activer une possibilité d’accès en cours de livraison',
    up:'Geste modifié à score constant, nécessité non démontrée',
    down:'8/8 avant et après réorganisation de la recherche',
    next:'Mesurer un cas de retrait avec perte de solution',page:'SS02.md'}
};
const steeringCard={
  page:'SS03.md',method:'Distinguer une commande de plusieurs effets',
  up:'Projet exposé dès le premier geste, reprise à la frontière des niveaux sur cette source',
  down:'Six crédits reconstruits, puis deux au spécialiste. Cession initiale également victorieuse',
  next:'K8 les obtient en U808 et les conserve en U810. Tester des prémisses non données'
};
const historicalCards={
  TR87:{page:'TR87.md',method:'Obtenir une valeur par composition puis ajuster les exemples',
    up:'La suppression de la complétion historique retire les six crédits, U769',
    down:'Reconstruction sans plan de H dans K10, U814',
    next:'U819 confronte la composition à des commandes avec butée. Vérifier le coût de l’enquête'},
  SERI:{page:'SERI.md',method:'Extrapoler une valeur à partir des propriétés mesurées',
    up:'Retirer la relation historique fait perdre les six niveaux, U769',
    down:'Reconstruction sur source par K9, U812',
    next:'Vérifier le transfert de la combinaison conditionnelle sur une autre situation'},
  SS03:{page:'SS03.md',method:'Dépôt indirect par fermeture et propagation',
    up:'Hypothèse issue de la simulation de la suite historique sur un départ exposé',
    down:'K8 retrouve le dépôt sans la suite historique, U808',
    next:'Mesurer le transfert et la réfutation de la poussée hors de cette géométrie'},
  SS04:{page:'SS04.md#ss04',up:'Durée du maintien et substitution à tester séparément',
    down:'Six crédits dans K, dont un avec interruption et reprise',method:'Maintien pendant une traversée',
    next:'Chercher quand le remplacement tardif est interdit'},
  SS05:{page:'SS05.md#ss05',up:'Portée de déplacement testée contre oubli et contrôle local',
    down:'Six crédits dans K, dont quatre dépendent de la lecture de la loi antérieure',
    method:'Effet collectif selon la distance',next:'Préserver la portée valide en cas de nouvelle géométrie'},
  SS07:{page:'SS07.md#ss07',up:'Disponibilité régionale confirmée sur trajectoires',
    down:'K reconstruit les huit niveaux depuis le besoin, avec lois fournies',method:'Mouvement relatif et renouvellement',
    next:'Transposer la dépendance à une autre opération sans trajectoire source'}
};
const sharedCards={
  SS08:{up:'Hypothèse de réserve de temps pour le successeur',
    down:'Reprise précoce complète, perte de cinq crédits en reprise tardive',
    method:'Conserver une possibilité de révision',next:'Séparer temps, état et mémoire au transfert'},
  SS09:{up:'Hypothèse de reprise sans loi héritée',
    down:'H reprend après un crédit et termine les sept autres',
    method:'Réidentifier les rôles à la reprise',next:'U786 économise deux gestes, comme la poussée supposée. Essayer un effet différentiel'},
  SS10:{up:'Nécessité du préfixe non établie',
    down:'Reprise avec huit crédits par H après cinq actions de K',
    method:'Reprendre une expérience en cours',next:'Retirer le préfixe à coût comparable'},
  SS18:{up:'Hypothèse de reprise après une mesure de portée',
    down:'H termine après quatre gestes de K, dont une mesure',
    method:'Reconstituer une enquête sans mémoire',next:'Comparer avec le droit de relire la mesure'}
};
export function rows(){
  const history=versions.map(readVersion);
  const {pairs}=verdict();
  const entries=[];
  for(const origin of registry){
    const {code,levels}=origin;
    const [h,r,k,f]=history.map(m=>m.get(code));
    const card=particular[code];
    const readers=history.map(m=>m.get(code));
    const current=card??{up:pending,down:pending,method:'Attribution à instruire',
      next:k.finished?'Isoler le lien causal de K':r.finished?'Décomposer le projet R':'Identifier la compétence décisive de H'};
    for(const [i,t]of readers.entries()){
      if(!t&&['K4t','F7m','F7r','F8'].includes(versions[i][0]))continue;
      assert(t.opening===h.opening&&t.seed===h.seed);
      if(!t.finished)continue;
      const [mode,tag]=versions[i];
      // Identical repetitions are covered by the prior entry except
      // where a new causal test on that capability calls for its own row.
      if(mode==='K10e'){
        const earlier=readers[versions.findIndex(([x])=>x==='K10')];
        if(trajectory(earlier)===trajectory(t))continue;
        assert.equal(code,'SS03');
        assert.equal(trajectory(earlier),trajectory({steps:t.steps.slice(1)}));
      }
      if(mode==='K9i'&&code!=='SS07'&&trajectory(readers[i-1])===trajectory(t))continue;
      if(mode==='K2'&&code!=='DIM6'&&trajectory(k)===trajectory(t))continue;
      if(mode==='K3'&&trajectory(history[i-1].get(code))===trajectory(t))continue;
      if(mode==='K4'&&trajectory(history[versions.findIndex(([x])=>x==='K3')].get(code))===trajectory(t))continue;
      if(['K5','K6','K7','K8','K9','K10'].includes(mode)&&versions.slice(0,i).some(([name],j)=>
        name.startsWith('K')&&name!=='K4t'&&readers[j]?.finished&&trajectory(readers[j])===trajectory(t)))continue;
      const solo=mode.startsWith('K'),help=mode.startsWith('F');
      if((mode==='F5'||mode==='F5p')&&versions.slice(0,i).some(([name],j)=>
        ['F3','F5'].includes(name)&&readers[j]?.finished&&
        digest(readers[j].decisions)===digest(t.decisions)&&trajectory(readers[j])===trajectory(t)))continue;
      if(mode==='F3'&&f.modelCredits===t.modelCredits&&
         digest(f.decisions)===digest(t.decisions)&&trajectory(f)===trajectory(t))continue;
      if(mode==='F9'){
        const old=readers[versions.findIndex(([x])=>x==='F6g')];
        if(old.finished&&trajectory(old)===trajectory(t)&&digest(old.decisions)===digest(t.decisions))continue;
        const k6=readers[versions.findIndex(([x])=>x==='K6')];
        assert(k6.finished&&trajectory(k6)===trajectory(t)&&t.modelCredits===levels&&
          t.decisions.every(x=>x==='model')&&t.events[0].admission.contingent);
      }
      if(['F10','F11','F12'].includes(mode)){
        const old=readers[versions.findIndex(([x])=>x===(mode==='F12'?'F11':mode==='F11'?'F10':'F9'))];
        if(old.finished&&trajectory(old)===trajectory(t)&&digest(old.decisions)===digest(t.decisions))continue;
        assert(!t.events[0].admission.defer&&t.modelSteps>0);
      }
      const admission=['F6g','F6c'].includes(mode);
      if(admission){
        const other=readers[versions.findIndex(([x])=>x===(mode==='F6g'?'F5':'F6g'))];
        if(other.finished&&trajectory(t)===trajectory(other)&&digest(t.decisions)===digest(other.decisions))continue;
        assert(t.events[0].admission.defer&&t.modelSteps===0&&trajectory(h)===trajectory(t));
      }
      const sameAs=readers.findIndex(v=>v&&trajectory(v)===trajectory(t));
      const agency=help?t.modelCredits+' K + '+t.delegatedCredits+' H':mode;
      const actor=help?readers[versions.findIndex(([x])=>x===(mode==='F9'?'K6':mode==='F10'?'K7':mode==='F11'?'K8':mode==='F12'?'K10':'K'+mode.slice(1)))]:null;
      const proof=help&&t.modelCredits===levels&&actor?.finished&&
        t.decisions.every(d=>d==='model')&&trajectory(actor)===trajectory(t);
      const uses=solo||proof;
      entries.push({code,mode,tag,levels,agency,cost:t.steps.length,success:true,
        trajectory:sameAs<i?versions[sameAs][0]:null,
        up:uses?current.up:pending,down:uses?current.down:pending,
        method:card&&!uses?'Attribution à isoler':current.method,
        next:card&&!uses?'Isoler le mécanisme de '+mode:current.next,page:current.page,
        ...mode==='K10e'&&{page:'SS03.md#u832',method:'Éprouver une loi au contact avant de partir',
          up:'Restriction du parent. Une réponse informative peut déjà être obtenue en chemin',
          down:'Reconstruction en développement. Le geste ajouté est redondant, 494 gestes suivants identiques',
          next:'Mettre le test en concurrence avec le premier geste utile, puis mesurer le coût sur une autre situation'},
        ...mode==='H'&&entry(code,pairs),
        ...(mode==='H'||help&&t.delegatedCredits===levels&&trajectory(h)===trajectory(t))&&historicalCards[code],
        ...(mode==='F5'||mode==='F5p')&&!proof&&sharedCards[code]&&{
          ...sharedCards[code],page:'../U785-resultats.md#'+code.toLowerCase()},
        ...mode==='F9'&&{page:'SS02.md',method:'Garder une initiative révisable dès le premier geste',
          up:'Deux contre-exemples en développement pour les critères pris séparément',
          down:'Les huit crédits de K reproduits dans le relais, sans avantage de score sur H',
          next:'Éprouver la récupérabilité du premier contact sur une situation nouvelle'},
        ...(mode==='K7'||mode==='F10'&&proof)&&practice[code],
        ...mode==='F10'&&!proof&&code==='SS03'&&steeringCard,
        ...mode==='F12'&&proof&&code==='SERI'&&{page:'SERI.md#u815',method:'Arbitrer les propriétés qui désignent la valeur manquante',
          up:'Les propriétés utiles ont été éprouvées en U812',
          down:'Six crédits sous le contrôle complet de K10 dès le premier geste. Commandes inchangées par rapport à H',
          next:'Éprouver le filtre sur une autre série à propriétés concurrentes'},
        ...mode==='F12'&&proof&&code==='TR87'&&{page:'TR87.md#u815',method:'Admettre une expérience immédiatement lisible',
          up:'U819, 133/160 en C avec révision locale, 9/160 sans composition. Réessai simple supérieur',
          down:'Six crédits de K10 par le relais. Enlever le critère de mesure immédiate les attribue à H',
          next:'Tester des lois dont la durée dépend de la valeur à modifier'},
        ...mode==='F11'&&proof&&code==='SS03'&&{page:'SS03.md',method:'Maintenir une occupation en revenant sur un effet secondaire',
          up:'Principe transmis dans les 96 bases U809 avec limites de transfert',
          down:'Les huit crédits de K8 sont reproduits sans reprise de H. Changement d’auteur au geste 275',
          next:'Éprouver une autre forme de continuité à perception incertaine'},
        ...mode==='K10'&&code==='TR87'&&{page:'TR87.md',method:'Modifier les prémisses sous une correspondance composée',
          up:'Liaisons testées par retraits. La vérification seule ne surpasse pas la reprise par cache sur ce parcours',
          down:'Six crédits et 149 gestes. Sans transmission entre niveaux du même départ, quatre crédits',
          next:'U819 confirme le transfert en C et quatre abstentions. Distinguer les causes du silence reste ouvert'},
        ...mode==='K9i'&&code==='SS07'&&{page:'SS07.md#u813',method:'Filtrer les lectures par leurs conditions nécessaires',
          up:'Le coût du lecteur potentiel interfère sans proposition. Les deux conditions sont conjointement nécessaires',
          down:'Reprise du geste 567. Huit crédits et parcours K8 rétablis, SERI conservé',
          next:'Distinguer arrêt précoce, perte de mesure et absence de la relation sur de nouveaux supports'},
        ...mode==='K9'&&code==='SERI'&&{page:'SERI.md',method:'Croiser les propriétés qui prédisent une valeur absente',
          up:'Contrainte simultanée remontée vers le modèle commun. Une seule règle conserve un niveau',
          down:'Reconstruction sur source sans la réponse historique, 24 choix identiques à H',
          next:'Éprouver une relation inédite et protéger les budgets des lecteurs concurrents'},
        ...mode==='K8'&&code==='SS03'&&{page:'SS03.md',method:'Réutiliser la fermeture comme moyen de maintien à distance',
          up:'Lecture de marques et restauration conjointement décisives sur la source, programmation des opérateurs',
          down:'Huit crédits reconstruits depuis les observations. 494 gestes dont une prévision de 152',
          next:'U809, +30 bases sur 96 contre le parent et trois pertes face à la méthode locale. Expliquer les pertes'},
        ...mode==='K6'&&{method:'Réserver les porteurs et produire leurs propres conditions d’accès',
          up:'Rendre les deux côtés de l’intervention atteignables, pénurie prédite avant le premier geste',
          down:'Reconstruction autonome sur source, 8/8 en 502 gestes contre 444 pour H',
          next:'Vérifier remobilisation apprise et autre famille sans connaissance de la source',page:'SS02.md'},
        ...mode==='F8'&&{method:'Relier un matériau consommé à la desserte des commandes de passage',
          up:'Deux liens acquis publiquement par K au premier crédit, interaction de cinq niveaux',
          down:'K deux puis H vierge six. Premier geste modifié 96. Calcul temporel direct à égalité',
          next:'Éprouver le retour dans K et sur un autre épisode, avec réversion',page:'SS02.md'},
        ...mode==='F7r'&&{method:'Transplanter la continuité seule après 51 gestes concordants',
          up:'Passage et transformation conjointement décisifs dès le niveau 4. Interaction de cinq crédits',
          down:'K deux puis H six. Sortie et mouvement seuls insuffisants',
          next:'Inférer les deux effets sans refaire le préfixe avec H',page:'../U789-roles.md'},
        ...mode==='F7m'&&{method:'Conserver la mémoire du spécialiste après une suite commune',
          up:'Effet du maintien établi. Deux effets isolés dans U789h',
          down:'Deux crédits de K puis six de H. À froid, deux puis un',
          next:'Comparer au coût de la transmission depuis K',page:'../U789-resultats.md'},
        ...admission&&{method:'Responsabilité conservée par H dès le début',
          up:'Risque de reprise après une lecture incomplète. Critère proposé en développement',
          down:mode==='F6g'?'H retrouve son parcours. La nécessité du critère reste ouverte':
            'La précaution supplémentaire abandonne un préfixe viable sans gain',
          next:'Conserver les observations pour reprendre plus tard',page:'../U787-resultats.md'},
        ...mode==='K4'&&{method:'Inclure un effet vide mesurable',up:'Portée locale et causes compatibles',
          down:'Nouvelle suite sur la source, gain en C exposé'},
        ...mode==='K4t'&&{method:'Conserver les effets indiscernables',up:'Retrait causal sur projet court',
          down:'En C, cinq gains et deux pertes',next:'Mesurer la marge après le test'}});
    }
  }
  return entries;
}
export function render(records){
  const ref=versions.map(([mode,t])=>'['+mode+'](../evidence/'+t+'.json.gz)').join(' · ');
  const lines=['# Distillation des réussites autorisées','',
    '[Consigne](../GSA-distillation-bidirectionnelle.md) · [Unification](../GSA-unification-modelisation-raisonnement-decision.md) · [Filiation](../GSA-filiation-specialisation-apprentissage-continu.md) · [Registre U](../README.md)','',
    'Les '+new Set(records.map(t=>t.code)).size+' jeux ouverts terminés apparaissent une fois par version de référence victorieuse. H désigne le pilote intact, R la coexistence, K la reconstruction isolée et F le relais. K2 reprend seulement les différences et la contre-épreuve de durée sur DIM6. K3 indique les parcours différents de U764b après la reconstruction des contraintes de référence. F3 précise les changements de parcours ou de responsabilité par rapport à F. K4t est un témoin de projet court, limité aux gains attribués à la révision dans ce témoin. K4 signale les parcours du modèle complet U774d différents de K3. K5 recense les trajectoires victorieuses de U784b absentes des versions complètes précédentes de K. F5 correspond au relais avec K5, F5p aux parcours de son témoin antérieur. Sont distinguées les victoires différentes de F3, en ne répétant pas le même parcours avec les mêmes auteurs dans les deux bras. F6g recense les différences avec F5 à la suite du choix initial de responsabilité. F6c indique les modifications supplémentaires dues à la cession systématique en présence de risque. F7m ajoute la victoire du diagnostic sur les reprises où la mémoire du spécialiste modifie le parcours. F7r décrit le parcours distinct de la greffe de continuité après les mêmes gestes. F8 donne la reprise après déclaration de K sans avoir fait observer le spécialiste. K6 ajoute les trajectoires victorieuses inédites de U794b par rapport aux K précédents. F9 compare le relais U796b à F6g après le nouveau choix initial de responsabilité. K7 ajoute les trajectoires victorieuses distinctes de U806b. F10 enregistre le changement de parcours ou d’auteur de U807b face à F9. K8 ajoute les trajectoires victorieuses inédites de U808b. F11 indique les différences supplémentaires du relais U810b par rapport à F10. Une même trajectoire peut avoir plusieurs auteurs. Le nombre de lignes ne mesure ni des jeux nouveaux ni la couverture des gestes HID. Les résultats du jury restent entièrement agrégés.','',
    'Preuves des versions relevées dans cette édition, '+ref+'. Une fiche liée détaille les hypothèses, les retraits, les coûts et les autres versions significatives. « Absence de preuve » concerne la vérification dans ce sens pour ce registre. Les essais historiques restent acquis.','',
    'Pour clore toute réussite, documenter la montée et la descente séparément, même quand une preuve manque. Conserver le spécialiste et comparer au parent antérieur, à un retrait et à un calcul simple. Un gain sur la source ne suffit pas à établir un transfert.','',
    '[Retraits U768](../U768-distillation.md) · [Journal des 777 gestes](gestes.md). La reconstruction reproduit U764b. Les fiches K ne sont attribuées au relais que pour des gestes tous émis par K et identiques. Elles ne qualifient jamais H ou R par simple égalité de parcours.','',
    '[Relais U771c](../U771-relais.md) · [75 décisions supplémentaires de K](FT09-gestes.md). F3 reproduit K3 sur les huit jeux où K3 a agi. Sur les 32 autres, H intervient dès le premier geste. F3 compte 40 réussites en tout, dont huit par K.','',
    '[Révision U772](../U772-revision.md) · [Vérification du projet choisi](FT09-revision.md). K avec classement complet reste à 8 jeux et 52 niveaux. Le témoin court passe de 5 à 6 jeux sans les cumuler avec K.','',
    '[Contrastes de U773](../U773-resultats.md). En C, la conservation ajoute trois réussites nettes au témoin court. Prévoir un effet vide en donne deux de plus au modèle complet. Aucune de ces unités ne compte comme un jeu natif.','',
    '[Construction différée U774](../U774-resultats.md). K4 retrouve sur FT09 le parcours du témoin K4t. Sur A+B la construction différée seule ne change aucune commande.','',
    '[Contrôle U775 sur C inédit](../U775-resultats.md). La construction différée passe de 44 à 64 couples sur 240, sans perte. Le contact seul et le retrait du signe montrent des gains et des pertes.','',
    '[Réouverture U776](../U776-resultats.md). Sur les deux archives C de développement, 11 et 14 gains sans perte. Les lois jumelles des gains étaient inabordables. Le pilote isolé réinstrumenté reproduit K4 en natif.','',
    '[Première fiche SS07](SS07.md) · [Test de la dynamique U777](../U777-resultats.md). Projections conservées, 110 erreurs communes observables, reprise des charges vérifiée séparément de la décision.','',
    '[U778, choix depuis la pénurie](../U778-resultats.md). K progresse de 52 à 60 niveaux. Les huit victoires de K4 gardent leurs parcours. SS02, SS04, SS07, SS08 et SS09 progressent sans être terminés par K.','',
    '[U779, lecture et comparaison](../U779-resultats.md). K 8/40, 64/270. Deux crédits de plus sur SS05 et deux sur SS07. Les huit jeux terminés conservent les mêmes trajectoires.','',
    '[U780, conservation des rôles](../U780-resultats.md). K 8/40 et 68/270. [SS05](SS05.md) atteint six crédits. SS07 change son choix et conserve quatre crédits. Les succès complets de K gardent leur trajectoire.','',
    '[U781, engagements partagés](../U781-resultats.md). K 8/40 et 70/270. Deux niveaux de plus sur SS07. Le maintien du résultat déjà produit est testé par retrait.','',
    '[U782, maintenir un accès](../U782-resultats.md). K 8/40 et 74/270. [SS04](SS04.md) et [SS07](SS07.md) progressent. Le témoin temporaire gagne un crédit sur le premier et en perd un sur le second.','',
    '[U783, durée et lecture des matériaux](../U783-resultats.md). K 8/40 et 75/270. Six crédits sur SS04. Sur SS07 deux lectures aboutissent au même contact sans crédit de plus.','',
    '[U784, construire un moyen et son accès](../U784-resultats.md). K termine [SS07](SS07.md), déjà réussi par H. Les deux sens portent sur une source travaillée.','',
    '[U786, reprise de SS09 avec la loi acquise](../U786-resultats.md#ss09). 8 niveaux en 426 gestes contre 428 sans usage de la loi. Une poussée supposée suffit à produire les mêmes gestes. Distinguer la preuve de la liaison et la nécessité de l’apprentissage.','',
    '[U785, compatibilité des reprises](../U785-resultats.md). F5 gagne 35 parties et 248 niveaux contre 35 et 252 en F5p. Le refus de candidature et les pertes sont détaillés séparément des victoires.','',
    '[U787, prise en charge dès le départ](../U787-resultats.md). Cinq échecs du relais évités en gardant H dès l’ouverture. Le modèle renonce à une part de ses crédits.','',
    '[U788, passage dans C](../U788-resultats.md). Avec les rôles de mouvement fournis, 84/120 contre 83 sous plafond réduit et 84 de part et d’autre au plafond ordinaire. Les impossibilités coûtent davantage.','',
    '[U789, reprise de SS02](../U789-resultats.md). Les deux premiers niveaux sont remportés par K. Les six suivants bénéficient de l’expérience conservée sur les 51 gestes également choisis par H.','',
    '[U789, rôle conservé](../U789-roles.md). Les reprises par placement seul et sans sol répètent la suite de F7m. La continuité seule répète le parcours sans inférences ni preuves de [U789d](../U789-composantes.md).','',
    '[U789, maintien des deux effets](../U789-conditions.md). Huit états distincts, deux suites de décisions. Les deux effets ensemble retrouvent la trajectoire de F7m, même sans la liste des sols.','',
    '[U790, SS02 sans recalcul du préfixe](SS02.md). Les deux effets de K rétablissent cinq crédits dans le relais, avec 20 changements de matière ou de passage prévus et observés.','',
    '[Parcours actuels](parcours.md) · [Relevé U797](../U797-bilan.md) · [Portée des conditions U798](../U798-intervalles.md). Les dix réussites de K couvrent 1 921 gestes. Les changements de priorité de recherche de [U795](../U795-resultats.md) préservent ces trajectoires.','',
    '[U796, remise sous condition](../U796-resultats.md). F9 termine les 40 parties, dont dix entièrement par K. Une seule attribution de partie diffère de F6g.','',
    '[U794, SS02 sans reprise de H](../U794-resultats.md). Le même modèle produit les conditions de livraison, recalcule une affectation à l’épreuve de l’accès et franchit les huit niveaux.','',
    '[Attribution de H sur les 40 jeux](../U769-attribution.md). Les liens de H donnent les pertes et les substitutions par droit de nomination. Les propositions de principes restent à éprouver hors de leur source.','',
    '[U798 à U800, durée et substitution](../U800-resultats.md). Les trajectoires de DIM6, SS02 et SS07 distinguent présence, continuité et identité. La relation est éprouvée séparément en C, sans expérience native transmise. Sur la famille exclue de l’apprentissage, 35 gains sur 160 bases. Sur les 128 inversions de loi, cinq pertes. Aucun nouveau jeu natif attribué.', '',
    '[U805, nouvelles formes de remplacement](../U805-resultats.md). Sur les deux familles réservées de C, 144 bases sur 384 admettent quatre réussites par le modèle, contre 89 sans acquisition et 139 par accord immédiat. Sous la loi hors vocabulaire, 23 gains et 27 pertes contre le départ à froid. Aucun transfert de mémoire de C vers les parties natives.', '',
    '[U806, organiser un essai de portée collective](../U806-resultats.md). K retrouve deux réussites de H, SS04 et SS05. Le gain de onze niveaux est mesuré sur le développement. Le témoin examinant toutes les conditions égale le résultat.', '',
    '[U807, effets secondaires et initiative](../U807-resultats.md). Le relais reconstruit douze parties seul et passe la main pour 180 crédits. SS03 comprend six crédits de K et deux crédits du spécialiste.', '',
    '[U808, effet secondaire au service d’une destination](../U808-resultats.md). K seul retrouve les deux derniers niveaux de [SS03](SS03.md), 13 jeux et 97 niveaux. Aucun autre parcours modifié. Pas de gain externe.', '',
    '[U809, propagation sur des géométries nouvelles](../U809-resultats.md). Sur la loi favorable, 37/96 bases dans les deux vues, contre 7 pour le parent. Transfert de planification en C avec lois fournies. Aucun transfert perceptif ou apprentissage entre parties établi.', '',
    '[U810, K8 en relais](../U810-resultats.md). Les 40 parties sont conservées avec 92 crédits de K, 178 de H. Changement de responsabilité sur SS03.', '',
    '[U812, K9 et propriétés de forme](../U812-resultats.md). [SERI](SERI.md) est reconstruit en 24 gestes. [SS07](SS07.md) perd le dernier niveau par épuisement. 13 parties et 102 crédits, développement seulement.', '',
    '[U813, K9i et coût de la perception](../U813-resultats.md). [SS07](SS07.md#u813) retrouve son huitième crédit. [SERI](SERI.md) reste identique à K9. 14 parties et 103 crédits sans recul face à K8.', '',
    '[U814, K10 et exemples révisables](../U814-resultats.md). [TR87](TR87.md) est reconstruit en 149 gestes. K10 ajoute les parcours victorieux inédits. 15 parties et 109 crédits en développement.', '',
    '[U815, F12](../U815-resultats.md). SERI et TR87 passent de H à K dès le premier geste, sans perte de crédit. Les trajectoires et auteurs identiques à F11 renvoient aux lignes précédentes. [U819](../U819-resultats.md) mesure à part le transfert C des correspondances.', '',
    '[U822](../U822-resultats.md). Les mêmes quinze parcours K10 sont rejoués à l’identique sur les quarante départs. Voir les lignes K antérieures et [les dossiers des quinze succès](K10.md). [TR87 sans la mémoire](TR87.md#u822) reste à quatre crédits. [U821](../U821-resultats.md) isole le transfert synthétique.', '',
    '[U826](../U826-resultats.md). Les 15 succès de K10 conservent leurs commandes, leurs retours et les verdicts [dans les deux sens](K10.md). La nouvelle maille n’agit sur aucun départ natif. Elle reste à transférer après [U825](../U825-resultats.md).', '',
    '[U831](../U831-resultats.md). Les quinze réussites de [K10](K10.md) gardent leurs trajectoires et leurs deux verdicts. Sur SS07, l’analogie consomme 185 arêtes supplémentaires sans changer de commande. SS08, SS09 et SS10 donnent lieu à des contrôles de composition du groupe, sans crédit nouveau.', '',
    '[U832](../U832-resultats.md). Le modèle garde les 15 succès de [K10](K10.md). Le bras élargi K10e modifie une réussite, [SS03](SS03.md#u832). Les 14 autres renvoient aux trajectoires antérieures. Aucune promotion.', '',
    '[U833](../U833-resultats.md). Les 15 jeux terminés de [K10](K10.md) conservent leur trajectoire, avec leurs deux verdicts. Sur SS10, trois crédits de développement supplémentaires. Le spécialiste de [SS07](SS07.md) reste disponible et le retrait du placement du moyen lui coûte un niveau dans K avec ou sans préparation de l’entrée.', '',
    '[U835](../U835-resultats.md). Les 15 parcours complets de K10 sont inchangés, comme leurs deux verdicts de distillation. La mesure locale après une première lecture vide change six suivis sur les vingt cas concernés sans aucun crédit. Aucun nouveau descendant acquis.', '',
    '[U837](../U837-resultats.md). M autonome, 15 fins identiques à K10. Pour le seul succès dont le contrôle impatient change le trajet, on retrouve exactement [SS03 de K10e](SS03.md#u832). Les pertes de SS05 et SS07 sous retrait sont documentées, sans effacer les compétences antérieures. Sur SS10, trois crédits partiels, aucun apprentissage inter-épisodes ni nouvelle convention établie.', '',
    '[U839](../U839-resultats.md) et [U840](../U840-resultats.md). Les quinze fins conservent leurs parcours. La reprise d’un effet apporte trois premiers crédits dans le développement, traités dans les deux sens sur [LS19, LS20 et MEMO](../U839-resultats.md#distillation-partielle). Le filtrage préalable des méthodes retrouve les gestes de U837, sans nouvelle acquisition durable.', '',
    '### Premiers niveaux en reconstruction autonome', '',
    'U839 et U841, [contrôle des deux premières dispositions](../evidence/U843a-premiers-niveaux.json). Les trois lignes ci-dessous suivent un crédit, indépendamment des fins du pilote historique. Les preuves C restent séparées des essais natifs.', '',
    '| Fiche et version | Crédit | Spécialité → parent | Parent → spécialité | Persistance native |',
    '|---|---|---|---|---|',
    '| [LS19 · Trois niveaux](LS19.md) · [U871](../U871-continuite.md) | 1/8 | Compatibilité malgré fusion, effectif non conservé au 20 | Groupe utile dans LS20. [En C](../U872-resultats.md), A vers B 80/80 contre 66 | [U873](../U873-resultats.md) puis [U875](../U875-resultats.md) en C, 109 preuves positives réutilisées sans erreur sous repères conservés. 19 sur 25 invalides sous substitution cachée |',
    '| [LS20 · Trois niveaux](LS20.md) · [U871](../U871-continuite.md) | 7/7 | Maintien sous transformation et réouverture conditionnelle | Exclusion utile au trajet de LS19. [En C](../U872-resultats.md), B vers A 80/80 contre 70 | [U873](../U873-resultats.md) puis [U875](../U875-resultats.md) en C, 251 refus conservés sans erreur sous repères conservés. 15 sur 43 invalides sous substitution cachée |',
    '| [LS19 L1](LS19-L1.md) · U839 | 5 gestes | Déplacement commun mesuré | Réemploi sur LS20 à autre maille, retrait positif | Reconstruit après crédit |',
    '| [LS20 L1](LS20-L1.md) · U839 | 17 gestes | Interdit local et reprise de suite | Effet sur la suite de LS19 sans nouveau crédit | Reconstruit après crédit |',
    '| [MEMO L1](MEMO-L1.md) · U839, U841 | 10 gestes | Porteur substituable sous condition | Réemploi au niveau 2, convention fixe à égalité | Dans le départ uniquement |',
    '| [SKBN L1](../U842-resultats.md#fiche-skbn-l1) · U842 | 24 gestes | Réoccupation et mobilité conditionnelle | Application sous budget et deux retraits, hors source ouvert | Dans le départ uniquement |',
    '| [LOGI L1](LOGI-L1.md) · U848 | 4 gestes | Séparer commandes et effets, révoquer le transport hors contexte | Deux retraits natifs et épreuve synthétique à effectifs différents | Aucun rappel natif en U848 |',
    '| [LOGI L2](LOGI-L2.md) · U849 | 8 gestes | Retester un lien sous une autre condition, restaurer un effet antérieur | Rappel des classes après crédit, retraits séparés et retour inverse | Dans le départ uniquement |', '',
    '[U844, contre-épreuves des trois premières fiches](../U844-contre-epreuves.md). Le suivi du premier point peut cacher une séparation du groupe, un refus peut expirer et une origine unique peut tromper. Les essais synthétiques sont isolés.', '',
    '[U845, restitution après redémarrage](../U845-resultats.md). Dans C, la confrontation de deux conventions change les conditions de transfert vers un quatrième type de déplacement. Les trois fiches isolent la part apportée par chaque analogue. Aucune mémoire des parties natives n’a été introduite ou sauvegardée dans ces essais.', '',
    '### Transmission de H vers K en développement', '',
    'À chaque apport, [chercher ses bénéficiaires hors source et ses limites](../U878-fecondite.md), puis examiner la première rupture dans le sens inverse. Les exemples du [mandat](../GSA-fecondite-croisee.md), le [détail U876](../GSA-fecondite-U876.json) et la [matrice initiale](../GSA-matrice-U876.csv) restent immuables et hors décision. Un apport enseigné a toute sa valeur. La provenance et l’effet sont deux résultats distincts.', '',
    'Pour chaque service, [suivre les cinq directions de filiation et leur évolution](../U880-croissance.md). Décrire aussi les descendants sans demande connue et distinguer les possibilités, les contrats, les calculs vérifiés et leurs effets. [Mandat et exemples hors décision](../GSA-croissance-archetypes.md).', '',
    'Pour chaque apport, [relier la circonstance, la prévision, la première décision et la preuve du repli](../U915-circonstances.md). Distinguer la récupération improvisée d’une suite vérifiée avant l’essai. [Mandat permanent S1 à S8](../GSA-circonstances-deliberation.md).', '',
    'Examiner dans les deux sens la [filiation avec les principes de PicoKosmos](../U918-pico.md). Pour chaque nouvelle fiche, décrire une analogie utile, un refus motivé ou une lacune. La présence dans le code, la démonstration de provenance et la contribution causale reçoivent des verdicts séparés.', '',
    'Pour chaque dossier, [séparer les opérations A1 à A3 et leur emploi](../U923-algebres.md), puis [sceller la prévision de complémentarité](../U923-prevision.md) avant calcul conjoint quand elle est mesurable. Une attribution a posteriori ne reconstitue pas cette prévision.', '',
    'Chaque distillation ouvre désormais trois verdicts selon le [mandat permanent](../GSA-trois-niveaux-enrichissement-intellectuel.md) et la [fiche commune](../GSA-fiche-trois-niveaux.md). N1 concerne la spécialité, N2 la généralisation et le retour, N3 les opérations intellectuelles de GSA. Chacun conserve son propre degré de preuve V0 à V4. Les dossiers antérieurs restent à examiner lorsque leur état est inconnu. [Première fiche et limites](CATL.md).', '',
    '| Fiche | Crédits dans K | Spécialité → parent | Parent → spécialité | Persistance |',
    '|---|---:|---|---|---|',
    '| [CATR](CATR.md) · [U853](../U853-resultats.md) | 6/6 | Contribution orientée, réécriture explicite et validation de deux échelles construites | Deux composantes nécessaires sur la source, mise en correspondance et décision autonomes | Leçon déclarée relue au redémarrage, aucune acquisition entre parties |',
    '| [LS20 L2](LS20-L2.md) · [U854](../U854-resultats.md) | 2/7 depuis le départ | Effet distant réitérable, comparaison entre échelles, dépense et renouvellement | Deux explications locales, nouvelle visite et plan de maintien vérifiés, retrait positif, refus sur LS19 | Relecture des déclarations après redémarrage, lois reconstruites dans le niveau |',
    '| [LS20 L3](LS20-L3-L5.md#niveau-3) · [U855](../U855-resultats.md) | 3/7 | Effet secondaire déduit d’une entrée et de son espace disponible | Confirmation sur un axe et une longueur différents | Reconstruit depuis l’image et le geste |',
    '| [LS20 L4](LS20-L3-L5.md#niveau-4) · [U855](../U855-resultats.md) | 4/7 | Adjacence d’un signe orientée par un changement | Cycle local d’encres vérifié, autres dispositions construites | Nouvelle orientation apprise localement |',
    '| [LS20 L5](LS20-L3-L5.md#niveau-5) · [U855](../U855-resultats.md) | 5/7 | Préserver une classe et réviser sa réalisation | Retrait du maintien, puis reprise sur une autre opération | Recalcul après crédit, aucune sauvegarde native |',
    '| [LS20 L6](LS20-L6.md) · [U856](../U856-resultats.md) | 6/7 | Concilier une rencontre, une transformation partiellement prévue et la poursuite d’obligations distinctes | Quatre variations contrôlées, une libération observée et réemploi d’une projection temporelle | Cadences et conséquences acquises pendant le niveau, cours explicite relu après redémarrage |',
    '| [LS20 L7 et jeu](LS20-L7.md) · [U857](../U857-resultats.md) | 7/7 avec K instruit | Réexaminer une perte de visibilité et réancrer un effet appris | Projection temporelle et reprise conditionnelle testées avec et sans connaissances antérieures | Effets appris dans la partie, aucune acquisition native entre parties |',
    '| [LOGI](LOGI.md) · [U858](../U858-resultats.md) | 6/6 avec K instruit | Réviser les causes compatibles et tester si le nombre suffit | Application sur relais inédits de la partie, révision après une commande extérieure et contre-exemple d’ordre | Lignes mesurées réutilisées dans la partie, transfert indépendant ouvert |',
    '| [LOGI en C](LOGI.md) · [U877](../U877-resultats.md) | Instrument synthétique après redémarrage | Construire une relation d’équivalence et séparer les contextes après conflit | 128/128 sur deux effets recombinés contre 33 à froid. Après correction locale, chute à 32. Aucune transmission de C au natif | Le lecteur choisit ses contrastes. Leur valeur durable face à l’observation seule reste à établir |',
    '| [CATL](CATL.md) · [U862](../U862-resultats.md) | 6/6 avec K instruit | Séparer des classes illustrées puis confronter la marque de réponse à une autre requête | Six prédicats réinduits dont une conjonction, retraits sur l’ordre et la cardinalité | 42 réemplois locaux, [N3 en C](../U866-resultats.md), [lecture conditionnelle après redémarrage](../U867-resultats.md) sans mémoire entre parties natives |',
    '| [HOLE](HOLE.md) · [U864](../U864-resultats.md) | 6/6 avec K instruit | Le réglage prépare la comparaison de plusieurs portées possibles du geste suivant | Classifieur de CATL opérant sur des relations de contenu, comparaison de trois portées puis révision au geste 56 | [N2 V1 en C](../U865-resultats.md) et [N3 V1](../U866-resultats.md) sous correspondance fournie. [U867](../U867-resultats.md) conserve une condition de lisibilité en C, transfert réversible sur une portée commune |',
    '| [MIND](MIND.md) · [U868](../U868-resultats.md) | 6/6 avec K instruit | Conserver les quantités et les positions après chaque changement d’adresse et retour partiel | La référence et le stock bornent les affectations, un témoin local permet de les réviser. Le parent de HOLE prépare deux mesures | 52 possibilités avant le couple, deux lectures utiles puis une seule affectation. Autre regroupement suffisant. [Réemploi du calcul de quantité](THER.md) en développement, rétention à éprouver |',
    '| [SKBN](SKBN.md) · [U917](../U917-resultats.md) | K instruit 6/6, 113 gestes | Retrouver les rôles après variation de quantité et de taille. Différencier contact et mouvement solidaire | Le contrôle de capacité voit la perte de recours après une poussée. La conservation des suites évite une rupture du budget. Transfert hors source à éprouver | Tester le maintien d’une méthode quand disparaît le signe qui rendait son usage évident |',
    '| [SS10](SS10.md) · [U920](../U920-resultats.md) | K instruit 5/8, 340 gestes | Confronter deux attributions par leur destinataire, conserver les effets irréversibles des issues concurrentes | Deux crédits de développement supplémentaires à la combinaison. Le rôle corrigé seul expose au danger. Aucune réussite nouvelle hors source | Recalcul après chaque retour. Repli financé et rétention durable à éprouver séparément |',
    '| [SS10](SS10.md) · [U922](../U922-resultats.md) | K expérimental 6/8 en 363 gestes | Réinterpréter une dépendance et préserver les appuis nécessaires à la fin du projet | Un crédit de plus. Deux pertes de deux niveaux sur SS05 et SS18. Conserver le repère U920 | Aucune mémorisation native. Vérifier le coût utile de la réservation et la conservation des autres critères |',
    '| [SS05](SS05.md), [SS18](SS18.md), [SS10](SS10.md) · [U924](../U924-resultats.md) | K expérimental 35/40 et 249/270 en 6 319 gestes | Différer une mesure quand une dépense laisse encore assez de moyens et maintenir la valeur du calcul antérieur | Récupération des deux parcours perdus en U922. Seul SS10 dépasse U920 de 1 crédit. Aucun nouveau jeu entier | Aucune mémoire entre parties. Vérifier les préférences en concurrence réelle et la marge en cas de consommation multiple |',
    '| [A3 · U925](../U925-resultats.md) | C isolé, 92/160 avec présélection et 73 au retrait de son influence | Prévoir avant projection le partenaire, les obligations conservées et le délai | 19 gains, zéro perte. Quatre autres cas requièrent une troisième opération. Coût du classement à amortir | Contrôle prospectif de capacités réellement connues séparément encore nécessaire. Aucune écriture native |',
    '| [SS18](SS18.md) · [U900](../U900-resultats.md) · [U901](../U901-resultats.md) · [U902](../U902-resultats.md) · [U903](../U903-resultats.md) · [U904](../U904-resultats.md)  · [U905](../U905-resultats.md) · [U906](../U906-resultats.md) · [U907](../U907-resultats.md) · [U908](../U908-resultats.md) · [U909](../U909-resultats.md) · [U910](../U910-resultats.md) · [U911](../U911-resultats.md) · [U912](../U912-resultats.md) · [U913](../U913-resultats.md) · [U914](../U914-resultats.md) | K instruit 8/8 en 410 gestes | Répartir les conditions à maintenir et vérifier la sortie des participants | Au huitième départ, la recherche trouve 80 gestes et conserve les moyens de les vérifier | Différer les affectations de travail inutiles est causal dans le calcul indexé. Acquisition durable à éprouver |',
    '| [SS09](SS09.md) · [U912](../U912-resultats.md) · [U913](../U913-resultats.md) | K instruit 5/8 en 229 gestes | Réactiver un effet déjà mesuré quand le contact sûr semble insuffisant | Le premier changement au geste 60 suit la mesure 14. Quatre niveaux supplémentaires, sans nouveau jeu complet | Distinguer la reprise avec préfixe [U786](../U786-resultats.md#ss09) et la présente reconstruction depuis le début, six actions non décisives au sixième niveau |',
    '| [LS19](LS19.md) · [U898](../U898-resultats.md) | K instruit 8/8, 354 gestes | Prévoir une succession qui change les valeurs et l’effectif, relier des réserves partielles et vérifier leur effet | 29 prévisions reprises dont cinq par changement de repère. Les profils hérités seuls laissent 3/8. Abandonner toute permutation au premier écart fait perdre six niveaux à [LS20](LS20.md) | Distinguer la stabilité d’une loi de celle de sa représentation. [Réemploi en C](../U899-resultats.md) après redémarrage, critère fourni |',
    '| [MEMO](MEMO.md) · [U896](../U896-resultats.md) | K instruit 6/6, 60 gestes | Reconstituer une figure entière, retrouver un antécédent y compris dans la partie non choisie, vérifier un compteur distinct | La couleur, la pose et la taille peuvent varier ensemble. Se limiter au choix ou réunir toute l’histoire laisse deux crédits. La portée du souvenir est fournie | [U897](../U897-resultats.md) en C, 192 réponses en reprise contre 128 avec les seuls choix. L’inversion silencieuse de la loi peut produire 80 erreurs |',
    '| [REWI](REWI.md) · [U895](../U895-resultats.md) | K instruit 6/6, 29 gestes | Chercher la même conjonction de marques dans des vues stables, mémoriser les vues contrôlées et confirmer chaque réception | Réemploi explicite de la mesure de DICO. Retirer la conjonction ou la mémoire laisse 0 crédit. Le pas relatif remplace une désignation directe en 31 gestes | Vérification d’une couverture de lectures intellectuelles à éprouver séparément |',
    '| [FITE](FITE.md) · [U893](../U893-resultats.md) | K instruit 6/6, 48 gestes | Préserver la mobilité jusqu’à échéance, corriger localement après une restitution complète | 1 niveau avec chaque projection séparée, 6 avec les deux. L’ordre des directions change le coût. Le raccordement direct équipé suffit | Maintenir la possibilité de réviser une conclusion sous contraintes reste à éprouver |',
    '| [DICO](DICO.md) · [U891](../U891-resultats.md) | K instruit 2/6, 21 gestes | Distinguer une absence de témoin, une trace périphérique et un changement de champ. La cible reste inconnue | Un autre ordre des cibles perd deux niveaux. Une désignation directe en retrouve deux ou trois. Aucun gain hors source sur les trois comparaisons | [U892](../U892-resultats.md) en C, 36 réponses gagnées par préparation de la mesure, 96 erreurs après inversion cachée |',
    '| [THER](THER.md) · [U870](../U870-resultats.md) | 6/6 avec K instruit | Une décision peut consommer plusieurs quantités à la fois. Vérifier la portée par le premier effet disponible | Contributions multiples dans le répartiteur de MIND, séparation de quatre étendues par une mesure, reprise malgré inversion | Reconstruction à chaque ouverture. Retraits des deux axes et de la comparaison des lois. Pas de rétention acquise |',
    '| [SEQN](SEQN.md) · [U874](../U874-resultats.md) | 6/6 avec K instruit | Déduire les commandes, simuler les interruptions et préserver les exigences satisfaites | Comparer le même trajet sous des lois rivales. Une loi insatisfaite produit un autre trajet. En départ défavorable, 2 à 6 crédits | Liaisons apprises dans la partie et révocables. Épreuve sur la coordination des méthodes de raisonnement ouverte |',
    '| [RLAI](RLAI.md) · [U876](../U876-resultats.md) | 6/6 avec K instruit | Former les interventions, distinguer leur portée et garder une suite pour chaque observation possible | Couverture conditionnelle. 108 cas sur 4 096 ont besoin du branchement. Retour natif de 1 à 6 niveaux | Protéger une preuve lors d’un second calcul reste à tester. Aucun savoir acquis durable établi |',
    '| [STCK](STCK.md) · [U882](../U882-resultats.md) | 6/6 en 41 gestes en K instruit | Reconstruire un réseau, lier les signes et chercher une suite robuste aux réponses | Les rôles appris au début servent au second et au quatrième niveaux. Réemploi de la succession et du changement de repère. U884 reprend les deux opérations de contact sur DAME | Filtrer un rôle par les explications rivales au crédit. Application de ce filtrage à ses propres raisonnements à éprouver |', '',
    '| [DAME](DAME.md) · [U884](../U884-resultats.md) | K instruit 6/6 en 59 gestes | Relier registre, population et passage en séparant site demandé et arrivée | Deux effets de STCK utilisés après réaffectation des rôles. Généralisation guidée, pas de transfert indépendant du nouveau registre | Découvrir quelle prémisse vérifier avant une énumération. Ordre fourni dans U884c, acquisition autonome à éprouver |', '',
    '| [CONN](CONN.md) · [U886](../U886-resultats.md) | K instruit 6/6 en 43 gestes | Reconstruire les suites à prolonger, les appuis et les compléments concurrents | Réciprocité de STCK employée pour les prévisions. Après le premier crédit, reprise de la convention malgré le changement de taille. Aucun transfert natif indépendant | La présentation d’une suite à l’arbitre est décisive. Sa découverte autonome comme méthode de raisonnement reste ouverte |', '',
    '| [SC25](SC25.md) · [U888](../U888-resultats.md) | K instruit 6/6 en 127 gestes | Reconstituer les supports et apprendre trois conséquences avant de les composer | Le lien de changement d’échelle est fourni. Quinze réemplois observés. Le rappel évite douze gestes. Aucune nouvelle réussite hors source | La révision répare une erreur de prévision de taille ou de destination. Construction de moyens de raisonnement par cette même règle à éprouver |', '',
    '| [AS66](AS66.md) · [U890](../U890-resultats.md) | K instruit 9/9 en 66 gestes | Réunir des mobiles à des emplacements compatibles en projetant plusieurs rythmes | Deux principes communs avec DAME. Recherche du partenaire par profil éprouvée dans K, reprise du passage de bord, 57 retours visuels contrôlés | La révision rétablit une capacité de projection après constat, le réemploi sur ses propres raisonnements reste à éprouver |', '',
    '### Autres résultats par version', '',
    '| Jeu | Version | Niveaux gagnés | Auteur | Gestes | Même suite | Mécanisme | Vers le parent | Vers le descendant | Test restant |',
    '|---|---|---:|---|---:|---|---|---|---|---|'];
  for(const t of records){
    const link=t.page?'['+t.code+']('+t.page+')':t.code;
    const run='['+t.mode+' '+t.tag.split('-')[0]+'](../evidence/'+t.tag+'.json.gz)';
    lines.push('| '+[link,run,t.levels,t.agency,t.cost,t.trajectory??'—',t.method,t.up,t.down,t.next].join(' | ')+' |');
  }
  return lines.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const list=rows(),s=render(list);
  if(process.argv[2]==='--write')writeFileSync(target,s);
  assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'),s);
  for(const [mode]of versions)console.log(mode,list.filter(t=>t.mode===mode).length);
}
