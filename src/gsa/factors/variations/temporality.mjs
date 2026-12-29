import {range,sum,unique,same,mod,measure,compare,add,frequencies,groupBy,
  route,neighbors,closure,run} from './core.mjs';
import {reservation,handover} from './settlement.mjs';

const contacts=(receiverFirst,n)=>({send:receiverFirst*n,receive:(1-receiverFirst)*n});

export const temporality={
  1: function maintainedCredit(between,contact,n){
    const start=between?0:n,expiry=start+(contact?n+1:1);
    return compare('Date d’application',n,'<',expiry,{start});
  },
  2: function localMaturation(between,relay,n){
    const start=between?0:n,finish=relay?start:start+n;
    return compare('Date de maturité',finish,'<=',n,{start});
  },
  3: function preparationClock(between,local,n){
    const prepared=between?0:n,origin=local?prepared:0;
    return compare('Temps écoulé selon l’horloge active',n-origin,'<',n,{prepared,origin});
  },
  4: function transitionReady(between,finished,n){
    const created=between?0:n,duration=finished?n:n+1;
    return compare('Date de fin de la transition',created+duration,'<=',n,{created,duration});
  },
  5: function activeHoldingCost(between,paid,n){
    const fees=range(n).map(()=>between?paid:0),stock=n+1;
    return compare('Solde lors de l’usage',stock-sum(fees),'>=',n,fees);
  },
  6: function temporaryReservation(a,b,n,settings){
    const t=reservation(a,b,settings);
    return measure('Droit du réservataire à la livraison',t.value,1,
      t.log.map(t=>t.claims));
  },
  7: function immobilizingPreparation(between,locked,n){
    const freeze=locked||between?0:n;
    const positions=run(0,range(n),(x,t)=>t>=freeze?x:x+1);
    return measure('Position à l’exécution',positions.last,0,positions.states);
  },
  8: function lostAtOcclusion(between,blind,n){
    const events=between?['inscrire','pause']:['pause','inscrire'];
    const history=run([],events,(s,e)=>e==='inscrire'?[n]:blind?[]:s);
    return compare('Préparation reconnue après la pause',n,'∈',history.last,history.states);
  },
  9: function waitForOrder(between,resume,n){
    const preparation=between?0:n,commands=resume?[n]:[];
    return compare('Ordres reçus après préparation',commands.filter(t=>t>preparation).length,'>',0,{preparation,commands});
  },
  10: function lastUseGrace(between,recent,n){
    const stamps=[between?0:n];if(recent)stamps.push(n-1);
    return compare('Âge du crédit le plus récent',n-Math.max(...stamps),'<',n,stamps);
  },
  11: function pendingRequest(first,remember,n){
    const {send,receive}=contacts(first,n),requestEnd=receive+(remember?n+1:1);
    return compare('Première réponse possible',Math.max(send,receive),'<',requestEnd,{send,receive});
  },
  12: function priorConsent(first,needed,n){
    const {send,receive}=contacts(first,n),permission=needed?receive:0;
    return compare('Date d’émission',send,'>=',permission,{send,receive});
  },
  13: function prematureSpending(first,single,n){
    const {send,receive}=contacts(first,n),stock=single?[send]:[send,send+n];
    return compare('Émissions encore exploitables',stock.filter(t=>t>=receive).length,'>',0,{send,receive,stock});
  },
  14: function orderedExchange(first,busy,n){
    const events=first?[-n,n]:[n,-n],trace=run(busy*n,events,(v,d)=>v+d);
    return measure('États en dehors des limites de la place',trace.states.filter(x=>x<0||x>n),[],trace.states);
  },
  15: function ephemeralEmission(first,asleep,n){
    const {send,receive}=contacts(first,n),ready=asleep?receive:0;
    return compare('Ouverture du récepteur',ready,'<=',send,{send,receive});
  },
  16: function secondPass(first,back,n){
    const {send,receive}=contacts(first,n),signals=back?[send,2*n]:[send];
    return compare('Passages après ouverture du récepteur',signals.filter(t=>t>=receive).length,'>',0,{signals,receive});
  },
  17: function firstClaim(first,requester,n){
    const {send,receive}=contacts(first,n),timeline=[send,receive];
    return measure('Premier contact',timeline.indexOf(Math.min(...timeline)),requester,timeline);
  },
  18: function bufferedChannel(first,queue,n){
    const {send,receive}=contacts(first,n),expires=send+(queue?n+1:1);
    return compare('Date de lecture possible',Math.max(send,receive),'<',expires,{send,receive});
  },
  19: function priorOwnership(first,different,n){
    const {send,receive}=contacts(first,n),claims=[[0,send],[different,receive]];
    const owner=claims.slice().sort((a,b)=>a[1]-b[1])[0][0];
    return measure('Titulaire au transfert',owner,0,claims);
  },
  20: function lastClaim(first,reader,n){
    const {send,receive}=contacts(first,n),timeline=[send,receive];
    return measure('Dernier contact',timeline.indexOf(Math.max(...timeline)),reader,timeline);
  },
  21: function chargingContact(long,preload,n){
    const durations=range(long?n:1),trace=run(preload?n-1:0,durations,v=>v+1);
    return compare('Charge finale',trace.last,'>=',n,trace.states);
  },
  22: function overloadContact(long,lossless,n){
    const trace=run(0,range(long?n:1),v=>1+Math.max(0,v-(lossless?0:1)));
    return compare('Charge maximale',Math.max(...trace.states),'<',n,trace.states);
  },
  23: function restLock(long,still,n){
    const path=range(long?n:1).map(t=>still?0:t);
    const stops=run({x:null,t:0},path,(s,x)=>({x,t:s.x===x?s.t+1:1}));
    return compare('Immobilité continue',stops.last.t,'>=',n,path);
  },
  24: function reliefDuration(long,help,n){
    const duty=range(long?n:1).map(i=>help?i%2:0);
    return compare('Durée individuelle maximale',Math.max(...frequencies(duty).values()),'<=',n-1,duty);
  },
  25: function periodicSample(long,onTime,n){
    const start=onTime?0:1,contact=range(long?n:1).map(t=>t+start);
    return compare('Lectures au contact',contact.filter(t=>t%n===0).length,'>',0,contact);
  },
  26: function departureTrigger(long,onLeave,n){
    const duration=long?n:1,events=[];
    if(duration>=n)events.push('maintien');
    if(onLeave)events.push('sortie');
    return measure('Déclenchements au cours du séjour',events.length,1,events);
  },
  27: function continuousStay(long,joined,n){
    const total=long?2*n:2,visits=joined?[total]:[total/2,total/2];
    return compare('Plus long séjour continu',Math.max(...visits),'>=',2*n,visits);
  },
  28: function dwellThreshold(long,fresh,n){
    const duration=long?n:1,needed=fresh?n:1;
    return compare('Temps de contact',duration,'>=',needed);
  },
  29: function voluntaryWithdrawal(long,forced,n){
    const duration=long?n:1,departures=forced?[]:[duration];
    return compare('Départs volontaires dans le délai',departures.filter(t=>t<n).length,'>',0,{duration,departures});
  },
  30: function providerYield(long,consumer,n){
    const flow=range(long?n:1).map(()=>consumer?-1:1);
    return compare('Bilan net de la rencontre',sum(flow),'>',1,flow);
  },
  31: function decisionClock(extra,dynamic,n){
    const times=[n,n+extra+dynamic];
    return compare('Avancement de l’horloge',times[1]-times[0],'>=',1,times);
  },
  32: function rotatedTurn(extra,next,n){
    const before=n%2,after=(n+extra+next)%2;
    return measure('Décalage modulo deux',mod(after-before,2),1,{before,after});
  },
  33: function personalClock(extra,suspended,n){
    const clock=run(n,range(extra),t=>suspended?t:t+1);
    return measure('Unités débitées au porteur',clock.last-n,1,clock.states);
  },
  34: function mutationClock(extra,changed,n){
    const path=run(n,range(extra),v=>v+changed);
    const ticks=path.states.filter((x,i,a)=>i&&x!==a[i-1]).length;
    return measure('Modifications comptabilisées',ticks,1,path.states);
  },
  35: function pausedInspection(extra,consult,n){
    const deadline=n+1,steps=extra?[consult?'lecture':'acte']:[];
    return compare('Date après les commandes',n+steps.filter(t=>t==='acte').length,'<',deadline,steps);
  },
  36: function borrowedTime(extra,low,n){
    const pool=low?n:n+1,used=range(extra).length;
    return compare('Budget disponible pour le dernier acte',pool-used,'>=',n,{pool,used});
  },
  37: function clockPulse(extra,spontaneous,n){
    const pulses=[...extra?[['ordre',n]]:[],...spontaneous?[['milieu',n]]:[]];
    return measure('Impulsions reçues',pulses.length,1,pulses);
  },
  38: function phaseFrontier(extra,edge,n){
    const offset=edge?n-1:0;
    return measure('Phases franchies',Math.floor((offset+extra)/n),1,{offset});
  },
  39: function slidingDeadline(extra,renew,n){
    const check=n+extra,latest=extra&&renew?1:0;
    return compare('Ancienneté de la dernière demande',check-latest,'<=',n,{check,latest});
  },
  40: function refusedCommandFee(extra,billed,n){
    const refusals=range(extra).map(()=>({moved:0,cost:billed}));
    return compare('Crédit après tentatives',n-sum(refusals.map(t=>t.cost)),'>=',n,refusals);
  },
  41: function entryOrRearm(back,external,n){
    const path=back?[n,0,n]:[n,n],events=path.filter((x,i)=>i&&x===n&&path[i-1]!==n);
    if(external)events.push(n);
    return compare('Activations après le premier service',events.length,'>',0,path);
  },
  42: function refractoryReturn(back,ready,n){
    const starts=back?[ready?n:1]:[];
    return compare('Contacts après récupération',starts.filter(t=>t>=n).length,'>',0,starts);
  },
  43: function newOccupant(back,changed,n){
    const previous=back?[]:[n],carrier=n+changed;
    return measure('Titulaire déjà présent sans interruption',previous.includes(carrier),false,{previous,carrier});
  },
  44: function extinctionRearm(back,ended,n){
    const attempts=back?[n]:[],busyUntil=ended?n:n+1;
    return compare('Entrées après extinction',attempts.filter(t=>t>=busyUntil).length,'>',0,{attempts,busyUntil});
  },
  45: function departureWear(back,breaks,n){
    const terrain=range(n+1);if(back&&breaks)terrain.pop();
    return compare('Appui sollicité',n,'∈',terrain);
  },
  46: function inhibitoryTrip(back,inhibitor,n){
    const traversed=back?range(n):[],inhibits=inhibitor?[n-1]:[];
    return measure('Inhibiteurs rencontrés',traversed.filter(x=>inhibits.includes(x)),[],traversed);
  },
  47: function firstReturnCredit(back,marked,n){
    const credits=new Set(marked?[n]:[]),previous=credits.size;
    if(back)credits.add(n);
    return measure('Crédits de réactivation nouveaux',credits.size-previous,1,[...credits]);
  },
  48: function reassignRole(back,shared,n){
    const present=[n];if(shared)present.push(n+1);
    if(back)present.shift();
    return measure('Occupants conservant encore le rôle',present.length,0,present);
  },
  49: function auxiliaryRefill(back,station,n){
    const path=back?[0,n,0]:[0],supplies=station?[n]:[];
    return compare('Recharges sur le trajet',path.filter(x=>supplies.includes(x)).length,'>',0,path);
  },
  50: function returnToggle(back,high,n){
    const path=back?[n,0]:[0],result=run(high,path,(v,x,i)=>i&&x===0?1-v:v);
    return measure('État après les entrées nouvelles',result.last,1,result.states);
  },
  51: function effectOverlap(sameTime,persist,n){
    const ends=persist?n+1:1,second=sameTime?0:n;
    return compare('Date du second effet',second,'<',ends);
  },
  52: function competingClaims(sameTime,exclusive,n){
    const requests=[[0,n],[sameTime?0:1,exclusive?n:n+1]];
    return compare('Réservations simultanées',requests[0],'≠',requests[1]);
  },
  53: function simultaneousCrossing(sameTime,cross,n){
    const horizontal=range(2*n+1).map(t=>[t,t,n]);
    const vertical=range(2*n+1).map(t=>[t+(sameTime?0:1),cross?n:3*n,t]);
    const collisions=horizontal.filter(p=>vertical.some(q=>same(p,q)));
    return compare('Rencontres datées',collisions.length,'>',0,collisions);
  },
  54: function releaseSnapshot(sameTime,occupied,n){
    const initial=occupied?[n]:[],released=initial.filter(t=>t!==n);
    const checked=sameTime?initial:released;
    return measure('Place encore occupée à l’admission',checked.includes(n),false,{initial,checked});
  },
  55: function continuousService(a,b,n,settings){
    const t=handover(a,b,settings);
    return measure('Service sans interruption',t.log.map(x=>x.right),t.log.map(()=>true),
      {occupations:t.log.map(x=>x.occupants),actifAuTerme:t.atEnd});
  },
  56: function concurrentPriority(sameTime,different,n){
    const requests=[[0,n],[sameTime?0:1,n+different]];
    const first=requests.filter(([t])=>t===0),high=Math.max(...first.map(t=>t[1]));
    return measure('Meilleures demandes à égalité',first.filter(t=>t[1]===high).length,1,requests);
  },
  57: function simultaneousPayment(sameTime,transfer,n){
    const arrival=transfer?(sameTime?0:1):null,due=0;
    const contribution=arrival!==null&&arrival<=due?n:0;
    return compare('Apport reçu avant exigibilité',contribution,'>=',n,{arrival,due});
  },
  58: function neutralizedThreshold(sameTime,opposed,n){
    const changes=[n,opposed?-n:n],batches=sameTime?[sum(changes)]:changes;
    const readings=run(0,batches,(s,x)=>s+x).states;
    return compare('Plus haut niveau enregistré',Math.max(...readings),'>=',n,readings);
  },
  59: function groupedObservation(sameTime,after,n){
    const times=[0,sameTime?0:n],batches=after?[times]:Array.from(groupBy(times,t=>t).values());
    return measure('Réalisations comptées',batches.length,1,batches);
  },
  60: function causalLagOrder(sameTime,delayed,n){
    const times=[0,(sameTime?0:n)+delayed*n];
    return compare('Intervalle causal',times[1]-times[0],'>',0,times);
  },
  61: function ephemeralProof(late,record,n){
    const visible=record?range(n+1):[0];
    return compare('Date de lecture',late*n,'∈',visible);
  },
  62: function thirdPartyAck(late,viaThird,n){
    const path=viaThird?[[0,1,n-1],[1,n,1]]:[[0,n,0]];
    return compare('Délai de confirmation',route(path,0,n).cost,'<=',late*n,path);
  },
  63: function deferredCharge(late,bill,n){
    const debts=bill?[[n,1]]:[],due=sum(debts.filter(([t])=>t<=late*n).map(t=>t[1]));
    return compare('Réserve au relevé',n-due,'>=',n,debts);
  },
  64: function remoteDisplay(late,remote,n){
    const updates=[[0,0],[remote?n:0,n]];
    return measure('Dernier état affiché',updates.filter(([t])=>t<=late*n).at(-1)[1],n,updates);
  },
  65: function automaticDefense(late,counter,n){
    const replies=counter?[[n,-n]]:[];
    const active=replies.filter(([t])=>t<=late*n);
    return compare('Crédit après les répliques',n+sum(active.map(t=>t[1])),'>',0,replies);
  },
  66: function stationaryCover(late,cover,n){
    const observer=[0,n],subject=[n,n],occluder=cover?[late?1:0,n+1-late]:[1,0];
    return measure('Occultation sur la ligne de vue',occluder[1]===observer[1]&&occluder[0]>0&&occluder[0]<subject[0],false,{observer,subject,occluder});
  },
  67: function twoPulses(late,aftershock,n){
    const pulses=aftershock?[0,n]:[0];
    return measure('Impulsions déjà détectées',pulses.filter(t=>t<=late*n).length,2,pulses);
  },
  68: function samplingPhase(late,negative,n){
    const initial=negative?-n:n,time=late*n,phase=Math.floor(time/n);
    return compare('Amplitude signée au contrôle',initial*(phase%2?-1:1),'>',0,{initial,time});
  },
  69: function batchedRights(late,grouped,n){
    const dates=grouped?[0,n]:[0];
    return compare('Entrée en vigueur du dernier droit',Math.max(...dates),'<=',late*n,dates);
  },
  70: function earlyVerdict(late,delayed,n){
    const creditUntil=n,checks=[late*n,delayed*n];
    return compare('Date où la lecture et le verdict sont prêts',Math.max(...checks),'<',creditUntil,checks);
  },
  71: function sourceRecovery(burst,alternate,n){
    const events=range(4).map(i=>[alternate?i%2:0,burst?Math.floor(i/2)*2*n+i%2:i*n]);
    const gaps=Array.from(groupBy(events,t=>t[0]).values()).flatMap(xs=>xs.slice(1).map((t,i)=>t[1]-xs[i][1]));
    return compare('Délai minimal entre sollicitations',Math.min(...gaps),'>=',n,events);
  },
  72: function receiverWindow(burst,narrow,n){
    const emissions=burst?[n,n+1]:[0,2*n],window=narrow?[n]:range(2*n+1);
    return compare('Impulsions reçues',emissions.filter(t=>window.includes(t)).length,'>',0,emissions);
  },
  73: function burstThreshold(burst,buffer,n){
    const times=burst?[n,n]:[0,n],counts=Array.from(frequencies(times).values());
    const delivered=run(0,counts,(v,x)=>buffer?v+x:x);
    return compare('Débit disponible au maximum',Math.max(...delivered.states),'>=',2,counts);
  },
  74: function sampledBursts(burst,fixed,n){
    const times=burst?[0,1]:[0,n],period=fixed?n:1;
    const bins=times.map(t=>Math.floor(t/period));
    return measure('Relevés séparés',unique(bins).length,times.length,{times,bins});
  },
  75: function clockCollision(burst,drift,n){
    const times=burst?[n,n]:[0,n],arrivals=times.map((t,i)=>t+drift*i);
    return measure('Collisions',arrivals.length-unique(arrivals).length,0,arrivals);
  },
  76: function decimatedSignal(burst,everyOther,n){
    const sequence=burst?[n,1,0]:[0,n,1],received=sequence.filter((_,i)=>!everyOther||i%2===0);
    return compare('Composante utile',n,'∈',received,sequence);
  },
  77: function transportPhase(burst,unequal,n){
    const departures=burst?[0,0]:[0,n],durations=[n+unequal*n,n];
    const arrival=add(departures,durations);
    return measure('Écart à l’arrivée',Math.abs(arrival[0]-arrival[1]),0,{departures,durations});
  },
  78: function interruptedStream(burst,interrupt,n){
    const packets=burst?[0,1]:[0,n],end=interrupt?n:2*n;
    return compare('Dernière émission',Math.max(...packets),'<',end,packets);
  },
  79: function receiverQueue(burst,busy,n){
    const arrivals=burst?[n,n+1]:[0,2*n],occupiedFrom=busy?0:n;
    const finish=run(0,arrivals,(next,at)=>{
      const slot=Math.max(next,at);
      const start=slot>=occupiedFrom&&slot<occupiedFrom+n?occupiedFrom+n:slot;
      return start+1;
    });
    const delay=arrivals.map((t,i)=>finish.states[i+1]-1-t);
    return measure('Attente maximale',Math.max(...delay),0,{arrivals,occupiedFrom,delay});
  },
  80: function peakConsumption(burst,peak,n){
    const loads=burst?[2*n,0]:[n,n],limit=peak?n:2*n;
    return compare('Consommation sous la limite active',peak?Math.max(...loads):sum(loads),'<=',limit,loads);
  },
  81: function tracePersistence(restored,durable,n){
    const observer=durable?[n]:[],local=restored?[]:[n];
    return compare('Trace disponible',n,'∈',unique(observer.concat(local)),{observer,local});
  },
  82: function unchangedExpiration(restored,elapsed,n){
    const deadline=n,attempt=restored&&elapsed?n:1;
    return compare('Date de la réutilisation',attempt,'<',deadline);
  },
  83: function restartRecharge(restored,empty,n){
    const current=empty?0:n,bank=restored?n:current;
    return compare('Charge au prochain usage',bank,'>=',n,{current});
  },
  84: function rollbackDependency(restored,related,n){
    const causes=related?[[0,n]]:[[1,n]],removed=restored?closure([0],x=>neighbors(causes,x)):[];
    return measure('Effet utile touché par l’annulation',removed.includes(n),false,{removed,causes});
  },
  85: function beneficiaryCooldown(restored,other,n){
    const last=n,previous=restored?[last]:[],claim=n+other;
    return measure('Bénéficiaire encore exclu',previous.includes(claim),false,{previous,claim});
  },
  86: function loadTrigger(restored,credit,n){
    const stored=credit?[n]:[],triggered=restored?stored.slice():[];
    return compare('Effet émis au chargement',n,'∈',triggered,stored);
  },
  87: function recoveryOrigin(restored,different,n){
    const entry=restored?[0,different]:[0,0],delta=[n,0];
    return measure('Arrivée après reprise de la trajectoire',add(entry,delta),[n,0],entry);
  },
  88: function completionReceipt(restored,proof,n){
    const receipts=proof?[n]:[],paid=restored?receipts:[n];
    return compare('Obligation acquittée reconnue',n,'∈',paid,receipts);
  },
  89: function removedQueue(restored,pending,n){
    const completed=pending?[]:[n],scheduled=pending?[n]:[];
    if(!restored)completed.push(...scheduled);
    return compare('Effet parvenu à terme',n,'∈',completed,scheduled);
  },
  90: function inheritedDebt(restored,debt,n){
    const balance=n+1,price=1,liabilities=restored&&debt?[1]:[];
    return compare('Solde après première opération',balance-price-sum(liabilities),'>=',n,{price,liabilities});
  },
  91: function lossBeforeVerdict(later,destructive,n){
    const changes=destructive?[[n,-1]]:[],applied=changes.filter(([t])=>t<=later*n);
    return measure('Niveau au contrôle',n+sum(applied.map(t=>t[1])),n,changes);
  },
  92: function contributionInTransit(later,transit,n){
    const deliveries=[[0,n-1],[transit?n:0,1]];
    return measure('Quantité livrée avant vérification',sum(deliveries.filter(t=>t[0]<=later*n).map(t=>t[1])),n,deliveries);
  },
  93: function clearBeforeCredit(later,vacate,n){
    const occupants=later?[]:[n],forbidden=vacate?[n]:[];
    return measure('Occupants faisant obstacle au crédit',occupants.filter(x=>forbidden.includes(x)),[],occupants);
  },
  94: function temporaryExcess(later,over,n){
    const ledger=run(n,[over,0-over],(v,x)=>v+x);
    return compare('Valeur à la date de vérification',ledger.states[1+later],'<=',n,ledger.states);
  },
  95: function deferredDebit(later,committed,n){
    const initial=committed?n:n+1,debits=[[n,1]];
    return compare('Réserve au verdict',initial-sum(debits.filter(([t])=>t<=later*n).map(t=>t[1])),'>=',n,{initial,debits});
  },
  96: function participantCatchup(later,delayed,n){
    const arrival=[0,n*delayed],check=n*later;
    return measure('Participants présents à la lecture',arrival.filter(t=>t<=check).length,2,{arrival,check});
  },
  97: function expiredAtControl(later,short,n){
    const expires=short?n:n+1;
    return compare('Heure de la validation',n*later,'<',expires);
  },
  98: function twoObservations(later,first,n){
    const samples=first?[]:[n];samples.push(n);
    if(later)samples.push(n);
    return measure('Dernières lectures concordantes',samples.slice(-2),[n,n],samples);
  },
  99: function irreversibleClosure(later,closed,n){
    const end=closed?0:n,now=later*n;
    return compare('Instant de clôture définitive',end,'<=',now);
  },
  100: function collectiveReview(later,shared,n){
    const votes=[[0,1]];if(shared)votes.push([n,-1]);
    const considered=votes.filter(([t])=>t<=later*n);
    return compare('Solde favorable après arbitrage',sum(considered.map(t=>t[1])),'>',0,votes);
  },
};
