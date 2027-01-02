// Human interpretation, never available to a reader. Each row has one
// stable evidence ID. The source of an idea and the set of co-design
// cases are independent of the outcome. Preserve the direction even
// where the development itself was joint.
import assert from 'node:assert/strict';
import {openCode} from '../discovery-roster.mjs';

const reviews=[
  ['L01','discrimination-par-attribut','U862b','U864b','descriptive-classes',
    'CATL','HOLE','1, premier choix','V1','usage causal de la liaison',
    'Les exemplaires internes et le groupe à reconnaître ne sont pas des suites de marques. Conserver les différences qui séparent les réponses connues.',
    'Exemples et réponse → attributs du contenant et de son contenu → distinction et association de la classe à un réglage → recherche du contrôle puis application.',
    'Les longueurs, couleurs et orientations peuvent changer. Une dimension identique sans contenu distinctif ne permet pas de conclure.',
    'Les deux déclarations héritées sont requises. Sans distinction ou sans association, l’essai s’arrête à zéro. Le geste initial passe de la direction 1 au clic (22,59). Cinq crédits dépendent du premier.',
    'Le retrait de déclaration touche l’accès. Il ne mesure pas l’avantage propre du calcul de classification lorsque tout le traitement perceptif reste disponible.',
    'Conserver les objets et payer la classification puis écarter seulement la prédiction commune. Retester les deux applications.',
    'unclassified nomark dimensions parts setting'],
  ['L02','préparation-de-contraste','U864b','U868b','prepared-contrast',
    'HOLE','MIND','6, occasions 75 et 81','V1','effet local et redondance',
    'Un seul retour ne permet pas de départager les affectations. Préserver la possibilité de la deuxième mesure.',
    'Affectations et lectures de position → partition attendue → test et suite conditionnelle → engagement sur la seconde commande.',
    'L’identité d’une marque peut varier. La suite doit rester réalisable, concerner le même besoin et respecter la réserve d’enquête.',
    '10 affectations sur 52 deviennent distinctes après le premier test prévu, puis 48 avec la paire. Au geste 81 le retrait remplace le clic (16,54) par un arrêt et perd le sixième crédit.',
    'Réunir deux sondes sous la même question réussit aussi. Le classement des couples ne reçoit pas le crédit à lui seul.',
    'Comparer les ordres à regroupement constant avec une deuxième lecture devenue inutile ou impossible.',
    'withdrawn unplanned independent pooled simple'],
  ['L03','affectation-bornée','U868b','U870b','finite-allocations',
    'MIND','THER','1, avant le premier clic','V1','réemploi constaté',
    'Chaque choix alimente plusieurs contraintes simultanément. Un reliquat sans contribution réalisable doit invalider la répartition.',
    'Domaines locaux → vecteurs de contributions → bornes des quantités restantes → choix de préfixes et exécution.',
    'Les éléments comptés changent. Une même valeur peut compter plusieurs fois dans une composante. Une suite ordonnée impose également des préconditions.',
    'Le même répartiteur équipe les deux applications. Retirer un axe de demande laisse deux ou zéro niveau dans THER. La source conserve ses 92 gestes.',
    'Ces retraits changent des contraintes. La seule extension des coefficients reste à isoler. L’héritage du calcul depuis MIND et son adaptation pour THER sont explicites.',
    'Conserver les domaines et les deux axes. Comparer contributions entières et unitaires avec retenue quand elles coïncident.',
    'firstaxis secondaxis extent projection'],
  ['L04','action-qui-renseigne','U864b','U870b','prepared-contrast',
    'HOLE','THER','1, prémisses du premier clic','V1','décision informative et économie',
    'Parmi les commandes utiles, l’une peut prédire un effet différent sous plusieurs lois d’étendue.',
    'Portées rivales → projections distinctes d’un même clic → comparaison avant exécution → filtrage après retour.',
    'L’effet futur dépend d’un même choix. Des divergences illisibles ou comparées sur des sites différents ne renseignent pas.',
    'Dans la condition ordered, on paie le même calcul et on retire la préférence pour l’information. Au premier geste (35,35) remplace (21,49). La lecture tranche entre quatre lois et en garde une contre deux. Les deux variantes résolvent six niveaux en 25 gestes. Économie de 3 sondes, 3 enquêtes et 9 260 transitions.',
    'Le bénéfice concerne l’ordre informatif à règles identiques, dans une adaptation explicite. La préparation d’un second test comme dans MIND n’est pas nécessaire pour ce calcul à une étape. Aucun gain de résolution ni de temps CPU isolé.',
    'Comparer à une préférence indifférente à l’enquête lorsqu’une commande est irréversible. Vérifier si la discrimination préserve une réponse possible.',
    'ordered fixed opposite local direct'],
  ['L05','appui-de-groupe','U839b','U843a',null,
    'LS19','LS20','1, geste 5','V1','effet local dans une famille conjointe',
    'Le support du mobile inclut plusieurs parties. Vérifier l’ensemble après déplacement et avant la prochaine commande.',
    'Voisinage et déplacement commun → parties concordantes → transport du groupe → choix sur son empreinte.',
    'Le pas passe de 8 à 5. Ni le maintien de la bordure ni une tête stable ne suffisent. Une partie laissée en arrière invalide le transport.',
    'Le retrait du groupe coûte le premier crédit sur les deux sources. Le retrait séparé de la tolérance au contour dans U846 ne change aucun geste de LS20.',
    'Conception conjointe. Le sens de lecture de la matrice ne fixe aucune antériorité. Pas de bénéficiaire hors des deux sources pour cette preuve.',
    'Rechercher un appui conditionnel sur une autre représentation et un groupe dont une partie reste sur place.',
    ''],
  ['L06','refus-de-portée-locale','U843a','U846b',null,
    'LS20','LS19','2, geste 9','V1','influence sans gain établi',
    'Un geste refusé redevient-il utile au vu de la transformation du voisinage ?',
    'Transition refusée → empreinte des prémisses locales → confrontation à la nouvelle demande → suspension ou reprise.',
    'Changer une zone lointaine ne garantit pas un nouvel effet. Un opérateur spontané peut rendre un refus caduc sans modifier ces indices.',
    'Après huit commandes communes, 37 gestes au lieu de 9. Les deux parcours restent à un crédit. Sur LS20, le réessai au moindre changement coûte le premier crédit.',
    'L’influence sur LS19 est établie. Ni économie ni nouvelle victoire sur cette cible. La pertinence de la règle reste à trancher localement.',
    'Comparer reprise et retenue avec deux historiques d’apparence identique dont un seul a réellement renouvelé le moyen.',
    ''],
  ['L07','transport-à-effectif-constant','U854b','U868b',null,
    'LS20','LS19','2, retour 20 et décision 21','V1','refus justifié',
    'Le même ensemble de six positions peut-il avoir changé de disposition sans changer de cardinalité ?',
    'Observations successives → support mesuré → contrôle de cardinalité → invalidation de la permutation complète.',
    'Une permutation ne supprime aucun élément. Le support visible peut être réduit par recouvrement, occultation ou suppression. Sa taille n’établit pas la cause.',
    'Six positions deviennent cinq pour une cible à six. Aucune permutation directe ne survit. La conservation du groupe suivie en parallèle reste mesurable.',
    'La validité du refus ne chiffre aucun dommage évité. Rien ne prouve ici la disparition matérielle ni la possibilité d’une restauration.',
    'Prévoir la réapparition ou la persistance du manque sous une intervention licite. Garder la permutation impossible comme contrôle négatif.',
    ''],
  ['L08','enquête-sur-les-méthodes','U865b','U866b',null,
    'CATL+HOLE','interne:verification','C, mesures 1 à 4 puis demandes suivantes','V1','bénéfice et pertes selon le palier',
    'Les résultats des comparaisons courantes divergent. Une lecture seule ne suffit pas dans certains épisodes.',
    'Descripteurs des exemples → conséquences simulées → mesure sur la méthode → exclusion des raisonnements contredits → justification des réponses suivantes.',
    'Ne changer que la variable de la comparaison, conserver les autres rôles et le délai. Une paire sans seconde lecture peut être coûteuse.',
    '204 épisodes qualifiés sur 560 au quatrième palier contre 118 en sélection immédiate. Au premier, 7 contre 15. Un classement par diversité des retours atteint 232 au dernier.',
    'Le calcul direct équipé de la même préparation reproduit aussi les choix. Aucune nécessité du classifieur particulier ni supériorité générale de cette préférence.',
    'Déterminer quand la deuxième mesure est accessible et si une seule information suffit sur la tâche ultérieure.',
    ''],
  ['L09','révision-preuve-par-preuve','U873b','U875b',null,
    'LS19+LS20','interne:revision','C, dossier et identification de la loi suivante','V1','protection conditionnelle et nuisance',
    'Une preuve subsiste-t-elle quand les marques fusionnent ou se séparent et que certaines prémisses deviennent indisponibles ?',
    'Témoins et refus → correspondance locale → validation des dépendances → reprise des seuls dossiers contestables → acquisition suivante avec solde partagé.',
    'La présentation varie. Les rôles doivent rester identifiables. Une fonction secrètement échangée peut rendre une justification périmée.',
    'Sur 576 épisodes fidèles, 159 réussites conjointes contre 150, soit 55 gains et 46 pertes. Sur les 48 jumeaux, 34 preuves invalides et 22 réponses fausses.',
    'Le modèle de révision est programmé. Le rappel après redémarrage d’un invariant appris dans le protocole antérieur ne signifie pas que la règle de révision est elle-même apprise.',
    'Conserver les portées encore justifiées et choisir une mesure qui départage les rôles permutés. Publier aussi les abstentions inutiles.',
    ''],
  ['L10','vérification-sous-condition','U863a','U863b',null,
    'CATL','interne:controle','C, 448 occasions après formation exposée sur 64','V1','remplacement et surcoût',
    'Le changement de représentation préserve-t-il la propriété demandée et vaut-il la peine de le contrôler ?',
    'Classes de situations → estimation de l’intérêt d’une vérification → tentative → validation de la preuve par calcul indépendant du classement.',
    'L’issue du classifieur autorise un calcul. Seule la vérification elle-même atteste la propriété.',
    '211 réponses compactes supplémentaires en l’absence de la voie littérale. Lorsque cette voie existe, 448 réponses avec ou sans tri. Le tri économise 187 contrôles contre tout vérifier avec classement.',
    '18 606 transitions en plus face au contrôle systématique sans classement, avant formation. Pas d’avantage économique global établi.',
    'Comparer la vérification avec un service déjà disponible à faible coût avant d’apprendre une préférence.',
    '']
];
const pointers={L05:'safety.group.LS20',L06:'safety.refusals.LS19',L07:'safety.cardinality',
  L08:'other.comparison',L09:'other.revision',L10:'other.checking'};

export function ledger(seed,proofs){
  const items=[];
  for(const [id,principle,from,tag,program,origin,target,instant,level,
    verdict,need,path,limit,change,boundary,next,arms]of reviews){
    const proposed=seed.liens.find(t=>t.id===id);
    assert.equal(proposed.sources.join('+'),origin);
    assert.equal(proposed.beneficiaire,target);
    const internal=target.startsWith('interne:');
    const joint=['L05','L06','L07'].includes(id);
    const sources=joint?['LS19','LS20']:origin.split('+');
    if(!internal)openCode(target);
    sources.forEach(openCode);
    const batch=proofs.batches.find(t=>t.tag===tag);
    const witnesses=arms?arms.split(' ').map(name=>{
      const i=batch.pairs.findIndex(t=>t.arm===name&&t.code===target);
      assert(i>=0);return {tag,index:i,arm:name};
    }):[];
    const hash=program?batch.files[program]:null;
    if(program)assert(hash);
    const revision=internal||joint?null:proofs.evolution.find(t=>t.code===target&&t.tag===tag);
    assert(internal||joint||revision);
    const withBenefit=['L01','L02','L04'].includes(id);
    const attribution=internal?'C':joint?'joint':'development';
    items.push({id,stable:principle,from,tag,program,hash,origin,sources,target,
      category:internal?'N3':'N2',level,attribution,review:'documented',
      designedWith:internal?sources:[...new Set([...sources,target])],
      author:'Codex, adaptation explicite',access:'enseignement du lien',
      freeAccess:'non éprouvé',nativeBenefitOutsideSource:withBenefit,instant,
      verdict,need,path,limit,change,boundary,next,report:proposed.preuve,
      witnesses,pointer:pointers[id]??null,repetition:revision??null});
  }
  assert.deepEqual(items.map(t=>t.id),seed.liens.map(t=>t.id));
  assert.equal(new Set(items.map(t=>t.stable)).size,items.length);
  return items;
}

// Each line below is an examiner's question. It is kept separate
// from what the student observed, even if the suggestion is specific.
const routes={
  AS66:['influence conditionnelle','Convertir un effet relatif à un champ en déplacement prévu sur un autre porteur.',
    'Comparer deux positions à condition constante. Refuser le transfert si la réponse varie avec le porteur.'],
  CONN:['occupation et connexion','Distinguer support occupé, terminaison et continuité du trajet.',
    'Projeter deux occupations de même taille, dont une coupe une connexion. Conserver la topologie si les images restent indiscernables.'],
  DAME:['contact dans un réseau de positions','Rechercher des alignements locaux avant d’inférer un contact intermédiaire.',
    'Rendre chaque centre mesurable sans proposer de geste. Tester une diagonale interrompue et une diagonale complète.'],
  DICO:['observabilité du contraste','Une classe de révisions peut exiger plus que la différence stable visible.',
    'U869 distingue neuf classes de changements par coordonnées sur 29 questions. Quatre classes mélangent les réponses, avec au moins six erreurs pour un lecteur limité à ces différences. Tester une histoire publique plus longue avant toute attribution de lacune.'],
  FITE:['durée et ressource','Comparer un effet ponctuel à une condition cumulative de survie.',
    'À coût égal, opposer compteur modifié par le geste et évolution spontanée. Suspendre si la cadence est illisible.'],
  LS19:['conservation sous changement de représentation','Une permutation reste impossible à six contre cinq. Vérifier la taille du support plutôt que le seul contour.',
    'Au retour 20, tester perte réelle, fusion et occultation. Une réapparition sans nouvelle création doit réfuter une suppression irréversible. Ne jamais valider une permutation des seuls supports mesurés.'],
  MEMO:['mémoire d’une présentation','Déterminer si le trajet antérieur suffit pour rappeler la place d’une occurrence.',
    'Comparer des suites à même contenu et ordre différent avec répétition d’un signe. Conserver les occurrences séparées.'],
  REWI:['date accessible du retour','Les six premières interventions de U869 rendent le même écran stable et le même menu. Une information temporaire peut manquer.',
    'Tester séparément en C une présentation visible puis masquée, et un canal qui la supprime. Les six parcours de H ne fournissent aucun droit de lecture supplémentaire à K.'],
  SC25:['correspondance de diagramme','Une projection d’un signe sur la scène pourrait exiger un repère local.',
    'Garder les rôles visibles et inverser deux correspondances de même apparence. Une conséquence identique ne tranche rien.'],
  SKBN:['précondition et accès','Le transport d’un élément peut rendre inaccessible la position d’où poursuivre.',
    'Chercher une condition de départ non satisfaite et un moyen auxiliaire. Contrôler le cas où le détour détruirait l’unique accès.'],
  SS06:['occupation et libération','Les questions de conséquence sont présentes avant l’arrêt. Le coût des combinaisons peut précéder la vérification.',
    'Contrôler la durée de l’obligation à réserver, avec abandon si une autre voie existe déjà.'],
  SS08:['attribution de lois aux participants','Plusieurs capacités peuvent appartenir à des participants différents. La recherche épuise ses appels.',
    'Comparer une loi commune à une attribution hétérogène sur une même demande puis contrôler le coût des redémarrages.'],
  SS09:['preuve de nécessité d’un passage','Deux questions existent avant la première commande du niveau. Vérifier si une condition intermédiaire mérite une enquête.',
    'Comparer une recherche directe, une décomposition justifiée et une partition inutile. Protéger le même solde et mesurer la première coupure avant toute commande.'],
  SS10:['mobilité et identification des rôles','Un effet sans récepteur et plusieurs identités de commande sont en question.',
    'Chercher une mesure départageant les rôles sans recommencer la même recherche. Refuser si une simple coïncidence visuelle suffit à expliquer le changement.'],
  SS18:['maintien de conditions concurrentes','Une condition activée peut fermer un autre accès. Vérifier quelle fonction doit survivre et pour quelle durée.',
    'Tester une liaison où la fermeture est nécessaire et la même projection si elle est nuisible. Réserver le retour avant la limite de transitions.'],
  STCK:['repère de réseau et réponses ordonnées','Distinguer le support de positions de l’ordre des effets possibles. Une forme de signe ne suffit pas à définir le réseau.',
    'Récupérer les deux axes avec des sites partiels. Contrôler une fausse périodicité et un réseau dont les commandes ont des effets différents.']
};
export function inverse(baseline){
  assert.deepEqual(Object.keys(routes).sort(),baseline.open.map(r=>r.code).sort());
  return baseline.open.map(q=>{
    const {code,opening:o,end:e,methods}=q;
    const [service,need,challenge]=routes[code];
    const denied=q.outcomes.denied;
    const why=q.outcomes.asked?'liaison construite puis écartée':
      q.closing==='capacity'?'calcul interrompu':'aucune consultation du cours';
    const resource=q.closing!=='capacity'?null:!e.left.edges?'transitions':
      !e.left.walks?'recherches':'non localisée';
    const diagnosis=code==='LS19'?'refus approprié sur la cardinalité':
      code==='DICO'||code==='REWI'?'limite du canal à tester':'candidat non éprouvé';
    return {id:'I-'+code+'-'+q.level,code,level:q.level,gestures:q.gestures,
      observed:{at:o.at,questions:o.requests.map(t=>t.question),choices:o.candidates,
        first:o.command,end:e.at,left:e.left,final:e.lack,
        registered:q.outcomes.asked,connected:q.outcomes.connected,
        issued:q.outcomes.selected,methods:methods.map(t=>t.id),denied,
        forms:q.forms.map(t=>t.id)},
      inference:{why,resource,diagnosis,service,need,challenge,origin:'examiner',freeTest:null}};
  });
}
