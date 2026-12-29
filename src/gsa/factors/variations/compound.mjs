// Generic two-stage experiments. Send only the named intermediate state.
// Rendering, exercise numbers and expected effects are external to this module.
import {same,range,sum,unique,manhattan,rotate,route,mod,run,closure,neighbors,turns} from './core.mjs';
const yes=Number;
const euclid=(x,y)=>Math.abs(x-y);
const count=(xs,test)=>xs.filter(test).length;
const renew=(start,duration,at)=>at>=start&&at<start+duration;
const remaining=(stock,cost)=>Math.max(0,stock-cost);
const all=(targets,have)=>targets.every(i=>have.includes(i));
const hits=(targets,have)=>count(targets,i=>have.includes(i));
const plan=run;
const steps=(length)=>range(length).map(i=>[i,i+1]);
const shortest=(links,x,z)=>route(links,x,z)?.cost;
const feasible=(offers,used=new Set())=>!offers.length||
  offers[0].some(x=>!used.has(x)&&feasible(offers.slice(1),new Set([...used,x])));
const causal=(a,b,via,quantity,send,receive)=>({a,b,via,quantity,send,receive});
const pair=(a,b)=>[a,b];

export function trial(process,cell,n=3,{clamp,unread=false}={}){
  if(!Number.isSafeInteger(n)||n<2||n>8||!Number.isSafeInteger(cell)||cell<0||cell>3)
    throw Error('Invalid intervention');
  const a=cell%2,b=cell>>1;
  if(unread)return;
  const message=clamp!==undefined?clamp:process.send(a,b,n);
  if(message==null)return;
  const actual=process.receive(message,b,n);
  if(!Number.isSafeInteger(actual))throw Error('Invalid readout');
  return {message,actual};
}

export const frameCases={
  // The payload stays in the sender's coordinates. It must reach a moving address.
  movingAddress:causal(pair('visée à l’émission','visée corrigée à la réception'),pair('orientation stable','quart de tour en vol'),
    'point visé','écart à la réception',
    (a,b,n)=>rotate([n,1],a*b),(point,b,n)=>manhattan(point,rotate([n,1],b))),
  quantizedArrival:causal(pair('avant le pas','après un pas de deux dixièmes'),pair('profil centré','profil translaté de moitié'),
    'abscisse en dixièmes','distance en cellules',
    (a,b,n)=>10*n-6+2*a+5*b,(x,b,n)=>Math.abs(n-Math.round(x/10))),
  mirrorCandidates:causal(pair('image directe','image réfléchie'),pair('axe seul','marque latérale disponible'),
    'positions observées','orientations compatibles (1 directe, 2 réfléchie, 3 les deux)',
    (a,b,n)=>b?[0,(1-2*a)*n]:[0],(xs,b,n)=>sum([1,-1].map((s,k)=>(k+1)*yes(xs.every((x,i)=>x===s*i*n))))),
  localOrigin:causal(pair('premier destinataire','deuxième destinataire'),pair('origine commune','origines distinctes'),
    'origine du récepteur','abscisse locale',
    (a,b,n)=>b*a*n,(x,b,n)=>3*n-x),
  maintenanceCut:causal(pair('poursuivre la tâche','arrêter avant le prélèvement'),pair('prélèvement avant usage','prélèvement après usage'),
    'dates de débit','usages finançables à la date prévue',
    (a,b,n)=>a?[]:[n-1+2*b],(dates,b,n)=>Math.floor((n-count(dates,t=>t<=n))/n)),
  delayedStop:causal(pair('premier usage','dernière correction'),pair('usure ordinaire','pause de deux temps'),
    'temps depuis le premier usage','durée d’activité restante',
    (a,b,n)=>a*(n-1+2*b),(age,b,n)=>remaining(n,age)),
  finalAssignment:causal(pair('trajets ordinaires','permutation de rôles'),pair('aucun départ','départ tardif du dernier affecté'),
    'postes après attribution','postes occupés au contrôle',
    (a,b,n)=>a?turns(range(n),1):range(n),
    (placed,b,n)=>hits(range(n),placed.slice(0,n-b))),
  neutralLoop:causal(pair('voie directe','détour'),pair('départ immédiat','cycle neutre préalable'),
    'longueur du chemin','achèvement avant échéance incluse',
    (a,b,n)=>shortest(steps(n+a),0,n+a),(cost,b,n)=>yes(cost+b<=n+1)),
  worldDirection:causal(pair('commande dans la première vue','commande dans la seconde vue'),pair('seconde vue tournée','seconde vue inversée en plus'),
    'déplacement extérieur','distance au vecteur du premier geste',
    (a,b,n)=>a?rotate([0,-n],1+2*b):[n,0],(v,b,n)=>manhattan(v,[n,0])),
  displacedMask:causal(pair('première commande','commande équivalente'),pair('masque sur la cible','masque décalé'),
    'positions après le geste','position finale identifiée (−1 si masquée)',
    (a,b,n)=>a?[n-1,n]:[0,n],(path,b,n)=>path.at(-1)===n+b?-1:path.at(-1)),
  proximityCost:causal(pair('tentative hors de portée','tentative à la limite'),pair('coût du contact','coût de toute tentative'),
    'distance au voisin','réserve après la tentative immobile',
    (a,b,n)=>n+1-a,(d,b,n)=>n-yes(b||d<=n)),
  approachSide:causal(pair('retour par la face initiale','retour par la face opposée'),pair('délai seul','une face autorisée'),
    'dernière position avant usage','accès à l’issue du retour',
    (a,b,n)=>n+(1-2*a),(x,b,n)=>yes(!b||x<n)),
  restClock:causal(pair('glissement bref','glissement allongé'),pair('depuis la commande','depuis l’immobilisation'),
    'instant de fin du mouvement','temps manquant au réarmement lors du nouvel ordre',
    (a,b,n)=>1+n*a,(end,b,n)=>remaining(n,n+1-b*end)),
  reciprocalCharge:causal(pair('retour coupé','retour autorisé'),pair('stock initial vide','une charge déjà disponible'),
    'quantité rapportée','usages suivants disponibles',
    (a,b,n)=>{const edges=steps(n);if(a)edges.push([n,0]);return route(edges,n,0)?2:0},
    (amount,b)=>amount+b),
  rightsAtHandoff:causal(pair('conserver la charge','confier la charge au second'),pair('droit attaché au premier porteur','droit attaché à la charge'),
    'porteur après remise','numéro du porteur autorisé',
    (a,b,n)=>[1,n][a],(owner,b)=>b?owner:1)
};

export const accessCases={
  mandatoryStations:causal(pair('raccourci fermé','liaison directe ajoutée'),pair('relais accessible','entrée du relais coupée'),
    'réseau accessible','temps par le relais (−1 si impossible)',
    (a,b,n)=>steps(n).filter(([u])=>!b||u!==0).concat(a?[[0,n]]:[]),
    (links,b,n)=>{const first=shortest(links,0,1),end=shortest(links,1,n);return first==null||end==null?-1:first+end}),
  returnTicket:causal(pair('avant la première traversée','après consommation'),pair('retour renouvelable','retour à usage unique'),
    'voies de retour','durée du détour avec retour',
    (a,b,n)=>steps(n).map(([u,v])=>[v,u]).concat(a&&b?[]:[[n,0]]),(links,b,n)=>n+shortest(links,n,0)),
  exceptionExit:causal(pair('reprise du côté de l’entrée','reprise du côté opposé'),pair('passage ordinaire','entrée par dérogation'),
    'position de reprise demandée','distance à parcourir avant la reprise autorisée',
    (a,b,n)=>a*n,(x,b,n)=>b?euclid(x,n):0),
  freeOrKnown:causal(pair('position communiquée','objet immobilisé à cette position'),pair('simple obstacle statique','trajectoire qui bloque le trajet direct'),
    'occupation à l’arrivée','coût de la voie disponible',
    (a,b,n)=>[a?0:n*b],(occupied,b,n)=>shortest(steps(n+1).concat(occupied.includes(n)?[]:[[0,n+1]]),0,n+1)),
  restoredLiability:causal(pair('aucune dette initiale','débit inscrit avant la reprise'),pair('reprise intégrale','reprise de la réserve seule'),
    'réserve et débits en attente','solde à la clôture',
    (a,b,n)=>[n,...a&&b?[1]:[]],([v,...debits])=>v-sum(debits)),
  lastGrant:causal(pair('confirmation immédiate','confirmation décalée d’un temps'),pair('contrôle précoce','contrôle à l’échéance'),
    'instants de crédit avant arrêt','crédits encore valides',
    (a,b,n)=>range(n+a),(times,b,n)=>count(times,t=>renew(t,n,2*n-2+b))),
  overlap:causal(pair('second geste anticipé','une impulsion neutre ajoutée'),pair('expiration automatique','maintien une impulsion de plus'),
    'instant de seconde activation','durée du recouvrement',
    (a,b,n)=>n-1+a,(time,b,n)=>remaining(n+b,time)),
  sustaining:causal(pair('entretien coupé','entretien périodique maintenu'),pair('appui rapide','appui retardé'),
    'instants de renouvellement','premier appui actif au second',
    (a,b,n)=>a?range(n+1):[0],(times,b,n)=>yes(times.some(t=>renew(t,n,n-1+b)))),
  shiftRadius:causal(pair('relève immédiate','relève retardée'),pair('réserve de mouvement limitée','durée de service limitée'),
    'temps de service restant','distance encore franchissable',
    (a,b,n)=>2*n-a*n,(time,b,n)=>Math.min(time,b?3*n:n)),
  informationAtPost:causal(pair('message avant relève','message après relève'),pair('autorisation personnelle','autorisation du poste'),
    'titulaire au moment du message','accès du successeur',
    (a,b,n)=>a?n:1,(holder,b,n)=>yes(b||holder===n)),
  inheritedPermission:causal(pair('même titulaire','permutation des titulaires'),pair('droit attaché au service','droit personnel'),
    'titulaire suivant','temps de validité pour ce titulaire',
    (a,b,n)=>a?n:1,(current,b,n)=>current===1||!b?n:0),
  deliveryWindow:causal(pair('livraison à la relève','livraison après la relève'),pair('aucune marge','ancien appui prolongé'),
    'instants couverts par l’apport','instants de la relève sans aucun appui',
    (a,b,n)=>range(n).map(i=>n+i+a),(cover,b,n)=>count(range(2*n),t=>t>=n+b&&!cover.includes(t))),
  continuingDebt:causal(pair('sécuriser avant de prélever','prélever puis sécuriser'),pair('pas de marge initiale','une unité de marge'),
    'ordre des mouvements de compte','premier déficit (0 si aucun)',
    (a,b,n)=>a?[-n,n]:[n,-n],(moves,b,n)=>{
      const states=plan(b*n,moves,(v,x)=>v+x).states.slice(1);
      return 1+states.findIndex(v=>v<0);
    }),
  doubleDuty:causal(pair('relève séparée','chevauchement'),pair('nouvel effet indépendant','ancien appui prioritaire'),
    'appuis aux trois instants','garde continue (1) et nouvel effet à la relève (2)',
    (a,b,n)=>[[1],a?[1,n]:[],[n]],(slots,b,n)=>yes(slots.every(v=>v.length))+
      2*yes(slots[1].includes(n)&&(!b||!slots[1].includes(1)))),
  delayedCoverage:causal(pair('avant expiration','après expiration'),pair('pas de relève','prise de relais à l’échéance'),
    'dernier affichage et instant réel','écart entre affichage mémorisé et appui après rafraîchissement',
    (a,b,n)=>[1,n-1+a],([visible,t],b,n)=>visible-yes(renew(0,n,t)||(b&&renew(n,n,t))))
};

export const countCases={
  sharedRegistration:causal(pair('région étudiée en premier','région étudiée en second'),pair('deux ensembles disjoints','une occurrence commune'),
    'contenus en ordre d’inscription','contributions nouvelles de la région étudiée',
    (a,b,n)=>{const own=range(n),other=own.map(x=>n+x-b);return a?[other,own]:[own,other]},
    (rows,b,n)=>{const prior=new Set();
      for(const region of rows){if(region.includes(0))return count(region,x=>!prior.has(x));for(const x of region)prior.add(x)}
    }),
  minorityRuns:causal(pair('bloc minoritaire continu','séparation en deux séries'),pair('comptage individuel','une voix par série'),
    'effectifs par série et rôle','part minoritaire en millièmes',
    (a,b,n)=>[[0,n],[1,n-a],[0,n],...a?[[1,a]]:[]],
    (runs,b)=>{const total=v=>sum(v.map(x=>b?1:x[1]));
      return Math.round(1000*total(runs.filter(([id])=>id))/total(runs))}),
  closeBlock:causal(pair('clôture dès la fin','clôture reportée'),pair('comptage immédiat','comptage à la clôture'),
    'dates des événements et de la fermeture','premier instant du quota',
    (a,b,n)=>[...range(n),n+a],(times,b)=>times.at(b?-1:-2)),
  oldDebt:causal(pair('omission du dernier élément','dernière réparation'),pair('aucun engagement','engagement antérieur'),
    'capacité de réparation disponible','reste à acquitter',
    (a,b,n)=>a*n,(stock,b,n)=>remaining(n*b,stock)),
  boundaryBilling:causal(pair('coupure entre deux lectures','même lecture à la jonction'),pair('facturation par épisode','facturation par témoin unique'),
    'identités par épisode','réserve avant la mesure suivante',
    (a,b,n)=>[range(n),[...a?[n-1]:[],n]],(episodes,b,n)=>n+2-(b?unique(episodes.flat()):episodes.flat()).length),
  diagnosticCharge:causal(pair('refus sans débit','refus facturé'),pair('compteur périphérique masqué','compteur lisible'),
    'solde résiduel sans déplacement central','unité de dette observée (−1 si masquée)',
    (a,b,n)=>n-a,(v,b,n)=>b?n-v:-1),
  duplicateSensors:causal(pair('témoignage dupliqué','second capteur indépendant'),pair('une contradiction indépendante','contradiction supplémentaire indépendante'),
    'avis et identités des témoins','solde des capteurs distincts favorables face aux contradictions',
    (a,b,n)=>[...range(n).map(()=>[0,1]),[a,1],[n,-1],...b?[[n+1,-1]]:[]],
    rows=>sum([...new Map(rows).values()])),
  jointLimit:causal(pair('même total par un seul apport','deux apports'),pair('réponse proportionnelle','déclenchement au seuil'),
    'apports mesurés séparément','écart de la réponse combinée à l’addition',
    (a,b,n)=>a?[n-1,1]:[n,0],(parts,b,n)=>{
      const read=v=>b?yes(v>=n):v;
      return read(sum(parts))-sum(parts.map(read));
    }),
  travelRipening:causal(pair('préparation avant le trajet','préparation à l’arrivée'),pair('maturation immédiate','maturation différée'),
    'instant de préparation','attente à l’arrivée',
    (a,b,n)=>a*n,(start,b,n)=>Math.max(0,start+b*n-n)),
  closingHandoff:causal(pair('sortie avant remise','remise avant sortie'),pair('accès maintenu','fermeture irréversible'),
    'ordre des opérations','régions non dégagées après remise',
    (a,b,n)=>a?[0,n]:[n,0],(order,b,n)=>{
      const last=plan({open:true,left:n},order,({open,left},op)=>op?{open,left:open?left-op:left}:{open:!b,left}).last;
      return last.left;
    }),
  armedEntry:causal(pair('présence sans interruption','sortie et nouvelle entrée'),pair('test de présence','détection du franchissement'),
    'présences après armement','activations après l’armement',
    (a,b,n)=>[1,1-a,...range(n).map(()=>1)],(states,b)=>b?count(states,(v,i)=>i>0&&v&&!states[i-1]):states.at(-1)),
  waitingPriority:causal(pair('premier en attente longue','second en attente longue'),pair('relais à portée des deux','prioritaire hors de portée'),
    'candidats en ordre de priorité','bénéficiaire effectif',
    (a,b,n)=>[[1,n-a],[2,n-1+a]].sort((x,y)=>y[1]-x[1]).map(t=>t[0]),
    (order,b,n)=>order.find((v,i)=>n+b*yes(i===0)<=n)),
  rosterOrder:causal(pair('indisponibilité avant le tour','indisponibilité après le tour'),pair('échange de tours libre','ordre des tours imposé'),
    'créneaux du remplaçant','créneaux du service non couverts',
    (a,b,n)=>range(n).filter(t=>t!==n-2+a),
    (slots,b,n)=>yes(!(b?slots.includes(n-2):slots.length>0))),
  offerRadius:causal(pair('relais au milieu','relais près du second'),pair('portée locale','portée étendue'),
    'position du relais','porteurs atteints (1 premier, 2 second, 3 les deux)',
    (a,b,n)=>n*(1+a),(x,b,n)=>sum([0,2*n].map((pos,i)=>(1+i)*yes(euclid(pos,x)<=n*(1+b)))))
};

export const conclusionCases={
  closingDebit:causal(pair('débit après la réponse','débit avant la réponse'),pair('solde égal au prix','marge supplémentaire'),
    'ordre des événements','montant disponible à la réponse',
    (a,b,n)=>a?[-n,0]:[0,-n],(ops,b,n)=>n+b+sum(ops.slice(0,ops.indexOf(0)))),
  restartWindow:causal(pair('juste avant la disparition','juste après la disparition'),pair('reprise possible','nouvelle préparation obligatoire'),
    'date de reprise','date de la dernière réponse',
    (a,b,n)=>n-1+2*a,(t,b,n)=>t+1+(t<n&&!b?0:n)),
  deferredDisplay:causal(pair('lecture immédiate','lecture stabilisée'),pair('débit terminal','crédit terminal'),
    'indice du dernier état affiché','stock indiqué sans nouvelle commande',
    a=>a,(i,b,n)=>[n,n+(2*b-1)][i]),
  endOfTurn:causal(pair('état produit avant la réaction','état produit après la réaction'),pair('réaction neutre','réaction destructive'),
    'ordre de la correction et de la réaction','corrections encore validées',
    (a,b,n)=>a?[0,n]:[n,0],(events,b,n)=>plan(0,events,(q,x)=>x||(!b?q:0)).last),
  repairAndReturn:causal(pair('remplacement local','remplacement par un producteur distant'),pair('droit conservé','droit consommable'),
    'passages nécessaires pour fournir la quantité demandée','possibilité de revenir après la correction',
    (a,b,n)=>{const at=a*n;return route([[0,n]],0,at)?.steps.length??0},
    (passages,b)=>yes(1-b*passages>0)),
  exitDirection:causal(pair('entrée par la première extrémité','entrée par la seconde'),pair('sortie fixe','sortie relative au sens'),
    'extrémité d’arrivée','distance au refuge supposé fixe',
    (a,b,n)=>n-a*n,(x,b,n)=>euclid(b?x:n,n)),
  returnCapacity:causal(pair('place dégagée','place occupée après relève'),pair('place unique','place de repli disponible'),
    'places occupées','nombre de places recevables pour le titulaire',
    (a,b,n)=>a?[n]:[],(occupied,b,n)=>count(range(1+b).map(x=>n+x),x=>!occupied.includes(x))),
  priorReservation:causal(pair('choix libre du premier groupe','réserver le moyen commun à la suite'),pair('second groupe flexible','seule ressource commune utilisable'),
    'affectations laissées libres','déficit du second quota',
    (a,b,n)=>{const queue=[0,...range(n).map(i=>i+1)];return (a?turns(queue,1):queue).slice(n)},
    (free,b)=>yes(!free.some(i=>!b||i===0))),
  joinDeadline:causal(pair('décisions simultanées','deuxième décision retardée'),pair('passage sans délai','dernier accès à heure imposée'),
    'arrivées à la jonction','distance économisée par la coordination',
    (a,b,n)=>[n,n+a],(arrivals,b,n)=>!b||Math.max(...arrivals)<=n?n:0),
  fallbackLoss:causal(pair('perte du principal bénéficiaire','perte du plus petit bénéficiaire'),pair('réserve minimale','réserve renforcée'),
    'quantités encore accessibles','manque de réserve de secours',
    (a,b,n)=>[n,1].filter((x,i)=>i!==a),(stock,b,n)=>remaining(1+(n-1)*b,sum(stock))),
  majorityThreshold:causal(pair('apport concentré','apport réparti'),pair('seuil par destinataire','seuil collectif'),
    'répartition de la même somme','destinataires satisfaits',
    (a,b,n)=>a?[n,n,n]:[n*3,0,0],(xs,b,n)=>count(xs,v=>b?sum(xs)>=3*n:v>=n)),
  reserveRecycling:causal(pair('dernière place occupée','emplacement réservé'),pair('recyclage incomplet','recyclage intégral'),
    'places restantes après affectation','corrections encore possibles',
    (a,b,n)=>range(n+a).slice(n),(free,b,n)=>Math.min(1,free.length+count(range(n),i=>i>=n-b))),
  originOfCredit:causal(pair('livraison dans l’ordre initial','provenances échangées'),pair('première destination','seconde destination'),
    'provenance et quantité des deux lots','volume utilisable à la destination',
    (a,b,n)=>turns([[0,n],[1,n]],a),([lot],b)=>lot[0]===b?lot[1]:0),
  priceOnArrival:causal(pair('dernière commande ordinaire','dernière commande taxée'),pair('réserve libre','réserve déjà engagée'),
    'prix pour la prochaine commande','marge après réservation',
    (a,b,n)=>n+a,(cost,b,n)=>n+1-b-cost)
};

export const resourcesCases={
  blockedFeedback:causal(pair('retour actif','retour neutralisé'),pair('réception partielle','réception saturée'),
    'niveau réinjecté','capacité de la commande après inhibition',
    (a,b,n)=>(1-a)*(n-1+b),(v,b,n)=>v>=n?0:n),
  reserveRelay:causal(pair('relais vide','relais déjà chargé'),pair('émission directe admise','émission directe refusée'),
    'charge de secours','quantité délivrée à la demande',
    (a,b,n)=>a*n,(reserve,b,n)=>Math.min(n,reserve+(1-b)*n)),
  relayLifetime:causal(pair('accès permanent','accès à usage unique'),pair('une demande','demandes répétées'),
    'durée de service disponible','demandes de la classe satisfaites',
    (a,b,n)=>a?1:n,(available,b,n)=>count(range(1+b*(n-1)),i=>i<available)),
  transformedHandoff:causal(pair('trajet direct','trajet par la station'),pair('station transparente','station qui pivote le contenu'),
    'itinéraire de coût constant','orientation livrée en quarts de tour',
    (a,b,n)=>route(a?[[0,1,1],[1,2,n-1]]:[[0,2,n]],0,2).steps,
    (path,b)=>mod(sum(path.map(id=>id===1?b:0)),4)),
  launchThenCoast:causal(pair('interruption avant le départ','interruption immédiatement après'),pair('appui nécessaire au départ','appui nécessaire à chaque pas'),
    'instants d’appui','distance parcourue',
    (a,b,n)=>a?[0]:[],(times,b,n)=>sum(range(n).map(i=>yes(times.includes(b?i:0))))),
  sampleGap:causal(pair('lecture en phase','lecture décalée'),pair('occupation continue','interruption courte'),
    'instants du contrôle périodique','lectures sans couverture',
    (a,b,n)=>range(n).map(i=>2*i+a),(ticks,b,n)=>count(ticks,t=>b&&t===2*n-3)),
  finalUse:causal(pair('dernière utilisation','une utilisation de plus'),pair('passage libre','passage taxé'),
    'usages après libération de l’appui','marge à l’arrivée après choix du chemin le plus court',
    (a,b,n)=>1+a-1,(uses,b,n)=>{
      const ways=steps(n+1);if(uses)ways.push([0,n+1,1]);
      return n+1-b-shortest(ways,0,n+1);
    }),
  firstContact:causal(pair('déjà présent avant ouverture','entrée à l’ouverture'),pair('comptage de présence','comptage des nouveaux contacts'),
    'instants d’entrée des deux occupants','contributions à occupation finale constante',
    (a,b,n)=>[n-1+a,n+1],(times,b,n)=>count(times,t=>!b||t>=n)),
  cancelAfterThreshold:causal(pair('crédit puis débit','débit puis crédit'),pair('lecture au solde final','franchissement mémorisé'),
    'ordre des apports','franchissements retenus',
    (a,b,n)=>a?[-n,n]:[n,-n],(charges,b,n)=>{
      const balances=plan(0,charges,(x,y)=>x+y).states;
      return yes((b?Math.max(...balances):balances.at(-1))>=n);
    }),
  runningClock:causal(pair('source arrêtée','source entretenue'),pair('attente brève','attente prolongée'),
    'temps du porteur et du terrain à la reprise','distance temporelle entre les deux horloges',
    (a,b,n)=>[0,a*(1+b*n)],([local,outer])=>outer-local),
  meansFailure:causal(pair('moyens communs','moyens indépendants'),pair('tous les moyens présents','perte du moyen d’origine'),
    'options physiques des deux commandes','affectation des deux lectures à deux moyens différents',
    (a,b,n)=>[[0,1],a?[n,n+1]:[0,1]],(options,b)=>yes(feasible(options.map(xs=>xs.filter(id=>!b||id!==0))))),
  sharingSetup:causal(pair('affectations imposées','permutation permise'),pair('réglages exclusifs','partage autorisé'),
    'affectations recevables','prix minimal de deux réglages',
    (a,b,n)=>a?[[0,1],[1,0]]:[[0,1]],(options,b,n)=>Math.min(...options.map(([x,y])=>{
      const settings=[x,y+1];return n*(b?unique(settings).length:settings.length);
    }))),
  sharedEntrance:causal(pair('relais ouvert','relais supprimé'),pair('relais commun obligatoire','un accès indépendant'),
    'chemins d’affectation encore ouverts','affectations complètes',
    (a,b,n)=>[[n,n+1,n+2],[n,n+2,n+1],...b?[[1,n+1,n+2]]:[]].filter(([gate])=>!a||gate!==n),
    assignments=>count(assignments,([gate,first,second])=>first!==second&&gate>0)),
  crossingCapacity:causal(pair('tous les postes saturés sauf un','nouvelle place dégagée'),pair('arrivées dans le même ordre','arrivées inversées'),
    'postes libres','affectations réalisables sans croisement',
    (a,b,n)=>a?[0,n]:[0],(slots,b,n)=>{
      const arrival=b?[n,0]:[0,n];
      return yes(all(arrival,slots)&&arrival[0]<arrival[1]);
    })
};

export const memoryCases={
  sharedAuthority:causal(pair('désignation exclusive du premier','habilitation cumulative'),pair('premier disponible','premier retiré'),
    'personnes habilitées','personnes encore capables de répondre',
    (a,b,n)=>a?[1,n]:[1],(eligible,b)=>count(eligible,x=>!b||x!==1)),
  commonRelay:causal(pair('relais préservé','coupure du relais commun'),pair('deux branches intactes','une branche isolée'),
    'liaisons survivantes','confirmations reçues',
    (a,b,n)=>[[0,n],[n,n+1],[n,n+2]].filter(([from,to])=>(!a||from!==0)&&(!b||to!==n+1)),
    (edges,b,n)=>hits([n+1,n+2],closure([0],v=>neighbors(edges,v)))),
  transparentOperand:causal(pair('support opaque','support transparent'),pair('second destinataire présent','second masqué'),
    'destinataires atteints','résultante de leurs réponses',
    (a,b,n)=>a?[0,1]:[0],(ids,b,n)=>sum(ids.filter(i=>!b||!i).map(i=>i?-n:n))),
  pulseDirection:causal(pair('rotation puis réflexion','réflexion puis rotation'),pair('réflexion neutre','seconde transformation active'),
    'séquence reçue','ordonnée de la prochaine direction',
    (a,b,n)=>a?['reflect','turn']:['turn','reflect'],(events,b,n)=>
      plan([n,0],events,(p,e)=>e==='turn'?rotate(p):[p[0],b?0-p[1]:p[1]]).last[1]),
  ripeLoop:causal(pair('cycle écourté','cycle complet'),pair('maturation courte','maturation complète requise'),
    'date du retour au point de départ','confirmation acquise au retour',
    (a,b,n)=>{const outbound=steps(n-2+a);const path=[...outbound,[n-2+a,0]];return path.length},
    (t,b,n)=>yes(t>=n-1+b)),
  lateRecharge:causal(pair('source ordinaire','source ralentie'),pair('durée de deux cycles','marge d’un temps'),
    'instants de fin de recharge','premier cycle qui dépasse le délai',
    (a,b,n)=>range(4).map(k=>(k+1)*(n+a)),(times,b,n)=>times.findIndex(x=>x>2*n+b)+1),
  retainedVeto:causal(pair('recharge normale','réinitialisation'),pair('aucun événement préalable','événement interdisant la préparation'),
    'stock et interdictions après reprise','stock disponible pour la prochaine préparation',
    (a,b,n)=>[n,...a&&b?[1]:[]],([stock,...veto])=>veto.length?0:stock),
  eventFlag:causal(pair('historique sans événement','événement intermédiaire'),pair('autorisation dépendant de la valeur finale','événement mémorisé'),
    'séquence des réglages','second départ autorisé',
    (a,b,n)=>a?[0,n,1,0]:[0,n,0],(states,b)=>yes(b?states.includes(1):states.at(-1)===0)),
  deliveredBeforeUndo:causal(pair('annuler avant réception','annuler après réception'),pair('effet persistant','réception annulée elle aussi'),
    'dernière date atteinte avant le retour','nouvelles émissions nécessaires',
    (a,b,n)=>n-1+2*a,(t,b,n)=>yes(t<n||b)),
  restoredDuties:causal(pair('annulation de tout le traitement','dernière obligation soldée durablement'),pair('dernière obligation facultative','toutes les obligations requises'),
    'obligations encore acquittées','obligations à satisfaire de nouveau',
    (a,b,n)=>a?[n-1]:[],(settled,b,n)=>count(range(n-1+b),v=>!settled.includes(v))),
  rateComponents:causal(pair('intervalle de référence','intervalle doublé'),pair('première différence de hauteur','différence doublée'),
    'intervalle mesuré','débit par unité de temps',
    (a,b,n)=>n*(1+a),(span,b,n)=>(2*n*n*(1+b))/span),
  instructionFragments:causal(pair('fragments simultanés','fragments successifs'),pair('mémoire du premier fragment','simultanéité requise'),
    'instants où les fragments sont visibles','commande exécutée',
    (a,b,n)=>[n,n+a],([x,y],b)=>yes(y-x<=1-b)),
  predictionInterval:causal(pair('incertitude restreinte','incertitude cumulée'),pair('déplacement minimal','déplacement à la limite élargie'),
    'intervalle prévu avant lecture','distance du relevé à l’intervalle',
    (a,b,n)=>[n-1-a,n+1+a],([low,high],b,n)=>{const x=n+1+b;return Math.max(0,low-x,x-high)}),
  alignedHeight:causal(pair('vue décalée à stock constant','crédit sans décalage'),pair('hauteur brute','réalignement des deux vues'),
    'hauteurs de la surface et de l’origine','variation de stock estimée',
    (a,b,n)=>[n+1,1-a],([height,offset],b,n)=>height-b*offset-n)
};

export const structureCases={
  restoredExpiry:causal(pair('retour anticipé','retour une unité plus tard'),pair('usage avant échéance','usage après échéance initiale'),
    'date de restitution du crédit','quantité encore utilisable',
    (a,b,n)=>n-2+a,(t,b,n)=>{const use=t+2*b;return renew(0,n,use)?n:0}),
  deferredDebit:causal(pair('aucune dette','dépense conservée'),pair('image de reprise','après l’action suivante'),
    'réserve et dépense reportée','solde résiduel',
    (a,b,n)=>[2*n,a],([stock,debt],b)=>stock-b*(1+debt)),
  continuityOfRoute:causal(pair('même côté de reprise','côté opposé'),pair('précondition intacte','précondition perdue'),
    'position de départ après restitution','longueur du préfixe encore exécutable',
    (a,b,n)=>a*n,(start,b,n)=>{
      const links=steps(n).slice(b);
      const path=plan(start,steps(n),(x,[u,v])=>x===u&&neighbors(links,u).includes(v)?v:undefined);
      return path.states.length-1;
    }),
  secondaryLevel:causal(pair('stock inchangé','recharge'),pair('indicateur central masqué','indicateur rétabli'),
    'stock, témoin périphérique et droit d’usage','déficit entre l’indicateur central et le droit effectif',
    (a,b,n)=>[n-1+a,n-1+a,yes(n-1+a>=n)],([v,second,usable],b,n)=>usable-yes((b?v:n-1)>=n&&second>=n)),
  residualAssignment:causal(pair('premier groupe consomme la ressource commune','premier groupe utilise une solution de rechange'),pair('ressource commune indispensable','alternative supplémentaire'),
    'ressources libres après le premier groupe','affectation complète restante',
    (a,b,n)=>range(n+2).filter(i=>i!==(a?n+1:0)),(free,b,n)=>{
      const offers=range(n).map(i=>i||!b?[i]:[i,n]);
      return yes(feasible(offers.map(xs=>xs.filter(x=>free.includes(x)))));
    }),
  controlledTogether:causal(pair('un seul contrôle','contrôles indépendants'),pair('directions identiques requises','directions opposées requises'),
    'couples de commandes réalisables','commandes satisfaisant les deux participants',
    (a,b,n)=>[-1,1].flatMap(x=>(a?[-1,1]:[x]).map(y=>[x*n,y*n])),
    (dirs,b,n)=>count(dirs,([x,y])=>x===n&&y===n*(1-2*b))),
  suffixResources:causal(pair('relais libre','relais réservé à un tiers'),pair('accès obligatoire','autre relais disponible'),
    'accès après le détour','coût de la fin du plan (−1 si impossible)',
    (a,b,n)=>a?[]:[[n,n+1]],(edges,b,n)=>shortest(b?edges.concat([[n,n+1,2]]):edges,n,n+1)??-1),
  sharedSegment:causal(pair('segment partagé','segment recompté dans chaque section'),pair('réserve minimale','réserve doublée sur la section'),
    'coûts des segments empruntés','marge sur le trajet entier',
    (a,b,n)=>[1,n,1,...a?[n]:[]],(costs,b,n)=>n+2+b*n-sum(costs)),
  coupledRepair:causal(pair('sans la première réparation','première réparation'),pair('sans la seconde réparation','seconde réparation'),
    'premier accès rétabli','longueur du préfixe de nouveau accessible',
    (a,b,n)=>a?[0]:[],(permissions,b,n)=>{
      const graph=steps(n).filter(([i])=>i>0||permissions.includes(0)&&b);
      return closure([0],x=>neighbors(graph,x)).length-1;
    }),
  clipOrCancel:causal(pair('seconde contribution positive','seconde contribution négative'),pair('lecture au plafond','plafond relevé'),
    'contributions ordonnées','écart final par rapport à la lecture avant les deux contributions',
    (a,b,n)=>[n,(1-2*a)*n],(xs,b,n)=>Math.min(n+sum(xs),n+2*b*n)-n),
  localAndGlobal:causal(pair('distribution équilibrée','transfert d’une unité'),pair('seuil commun seul','seuil commun et égalités locales'),
    'apports par composante','nombre de conditions satisfaites',
    (a,b,n)=>[n+a,n-a],(amounts,b,n)=>yes(sum(amounts)>=2*n)+b*count(amounts,x=>x===n)),
  crossingRows:causal(pair('centre libre','centre occupé'),pair('deux alignements traversants','un alignement parallèle'),
    'sites occupés','alignements dégagés',
    (a,b,n)=>a?[[n,n]]:[],(occupied,b,n)=>{
      const lines=range(2).map(j=>range(n*2+1).map(i=>j?[i,2*n-i+b]:[i,i]));
      return count(lines,line=>line.every(p=>!occupied.some(x=>same(x,p))));
    }),
  nonLocalNeighbor:causal(pair('liaison vers le site éloigné','liaison inversée'),pair('test depuis la gauche','test depuis la droite'),
    'arêtes orientées de la trame','voisin efficace en un pas',
    (a,b,n)=>a?[[n,0]]:[[0,n]],(links,b,n)=>yes(neighbors(links,b*n).includes((1-b)*n))),
  landmarkDrift:causal(pair('mouvement de la vue','déplacement propre du voisin'),pair('lecture dans la vue','lecture stabilisée'),
    'voisin et repère externe vus ensemble','écart à l’espacement attendu',
    (a,b,n)=>[n+1,1-a],([location,anchor],b,n)=>euclid(location-b*anchor,n))
};

export const systems={
  frame:frameCases,access:accessCases,count:countCases,conclusion:conclusionCases,
  resources:resourcesCases,memory:memoryCases,structure:structureCases
};
