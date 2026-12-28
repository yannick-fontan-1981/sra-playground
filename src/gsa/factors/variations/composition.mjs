import {range,sum,unique,sorted,mod,turns,cap,measure,compare,add,
  frequencies,route,neighbors,mutual,closure,pairs,run} from './core.mjs';

const sequence=reverse=>reverse?[1,0]:[0,1];

export const composition={
  1: function tunedProduct(ready,tuned,n){
    const format=ready?'prêt':'brut',ports=tuned?[['prêt',n]]:[];
    return measure('Quantité directement utilisable',sum(neighbors(ports,format)),n,{format,ports});
  },
  2: function fallbackConverter(ready,adapter,n){
    const links=adapter?[[0,n]]:[],delivered=closure([ready*n],x=>neighbors(links,x));
    return compare('Type accepté',n,'∈',delivered,links);
  },
  3: function doubleCodec(ready,auto,n){
    const stages=[ready,auto].filter(Boolean);
    const product=run([0,n],stages,v=>v.slice().reverse());
    return measure('Produit après conversions',product.last,[n,0],product.states);
  },
  4: function destructivePreparation(ready,restricted,n){
    const allowed=restricted?[n]:[n,n+1],format=n+ready;
    return compare('Format livré',format,'∈',allowed);
  },
  5: function productCertificate(ready,proof,n){
    const certificate=ready?[{batch:n,origin:0}]:[];
    return compare('Justificatifs du lot',certificate.filter(t=>t.batch===n).length,'>=',proof,certificate);
  },
  6: function pickupLocation(ready,local,n){
    const warehouse=[[local?n:0,ready?'prêt':'brut']];
    return compare('Produit à l’adresse de reprise',[n,'prêt'],'∈',warehouse);
  },
  7: function transitProtection(ready,hazard,n){
    const damage=hazard?[n-1]:[],path=run(n,range(n),(v,x)=>damage.includes(x)&&!ready?v-1:v);
    return measure('Propriétés intactes à l’arrivée',path.last,n,path.states);
  },
  8: function specializedPorts(ready,input,n){
    const shapes=[[n,1],[1,n]];
    return measure('Dimensions du produit',shapes[ready],shapes[input]);
  },
  9: function storageByproduct(ready,full,n){
    const consumed=n,volume=n+ready,free=full?0:1;
    return compare('Excédent à stocker',volume-consumed,'<=',free,{volume,consumed});
  },
  10: function revokedDelivery(ready,recover,n){
    const stock=ready?[n]:[],delivered=stock.slice();
    if(recover)delivered.pop();
    return compare('Lot récupérable par le destinataire',n,'∈',delivered,stock);
  },
  11: function dependencyOrder(reverse,initial,n){
    const journal=run(initial*n,sequence(reverse),(x,k)=>k===0?x+n:x>=n?x-n:null);
    return measure('Opérations ayant trouvé leur réserve',journal.states.length-1,2,journal.states);
  },
  12: function priorityWrite(reverse,priority,n){
    const written=run(null,sequence(reverse),(_,id)=>n+id);
    return measure('Valeur conservée après les écritures',written.last,n+priority,written.states);
  },
  13: function irreversibleResidue(reverse,permanent,n){
    const ledger=run(0,sequence(reverse),(v,op)=>{
      if(op===0)return v+n;
      return permanent&&v>0?v:v-n;
    });
    return measure('Résidu après compensation',ledger.last,0,ledger.states);
  },
  14: function discoveryBeforeChoice(reverse,hidden,n){
    const process=run(hidden?[]:[n],sequence(reverse),(known,op)=>op===0?[n]:known.includes(n)?known:null);
    return measure('Sélection avec destination connue',process.ok,true,process.states);
  },
  15: function occupiedRoute(reverse,close,n){
    const test=run([],sequence(reverse),(blocks,op)=>op===0&&close?[n]:op===1&&blocks.includes(n)?null:blocks);
    return measure('Passage libre lors du trajet',test.ok,true,test.states);
  },
  16: function preparationTrip(reverse,common,n){
    const stop=common?n:2*n;
    const trip=run({at:0,cost:0},sequence(reverse),(s,op)=>op===1?
      {at:stop,cost:s.cost+n}:{at:0,cost:s.cost+(s.at===n?0:n)});
    return compare('Distance de préparation et de remise',trip.last.cost,'<',2*n,trip.states);
  },
  17: function exchangedRoles(reverse,swap,n){
    const roles=turns([n,n+1],swap),next=sequence(reverse)[1];
    return measure('Titulaire après le premier geste',roles[1],n+next,roles);
  },
  18: function prematureErasure(reverse,dependent,n){
    const process=run([n],sequence(reverse),(source,op)=>op===0?[]:dependent&&!source.length?null:source);
    return measure('Lecture avant perte du support',process.ok,true,process.states);
  },
  19: function intermediateSnapshot(reverse,save,n){
    const result=run(0,sequence(reverse),(x,op)=>op===0?n:x+1);
    const available=save?result.states.slice(1):[result.last];
    return compare('Valeur de la première opération',n,'∈',available,result.states);
  },
  20: function turnClosing(reverse,finish,n){
    const events=run(n,sequence(reverse),(remaining,op)=>remaining<=0?null:op===1&&finish?0:remaining-1);
    return measure('Actes effectués dans le tour',events.states.length-1,2,events.states);
  },
  21: function exclusiveConcurrency(one,sameTime,n){
    const assignments=[[0,n],[one?0:1,sameTime?n:n+1]];
    return measure('Créneaux et moyens distincts',unique(assignments.map(t=>t.join('/'))).length,2,assignments);
  },
  22: function coProduction(one,joint,n){
    const stations=one?[n,n]:[n,n+1],products=stations.map((x,i)=>[x,joint?0:i]);
    return measure('Gestes de production différents',unique(products.map(t=>t.join('/'))).length,1,products);
  },
  23: function sharedWear(one,wear,n){
    const service=[n,n];service[0]-=wear*n;
    return compare('Durée utile du moyen suivant',service[one?0:1],'>',0,service);
  },
  24: function activationFee(one,flat,n){
    const claims=[0,one?0:1],charges=flat?unique(claims):claims;
    return measure('Frais de mise en route',charges.length*n,n,claims);
  },
  25: function corridorSaturation(one,narrow,n){
    const requests=[n,one?n:n+1],busiest=Math.max(...frequencies(requests).values());
    return compare('Fréquentation maximale du passage',busiest,'<=',narrow?1:2,requests);
  },
  26: function fractionalResource(one,split,n){
    const capacity=2*n,cost=split?n:capacity,allocations=[capacity,capacity];
    for(const i of [0,one?0:1])allocations[i]-=cost;
    return compare('Réserve disponible la plus basse',Math.min(...allocations),'>=',0,{capacity,cost});
  },
  27: function bearerPermission(one,bound,n){
    const permissions=bound?[[0,n]]:[[0,n],[1,n]],carrier=one?0:1;
    return compare('Autorisation du second porteur',[carrier,n],'∈',permissions);
  },
  28: function bookedPlace(one,book,n){
    const next=one?n:n+1,free=new Set([n,n+1]);
    if(book)free.delete(next);
    free.delete(n);
    if(book)free.add(next);
    return compare('Place réservée à la seconde tâche',next,'∈',[...free]);
  },
  29: function sharedSegment(one,overlap,n){
    const path1=range(n),path2=range(n).map(i=>n+i-overlap);
    const cost=one?unique([...path1,...path2]).length:path1.length+path2.length;
    return compare('Tronçons parcourus',cost,'<',2*n,{path1,path2});
  },
  30: function retuningExpense(one,opposed,n){
    const settings=[n,opposed?-n:n],instrument=[n,settings[1]];
    return compare('Coût de remise au réglage',Math.abs(instrument[one?0:1]-settings[1]),'<=',n,settings);
  },
  31: function continuousPrerequisite(keep,continuous,n){
    const validity=[1,...range(n).map(()=>keep)],required=continuous?range(n+1):[0];
    return measure('Instants sans la précondition',required.filter(t=>!validity[t]),[],validity);
  },
  32: function requiredVacancy(keep,full,n){
    const occupied=n-2+full+keep;
    return compare('Places restantes',n-occupied,'>=',1,{occupied});
  },
  33: function reliefDuringService(keep,replacement,n){
    const spans=[[0,keep?n:1]];
    if(replacement)spans.push([1,n]);
    return measure('Périodes sans relais',range(n).filter(t=>!spans.some(([a,b])=>t>=a&&t<b)),[],spans);
  },
  34: function reviewedCredit(keep,recheck,n){
    const stored=[n],present=keep?[n]:[],credit=recheck?stored.filter(x=>present.includes(x)):stored;
    return compare('Crédit au verdict',n,'∈',credit,present);
  },
  35: function transferRequiresRelease(keep,cede,n){
    const owner=keep?0:1,uses=cede?[owner]:[0,1];
    return compare('Bénéficiaire effectif',1,'∈',uses,{owner,amount:n});
  },
  36: function hiddenMaintenance(keep,remote,n){
    const sources=remote?[[1,n]]:[[0,n]],active=keep?[0,1]:[1];
    return compare('Effet entretenu',n,'∈',active.flatMap(i=>neighbors(sources,i)),{active,sources});
  },
  37: function obligationSwitch(keep,absent,n){
    const current=keep?[n]:[],required=absent?[]:[n];
    return measure('Présences à la jonction',current,required);
  },
  38: function maintainedReturn(keep,loop,n){
    const graph=[[0,n],[n,n+1],[0,n+1]];
    if(keep)graph.push([n,0]);
    const target=loop?0:n+1;
    return measure('Continuation après le premier passage',!!route(graph,n,target),true,{graph,target});
  },
  39: function contraryOverlay(keep,contrary,n){
    const second=n,first=keep?(contrary?-n:n):0;
    return compare('Effet dans le sens voulu',first+second,'>',0,{first,second});
  },
  40: function relayOverlap(keep,delay,n){
    const validUntil=keep?n:0,activation=delay*n;
    return compare('Activation du remplaçant',activation,'<=',validUntil);
  },
  41: function signalRelay(bridge,far,n){
    const end=far?2*n:n,sites=unique(bridge?[0,n,end]:[0,end]);
    const links=mutual(pairs(sites).filter(([x,y])=>Math.abs(y-x)<=n));
    return measure('Service par sauts de portée limitée',!!route(links,0,end),true,links);
  },
  42: function polarityRelay(bridge,opposite,n){
    const journey=run(n,range(bridge),v=>-v);
    return measure('Polarité du message',journey.last,opposite?-n:n,journey.states);
  },
  43: function thresholdRelay(bridge,weak,n){
    const emitted=n-weak,gain=bridge?2:1;
    return compare('Signal reçu',emitted*gain,'>=',n,{emitted,gain});
  },
  44: function synchronizedRelay(bridge,skew,n){
    const arrivals=[n+bridge,n+skew];
    return measure('Décalage à l’arrivée',Math.abs(arrivals[0]-arrivals[1]),0,arrivals);
  },
  45: function paidRelay(bridge,scarce,n){
    const stock=n+1-scarce,toll=bridge?1:0;
    return compare('Quantité livrée',stock-toll,'>=',n,{stock,toll});
  },
  46: function sortingRelay(bridge,mixed,n){
    const products=[0,n],ports=mixed?[[0],[n]]:[products];
    const wrong=products.filter((x,i)=>!ports[bridge&&mixed?i:0].includes(x));
    return measure('Livraisons incompatibles',wrong,[],ports);
  },
  47: function retainedRelay(bridge,again,n){
    const requests=again?[0,n]:[0],source=[0],cache=bridge?range(n+1):[];
    return measure('Demandes non desservies',requests.filter(t=>!source.includes(t)&&!cache.includes(t)),[],{source,cache});
  },
  48: function isolatedEmitter(bridge,harm,n){
    const edges=bridge?[[0,1],[1,n]]:[[0,n]];
    if(harm)edges.push([n,bridge?1:0]);
    return measure('Retour à la source',!!route(edges,n,0),false,edges);
  },
  49: function orientedBridge(bridge,returning,n){
    const edges=bridge?[[0,1],[1,n]]:[[0,1]];
    return measure('Chaîne orientée praticable',!!route(edges,n*returning,n*(1-returning)),true,edges);
  },
  50: function derivedDelivery(bridge,requires,n){
    const token=[n,0],transform=([v,k])=>[v,k+1];
    return measure('Quantité et degré de dérivation',bridge?transform(token):token,[n,requires]);
  },
  51: function additiveThreshold(both,strong,n){
    const offers=range(1+both).map(()=>strong?2*n:n);
    return compare('Quantité réunie',sum(offers),'>=',2*n,offers);
  },
  52: function oppositeSum(both,against,n){
    const terms=[n,...both?[against?-n:n]:[]];
    return compare('Résultat net',sum(terms),'>',0,terms);
  },
  53: function multiplicativeGain(both,gain,n){
    const amplify=(value,active)=>value*(active&&gain?2:1),alone=[amplify(n,false),amplify(0,both)];
    return compare('Réponse à la présence conjointe',amplify(n,both),'>',sum(alone),alone);
  },
  54: function overlappingWrites(both,collision,n){
    const writes=[[0,n]];if(both)writes.push([collision?0:1,n+1]);
    return measure('Valeurs accessibles',Array.from(new Map(writes).values()),writes.map(t=>t[1]),writes);
  },
  55: function independentSignatures(both,required,n){
    const roots=both?[n,n+1]:[n,n];
    return compare('Avis indépendants',unique(roots).length,'>=',1+required,roots);
  },
  56: function disjointBeneficiaries(both,apart,n){
    const outputs=both?[[0,n],[1,n+apart]]:[[0,n]];
    return compare('Bénéficiaires distincts',unique(outputs.map(t=>t[1])).length,'>',1,outputs);
  },
  57: function saturatedReading(both,full,n){
    const before=full?n:n-1,raw=before+both;
    return compare('Lecture avec plafonnement',Math.min(raw,n),'>',before,{raw});
  },
  58: function majoritySwing(both,narrow,n){
    const totals=[n+(narrow?1:2),n],before=totals[0]>totals[1];
    const votes=totals[1]+both;
    return compare('Adoption après voix nouvelle',totals[0]>votes,'≠',before,{totals,votes});
  },
  59: function multipleExclusion(both,exclusive,n){
    const signals=range(1+both).map(i=>({from:i,power:n}));
    return compare('Sources au-dessus de la limite sensible',signals.filter(t=>t.power>0).length,'<=',exclusive?1:n,signals);
  },
  60: function sharedReadout(both,single,n){
    const channels=[[0,n]];if(both)channels.push([single?0:1,n+1]);
    const last=new Map(channels);
    return measure('Témoin du premier canal',last.get(0),n,channels);
  },
  61: function branchContinuation(alt,second,n){
    const path=[[0,n+alt],[n+second,2*n]];
    return measure('Raccord réalisable',!!route(path,0,2*n),true,path);
  },
  62: function delayedValidation(alt,repair,n){
    const after=n-alt,atTest=repair?Math.min(n,after+1):after;
    return measure('Niveau au contrôle',atTest,n,{after});
  },
  63: function imposedRestart(alt,fixed,n){
    const start=n+alt,origins=fixed?[n]:[n,n+1];
    return compare('Origine de la suite',start,'∈',origins);
  },
  64: function branchWitness(alt,remember,n){
    const observed=remember?[n+alt]:[],defaults=[n];
    return measure('Branche reconstituée',observed.at(-1)??defaults[0],n+alt,observed);
  },
  65: function outputSelection(alt,need,n){
    const yields=[{slot:0,units:n},{slot:1,units:n}];
    return measure('Service fourni à la sortie',yields[alt],{slot:need,units:n});
  },
  66: function branchEscape(alt,back,n){
    const path=[[0,n],[0,n+1],[n,0],[n,n+2],[n+1,n+2]];
    return measure('Accès à la continuation requise',!!route(path,n+alt,back?0:n+2),true,path);
  },
  67: function escapeToggle(alt,locked,n){
    const locks=new Set(locked?[n]:[]);
    if(alt){if(!locks.delete(n))locks.add(n)}
    return measure('Verrous présents',Array.from(locks),[]);
  },
  68: function commonPrefix(alt,prepared,n){
    const ticket=prepared?[n]:[];
    if(!alt)ticket.pop();
    return compare('Préparation réutilisable sans répétition',n,'∈',ticket);
  },
  69: function branchPrice(alt,tight,n){
    const prefix=[n,n-1],suffix=1,limit=tight?n:2*n;
    return compare('Dépense totale',prefix[alt]+suffix,'<=',limit,{prefix,suffix});
  },
  70: function coupledCommitments(alt,bound,n){
    const rights=bound?[n]:[n,n+1],dest=n+alt;
    return compare('Bénéficiaire du choix courant',dest,'∈',rights);
  },
  71: function sustainedLoop(feedback,supplied,n){
    const input=n*supplied,output=n,returned=feedback?output:0;
    return compare('Alimentation du cycle suivant',input+returned,'>=',n,{input,returned});
  },
  72: function accumulatingLoop(feedback,rapid,n){
    const trace=run(n,range(n),x=>n+(feedback?Math.max(0,x-(rapid?0:n)):0));
    return compare('Stock maximal',Math.max(...trace.states),'<',2*n,trace.states);
  },
  73: function oscillatingLoop(feedback,negative,n){
    const signals=run(n,range(3),x=>feedback&&negative?-x:x);
    return measure('Polarités rencontrées',unique(signals.states.map(Math.sign)),[1],signals.states);
  },
  74: function acknowledgementStop(feedback,mustAck,n){
    const inbox=feedback?[{ack:n}]:[],pending=mustAck?[n]:[];
    return measure('Envois bloquant encore l’arrêt',pending.filter(x=>!inbox.some(t=>t.ack===x)),[],inbox);
  },
  75: function residualFunding(feedback,short,n){
    const left=n+1-n,external=n-short;
    return compare('Apports au prochain cycle',external+feedback*left,'>=',n,{external,left});
  },
  76: function recurrentError(feedback,corrupt,n){
    const measured=corrupt?2*n:n,error=measured-n,local=cap(measured,0,n)-n,again=feedback?error:0;
    return compare('Erreur propagée après correction',Math.abs(local+again),'<=',1,{error,local,again});
  },
  77: function updatedAddress(feedback,changed,n){
    const target=n+changed,message=feedback?target:null;
    const next=message??n;
    return measure('Réorientation effective à la reprise',[next,next!==n],[target,true],{message});
  },
  78: function incidentStop(feedback,incident,n){
    const signals=feedback&&incident?[['arrêt',n]]:[];
    return measure('Commandes suspendues',neighbors(signals,'arrêt'),[],signals);
  },
  79: function phaseLock(feedback,offset,n){
    const phase=n-1,destination=mod(phase+offset,n),adjust=feedback?destination-phase:0;
    return measure('Phase de l’émetteur corrigée',mod(phase+adjust,n),destination,{phase,adjust});
  },
  80: function feedbackCredit(feedback,anonymous,n){
    const events=[{id:0,value:n}];
    if(feedback)events.push({id:anonymous?1:0,value:n});
    const credits=Array.from(new Map(events.map(t=>[t.id,t.value])).values());
    return measure('Crédit attribué',sum(credits),n,events);
  },
  81: function receivingAxes(project,exchange,n){
    const world=[n,0],local=v=>exchange?v.slice().reverse():v;
    const sent=project?local(world):world;
    return measure('Mouvement dans le repère commun',local(sent),world,sent);
  },
  82: function receivingScale(project,large,n){
    const distance=2*n,step=large?2:1,units=project?distance/step:distance;
    return measure('Amplitude physique',units*step,distance,{units,step});
  },
  83: function compactedAddress(project,clear,n){
    const previous=range(n+1),current=previous.slice(clear),key=previous[n];
    const address=project?current.indexOf(key):n;
    return measure('Identité à l’adresse livrée',current[address]??null,key,{current,address});
  },
  84: function boundaryRounding(project,rim,n){
    const position=n+(rim?0.99:0.1),value=project?Math.round(position):position;
    return measure('Cellule d’arrivée',Math.floor(value),Math.floor(position),{position,value});
  },
  85: function movingBase(project,drift,n){
    const base=[0,drift],goal=n,local=goal-base[project];
    return measure('Position à la réception',local+base[1],goal,{local,base});
  },
  86: function lostSequence(project,strict,n){
    const ordered=[n,0,1],received=project?sorted(unique(ordered)):ordered;
    return measure('Séquence ou ensemble reçu',strict?received:sorted(received),strict?ordered:sorted(ordered),received);
  },
  87: function recipientOrigin(project,own,n){
    const origin=own?n:0,local=project?0-origin:0;
    return measure('Origine reconstruite',origin+local,0,{origin,local});
  },
  88: function symmetryDirection(project,oriented,n){
    const raw=[-n,1],magnitude=v=>v.map(Math.abs),out=project?magnitude(raw):raw;
    return measure('Composantes exigées',oriented?out:magnitude(out),oriented?raw:magnitude(raw),out);
  },
  89: function operandPacking(project,compound,n){
    const argumentsList=compound?[1,n]:[n],code=argumentsList.join('.');
    const packet=project?code.split('.').map(Number):[code].map(x=>compound?x:Number(x));
    return measure('Arguments transmis',packet,argumentsList,{code});
  },
  90: function precisionLoss(project,fine,n){
    const cases=fine?[n*2,n*2+1]:[n*2,n*2+2];
    const decoded=cases.map(x=>project?Math.floor(x/2):x);
    return measure('Réponses distinguables',unique(decoded).length,cases.length,{cases,decoded});
  },
  91: function reasoningSources(pool,independent,n){
    const claims=[{source:0,claim:n}];
    if(pool)claims.push({source:independent,claim:n});
    const origins=unique(claims.filter(c=>c.claim===n).map(c=>c.source));
    return compare('Origines distinctes en accord',origins.length,'>=',2,claims);
  },
  92: function opposingCheck(pool,error,n){
    const forecasts=[n+error,n],confirmed=forecasts.slice(0,1+pool).filter(v=>v===n);
    return compare('Prévisions confirmées au contrôle',confirmed.length,'>',0,forecasts);
  },
  93: function reasoningScope(pool,apart,n){
    const domains=[range(n),range(n).map(x=>apart?x+n:x)].slice(0,1+pool);
    const common=domains[0].filter(x=>domains.every(d=>d.includes(x)));
    return compare('Cas communs',common.length,'>',0,domains);
  },
  94: function sharedCostAccounting(pool,common,n){
    const invoices=[[0,n],[common?0:1,n]],claimed=invoices.slice(0,1+pool);
    const actual=Array.from(new Map(claimed).values());
    return measure('Coût compté',sum(claimed.map(t=>t[1])),sum(actual),claimed);
  },
  95: function combinedElimination(pool,last,n){
    const possible=[n,n+1,n+2],excluded=[n+2];
    if(pool&&last)excluded.push(n+1);
    return measure('Explications restantes',possible.filter(x=>!excluded.includes(x)).length,1,excluded);
  },
  96: function downstreamConstraint(pool,conditional,n){
    const minimum=n+conditional,orders=pool?[n,minimum]:[n];
    return compare('Moyen prévu',Math.max(...orders),'>=',minimum,orders);
  },
  97: function delayedDiagnosis(pool,deferred,n){
    const required=deferred?[0,n]:[0],checkpoints=pool?[0,n]:[0];
    return measure('Instants sans explication',required.filter(t=>!checkpoints.includes(t)),[],checkpoints);
  },
  98: function uncertainPremise(pool,weak,n){
    const evidence=[n,weak?1:n].slice(0,1+pool);
    return compare('Appui minimal de la chaîne',Math.min(...evidence),'>=',n,evidence);
  },
  99: function negativeWitness(pool,checked,n){
    const readings=pool&&checked?[[n,false]]:[];
    const rival=[[n,true]],possible=rival.every(([x,v])=>neighbors(readings,x).every(t=>t===v));
    return measure('Hypothèse fautive encore possible',possible,false,readings);
  },
  100: function jointStopping(pool,distinct,n){
    const jobs=[[n],[n+distinct]],completed=[n];
    const claimed=unique(jobs.slice(0,1+pool).flat());
    return measure('Obligations encore ouvertes parmi les conclusions retenues',claimed.filter(x=>!completed.includes(x)),[],{completed,claimed});
  },
};
