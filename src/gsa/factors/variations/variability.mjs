import {range,sum,unique,same,turns,measure,compare,unambiguous,manhattan,add,
  subtract,rotate,route,neighbors,closure,run} from './core.mjs';

const orient=(n,turn)=>rotate([n,0],turn).map(x=>x||0);

export const variability={
  1: function rankedReach(far,promoted,n){
    const clearance=[n,n+1],distance=n+far;
    return compare('Distance demandée',distance,'<=',clearance[promoted],clearance);
  },
  2: function distanceExpense(far,rich,n){
    const path=range(n+far),cost=sum(path.map(()=>2)),stock=2*(n+rich);
    return compare('Dépense du trajet',cost,'<=',stock,path);
  },
  3: function reachScreen(far,barrier,n){
    const ray=range(n+1+far),screen=barrier?[n+1]:[];
    return measure('Intersections avec l’écran',ray.filter(x=>screen.includes(x)),[],ray);
  },
  4: function angularFocus(far,focused,n){
    const energy=2*n,directions=focused?1:2;
    return compare('Effort vers la cible',energy/directions,'>=',n+far,{energy,directions});
  },
  5: function clippedInfluence(far,edge,n){
    const center=edge?n:0,extent=range(2*n+1),target=center+n+far;
    return compare('Point visé dans la zone effective',target,'∈',extent.filter(x=>Math.abs(x-center)<=n+1),{center});
  },
  6: function linkDistance(far,express,n){
    const edges=range(n+1).map(i=>[i,i+1]);
    if(express)edges.push([0,n+1]);
    const path=route(edges,0,n+far);
    return compare('Distance dans le réseau',path.cost,'<=',n,path.steps);
  },
  7: function chargedReach(far,held,n){
    const ticks=held?n:1,distance=n+far,max=n+Math.floor(ticks/n);
    return compare('Portée chargée',max,'>=',distance,{ticks});
  },
  8: function burdenedRange(far,loaded,n){
    const mass=loaded?n+1:n,limit=n+1-Math.max(0,mass-n);
    return compare('Distance franchissable',limit,'>=',n+far,{mass});
  },
  9: function alignedReach(far,exact,n){
    const point=[n+far,1-exact],allowed=point[1]===0?n+1:n;
    return compare('Longueur axiale de la trajectoire',point[0],'<=',allowed,point);
  },
  10: function historicReach(far,previous,n){
    const history=[n,n+previous],radius=history.at(-1);
    return compare('Étendue héritée',radius,'>=',n+far,history);
  },
  11: function startupHysteresis(high,stopped,n){
    const thresholds={start:2*n,hold:n},setting=n*(1+high);
    return compare('Réglage appliqué',setting,'>=',stopped?thresholds.start:thresholds.hold,thresholds);
  },
  12: function receiverOverload(high,limited,n){
    const response=2*(1+high)*n,capacity=limited?3*n:4*n;
    return compare('Énergie à absorber',response,'<=',capacity);
  },
  13: function compensatingGain(high,weak,n){
    const setting=n*(1+high),gain=weak?1:2;
    return measure('Amplitude amplifiée',setting*gain,2*n,{setting,gain});
  },
  14: function cumulativeSetting(high,repeat,n){
    const impulses=range(1+repeat).map(()=>n*(1+high));
    return compare('Cumul délivré',sum(impulses),'>=',2*n,impulses);
  },
  15: function preciseCorrection(high,wide,n){
    const before=wide?0:n,after=before+n*(1+high);
    return measure('Écart après réglage',2*n-after,0,{before,after});
  },
  16: function sharingGain(high,many,n){
    const beneficiaries=range(many?2*n:n),gain=n*(1+high);
    return compare('Gain entier par bénéficiaire',Math.floor(gain/beneficiaries.length),'>=',1,{gain,count:beneficiaries.length});
  },
  17: function assistedOutput(high,assist,n){
    const inputs=[n*(1+high),assist*n];
    return compare('Production totale',sum(inputs),'>=',2*n,inputs);
  },
  18: function stepSensitivity(high,sudden,n){
    const level=n*(1+high),stages=range(sudden?1:n),slope=level/stages.length;
    return compare('Variation maximale par étape',slope,'>',n,{level,steps:stages.length});
  },
  19: function automaticLimiter(high,limit,n){
    const setting=n*(1+high),regulated=limit&&setting>n?n-1:setting;
    return measure('Réponse régulée',regulated,setting);
  },
  20: function desensitization(high,worn,n){
    const prior=worn?range(n):[],sensitivity=1/(1+prior.length/n);
    return compare('Réponse résiduelle',n*(1+high)*sensitivity,'>=',n,{sensitivity});
  },
  21: function revisedMileage(revise,detour,n){
    const trip=detour?[0,n+1,n]:[0,n],segments=trip.slice(1).map((x,i)=>Math.abs(x-trip[i]));
    return compare('Budget prévu',revise?sum(segments):n,'>=',sum(segments),trip);
  },
  22: function switchingTariff(revise,changed,n){
    const log=[0,changed],invoice=n+unique(log).length-1;
    return measure('Tarif annoncé',n+(revise&&log[0]!==log[1]?1:0),invoice,log);
  },
  23: function sharedFatigue(revise,other,n){
    const uses=other?[[1,n-1]]:[],recent=uses.filter(([,t])=>t>=n-1);
    return measure('Coût estimé de la fatigue',revise?recent.length:0,uses.length,uses);
  },
  24: function borderFee(revise,cross,n){
    const route=range(n+1).map(i=>i+(cross?n:0)),zones=route.map(i=>Math.floor(i/(2*n)));
    const cuts=zones.filter((z,i)=>i&&z!==zones[i-1]);
    return measure('Prix avec péages',n+(revise?cuts.length:0),n+unique(zones).length-1,zones);
  },
  25: function postedCost(revise,posted,n){
    const initial=2*n,hold={amount:n,status:posted?'payé':'réservé'};
    const debit=hold.status==='payé'?hold.amount:0;
    return measure('Solde après levée des réservations',initial-(revise?debit:hold.amount),initial-debit,hold);
  },
  26: function catchupFare(revise,late,n){
    const start=late,deadline=n,options=[{time:n,cost:n},{time:n-1,cost:n+1}];
    const best=Math.min(...options.filter(t=>t.time+start<=deadline).map(t=>t.cost));
    return measure('Prix minimal annoncé',n+(revise?Math.max(0,start+n-deadline):0),best,options);
  },
  27: function netRestitution(revise,refund,n){
    const ledger=refund?[n,-1]:[n],paid=ledger[0];
    return measure('Coût net estimé',revise?sum(ledger):paid,sum(ledger),ledger);
  },
  28: function fundedPrefix(revise,paid,n){
    const stages=range(n),invoiced=revise&&paid?stages.slice(1):stages;
    return measure('Étapes payées deux fois',invoiced.filter(i=>paid&&i===0),[],invoiced);
  },
  29: function noEffectCharge(revise,noop,n){
    const state=[n,noop?n:n+1],base=n;
    return measure('Tarif pour la tentative admise',base+(revise&&state[0]===state[1]?1:0),base+noop,state);
  },
  30: function packetPrice(revise,extra,n){
    const quantity=n*n+extra,estimate=revise?Math.ceil(quantity/n):Math.floor(quantity/n);
    return measure('Lots facturés',estimate,range(quantity).filter(x=>x%n===0).length,{quantity,size:n});
  },
  31: function bodyAxes(local,turned,n){
    const heading=turned?[0,n]:[n,0];
    return measure('Avant proposé',orient(n,local),heading);
  },
  32: function regionAxes(local,other,n){
    const sectors=[[0,[n,0]],[1,[0,n]]],at=other*n+1;
    return measure('Direction locale',orient(n,local),unambiguous(sectors,Math.floor(at/n)),{at});
  },
  33: function entryAxis(local,side,n){
    const origin=side?[0,-n]:[-n,0],inside=[0,0];
    return measure('Normale à la face franchie',orient(n,local),subtract(inside,origin),origin);
  },
  34: function viewportAxis(local,active,n){
    const views=[{axis:[n,0]},{axis:[0,n]}];
    return measure('Axe interprété',orient(n,local),views[active].axis,views);
  },
  35: function lastStepAxis(local,cross,n){
    const path=[[0,0],[n,0],cross?[n,n]:[2*n,0]];
    return measure('Direction de référence',orient(n,local),subtract(path.at(-1),path.at(-2)),path);
  },
  36: function axisTimeout(local,live,n){
    const date=live?n-1:n,active=date<n?1:0;
    return measure('Axe après expiration',orient(n,local),orient(n,active),{date});
  },
  37: function groupOrientation(local,all,n){
    const members=[0,1].slice(0,1+all),direction=orient(n,local);
    const mismatches=members.filter(k=>!same(orient(n,k),direction));
    return measure('Porteurs désorientés',mismatches,[],direction);
  },
  38: function headingDrift(local,drift,n){
    const path=flag=>run([0,0],range(n),(pt,_,i)=>add(pt,orient(1,flag*i))).last;
    return measure('Destination sous les rotations successives',path(local),path(drift));
  },
  39: function landmarkCorrection(local,visible,n){
    const estimated=local?1:0,correction=visible?0-estimated:0;
    return measure('Vecteur physique stabilisé',orient(n,estimated+correction),[n,0],{estimated,correction});
  },
  40: function reflectedPermutation(local,mirror,n){
    const input=[1,n],predicted=local?[n,-1]:input,actual=mirror?[n,1]:input;
    return measure('Image ordonnée des deux composantes',predicted,actual,input);
  },
  41: function roleByContact(move,other,n){
    const locations=turns([n,0],other);
    return measure('Lieu du titulaire désigné',locations[move],n,locations);
  },
  42: function lastInitiator(move,third,n){
    const log=[[0,n-1],[third,n]];
    return measure('Identité du dernier initiateur',move,log.at(-1)[0],log);
  },
  43: function rotatingMandate(move,next,n){
    const round=n+next,roster=range(n);
    return measure('Responsable proposé',roster[move],roster[round%roster.length],{round});
  },
  44: function nearestHolder(move,other,n){
    const homes=turns([[-n,0],[n,1]],other),rangeToPost=homes.map(p=>manhattan(p,[0,0]));
    return measure('Distance du titulaire',rangeToPost[move],Math.min(...rangeToPost),homes);
  },
  45: function exhaustedHolder(move,tired,n){
    const capacity=[n,n],worked=[tired?n:n-1,0],remaining=subtract(capacity,worked);
    return compare('Capacité restante du titulaire',remaining[move],'>',0,remaining);
  },
  46: function collectiveAssent(move,approve,n){
    const delegates=range(n),signatures=approve?delegates:delegates.slice(1);
    const recognized=[0];if(signatures.length===n)recognized.push(1);
    return compare('Mandataire reconnu',move,'∈',recognized,signatures);
  },
  47: function adoptedMember(move,adopted,n){
    const groups=adopted?[[],[n]]:[[n],[]];
    return compare('Membre confié au groupe responsable',n,'∈',groups[move],groups);
  },
  48: function mandateLimit(move,dual,n){
    const roles=[[],[n]];
    roles[move].push(n+1);
    return compare('Mandats simultanés',Math.max(...roles.map(r=>r.length)),'<=',1+dual,roles);
  },
  49: function specialistRank(move,better,n){
    const tests=[n,better?n+1:0];
    return measure('Qualification du titulaire',tests[move],Math.max(...tests),tests);
  },
  50: function reinstatement(move,resume,n){
    const graph=[[0,n]];if(resume)graph.push([n,0]);
    return measure('Reprise par l’ancien titulaire',!!route(graph,move*n,0),true,graph);
  },
  51: function localPeriods(adapt,changed,n){
    const periods=[n,n+changed],interval=adapt?periods[0]*periods[1]:n;
    return measure('Restes de phase',periods.map(k=>interval%k),[0,0],{periods,interval});
  },
  52: function usageRecovery(adapt,slow,n){
    const period=adapt?n+slow:n,dates=range(3).map(i=>i*period);
    const intervals=dates.slice(1).map((t,i)=>t-dates[i]);
    return compare('Temps minimal laissé entre emplois',Math.min(...intervals),'>=',n+slow,dates);
  },
  53: function acceleratedClock(adapt,fast,n){
    const ticks=range(n).map(i=>n-fast*i),plan=range(n).map(i=>adapt?n-fast*i:n);
    const calendar=t=>run(0,t,(x,d)=>x+d).states;
    return measure('Dates de commande',calendar(plan),calendar(ticks));
  },
  54: function alternatingCadence(adapt,long,n){
    const phases=range(4).map(i=>n+long*(i%2?1:-1)),scheduled=adapt?phases.slice():range(4).map(()=>n);
    return measure('Durées entre impulsions',scheduled,phases);
  },
  55: function readerCadence(adapt,slow,n){
    const readers=[n,slow?2*n:n],delays=readers.map(t=>adapt?Math.max(n,t):n);
    return compare('Marge de lecture minimale',Math.min(...subtract(delays,readers)),'>=',0,{delays,readers});
  },
  56: function loopPeriod(adapt,long,n){
    const loop=range(n+long),pulse=adapt?loop.length:n;
    return measure('Position lors de l’impulsion',loop[pulse%loop.length],loop[0],loop);
  },
  57: function serialDelay(adapt,many,n){
    const delays=range(1+many).map(()=>n),check=adapt?sum(delays):n;
    return compare('Arrivée du message',sum(delays),'<=',check,delays);
  },
  58: function safeRate(adapt,sensitive,n){
    const dt=adapt?2:1,dissipation=sensitive?1:2;
    const runup=run(0,range(n),(x)=>Math.max(0,x-dissipation*dt)+2);
    return compare('Charge cumulée maximale',Math.max(...runup.states),'<=',2,runup.states);
  },
  59: function environmentDrag(adapt,drag,n){
    const resistance=range(n).map(i=>i===0?1+drag:1),interval=adapt?n+drag:n;
    return compare('Temps de réaction',sum(resistance),'<=',interval,resistance);
  },
  60: function restartPhase(adapt,reset,n){
    const pre=1,active=reset?0:pre,wait=n-(adapt?active:pre);
    return measure('Phase au premier ordre prévu',(active+wait)%n,0,{active,wait});
  },
  61: function toolBlocksRoute(multi,blocks,n){
    const links=[[0,1],[1,n],[0,n+1],[n+1,n]],tool=blocks?1:n+2;
    const allowed=links.filter(([,v])=>v!==tool),path=route(multi?allowed:links,0,n);
    return measure('Obstacles sur la route prévue',path.steps.filter(x=>x===tool),[],path.steps);
  },
  62: function supportConversion(multi,canConvert,n){
    const source=canConvert?[[n,1]]:[],recognized=multi?neighbors(source,n):[];
    return measure('Ressources reconnues sur le support',recognized,canConvert?[1]:[],source);
  },
  63: function gaugeControl(multi,interactive,n){
    const states=[n,n+interactive],actions=multi&&states[0]!==states[1]?['agir']:[];
    return measure('Commandes identifiées sur le témoin',actions,interactive?['agir']:[],states);
  },
  64: function sharedEndpoint(multi,second,n){
    const completed=[0,n],plan=second?[multi?completed.at(-1):0,n+1]:[];
    return measure('Raccord des deux tâches',!plan.length||plan[0]===n,true,plan);
  },
  65: function retransmittingReceiver(multi,send,n){
    const rules=send?[[0,1],[1,n]]:[[0,1]],observed=closure([0],x=>neighbors(rules,x));
    const planned=multi?observed:[0,...neighbors(rules,0)];
    return measure('Propagation prévue',planned,observed,rules);
  },
  66: function targetLandmark(multi,onlyTarget,n){
    const points=onlyTarget?[]:[[1,0]];if(multi)points.push([n,0]);
    return measure('Directions de référence',Array.from(new Set(points.map(([x])=>Math.sign(x)))),[1],points);
  },
  67: function materialClue(multi,information,n){
    const achieved=multi?['accès',n]:['accès'],required=information?['accès',n]:['accès'];
    return measure('Effets requis ignorés',required.filter(t=>!achieved.includes(t)),[],achieved);
  },
  68: function meetingBoundary(multi,blocked,n){
    const exits=blocked?[[n,0],[0,n+1]]:[[n,n+1]];
    const plan=multi?route(exits,n,n+1).steps:[n+1];
    const trip=run(n,plan,(x,y)=>neighbors(exits,x).includes(y)?y:null);
    return measure('Trajet réalisable après la rencontre',trip.ok,true,{exits,plan});
  },
  69: function triggerLock(multi,repeat,n){
    const history=repeat?[n]:[],expected=history.includes(n)?0:1;
    const predicted=multi?Math.max(0,1-history.length):1;
    return measure('Activations prévues',predicted,expected,history);
  },
  70: function carriedInstrument(multi,required,n){
    const cargo=multi?['objet',n]:['objet'],obligations=required?[n]:[];
    return measure('Matériel oublié à l’arrivée',obligations.filter(t=>!cargo.includes(t)),[],cargo);
  },
  71: function slidingFriction(other,rough,n){
    const loss=[0,rough],path=run(0,range(n),(x,_,i)=>x+Math.max(0,1-i*loss[other]));
    return measure('Distance après dissipation',path.last,n,path.states);
  },
  72: function contactConversion(other,reactive,n){
    const rules=reactive?[[1,n]]:[],produced=neighbors(rules,other);
    return compare('Produit transformé',n,'∈',produced,rules);
  },
  73: function elasticBoundary(other,fast,n){
    const speed=fast?2*n:1,distance=n,elasticity=[0,0.5];
    const rebound=elasticity[other]*Math.max(0,speed-distance);
    return compare('Vitesse de renvoi',rebound,'>',0,{speed,distance});
  },
  74: function markLifetime(other,late,n){
    const end=[2*n,n],date=late*n;
    return compare('Date où la marque est lue',date,'<',end[other],end);
  },
  75: function transmissionOpacity(other,through,n){
    const transmission=[1,0],layers=through?[other]:[];
    const intensity=layers.reduce((v,id)=>v*transmission[id],n);
    return compare('Signal reçu à travers la matière',intensity,'>',0,layers);
  },
  76: function materialFatigue(other,again,n){
    const strength=[2*n,n],impacts=range(1+again).map(()=>n);
    return compare('Chocs cumulés',sum(impacts),'<=',strength[other],impacts);
  },
  77: function conductingBridge(other,bridge,n){
    const links=other?[]:[[0,n]];if(bridge)links.push([0,1],[1,n]);
    return measure('Signal à la face opposée',!!route(links,0,n),true,links);
  },
  78: function volumeErosion(other,rest,n){
    const exposure=rest?n:1,rate=[0,1],lost=Math.floor(exposure*rate[other]/n);
    return measure('Volume utile',n-lost,n,{exposure,lost});
  },
  79: function selectiveFloor(other,kind,n){
    const contact=[[0,n],[1,n+1]];
    return compare('Classe du porteur',n+kind,'∈',neighbors(contact,other),contact);
  },
  80: function surfaceHistory(other,worn,n){
    const wear=[0,worn*n],remaining=n+1-wear[other];
    return compare('Résistance restante',remaining,'>=',n,wear);
  },
  81: function regionalLaw(adapt,mixed,n){
    const territory=range(2*n).map(x=>mixed&&x>=n?1:0);
    const rules=[1,-1],prediction=territory.map(k=>rules[adapt?k:0]);
    return measure('Prévision le long du trajet',prediction,territory.map(k=>1-2*k),territory);
  },
  82: function subgroupLaw(adapt,mixed,n){
    const classes=[0,mixed],sample=[[0,n],[1,n+1]];
    const prediction=classes.map(k=>unambiguous(sample,adapt?k:0));
    return measure('Réponses par classe',prediction,classes.map(k=>n+k),sample);
  },
  83: function modeSwitch(adapt,change,n){
    const events=change?['inverser']:[],mode=run(1,events,x=>-x).last;
    return measure('Réponse après le changement de mode',adapt?n*mode:n,change?-n:n,events);
  },
  84: function lawEpoch(adapt,changed,n){
    const timeline=[[0,1]];if(changed)timeline.push([n,2]);
    const rule=timeline.at(adapt?-1:0)[1];
    return measure('Règle utilisée après la date de changement',rule,timeline.filter(([t])=>t<=n).at(-1)[1],timeline);
  },
  85: function destinationRequirement(adapt,special,n){
    const conditions=[n,n+special],available=n;
    const admitted=conditions.map(v=>v<=available),predicted=conditions.map(x=>(adapt?x:conditions[0])<=available);
    return measure('Accès prédit pour les sorties',predicted,admitted,conditions);
  },
  86: function originLaw(adapt,diverse,n){
    const recipes=[[0,n],[1,n*2]],lots=[0,diverse];
    const forecast=lots.map(source=>unambiguous(recipes,adapt?source:0));
    return measure('Attributs prédits par lot',forecast,lots.map(k=>(k+1)*n),lots);
  },
  87: function revokedLaw(adapt,undo,n){
    const issued=[0,n],active=undo?issued.slice(0,-1):issued;
    const ledger=adapt?active:issued;
    return measure('Règles annulées encore utilisées',ledger.filter(t=>!active.includes(t)),[],ledger);
  },
  88: function channelConvention(adapt,dual,n){
    const channels=[0,dual],packet=channels.map(k=>k?-n:n);
    const decoded=packet.map((x,i)=>channels[i]&&adapt?-x:x);
    return measure('Messages décodés',decoded,[n,n],packet);
  },
  89: function participantCount(adapt,join,n){
    const start=range(n),active=join?[...start,n]:start,allocated=range(adapt?active.length:start.length);
    return measure('Participants sans tâche',active.filter(t=>!allocated.includes(t)),[],allocated);
  },
  90: function spuriousPartition(adapt,noise,n){
    const sample=[n,n+1],repeat=[n,noise?n:n+1],model=adapt?sample:[n,n];
    return measure('Classes prédites au contrôle indépendant',model,repeat,sample);
  },
  91: function depletedDraw(next,exclude,n){
    const population=range(n),drawn=next&&exclude?[0]:[];
    return measure('Population au nouveau tirage',population.filter(t=>!drawn.includes(t)),population,drawn);
  },
  92: function shiftedCycle(next,shift,n){
    const positions=range(n),offset=next?shift:0;
    return measure('Premier rang de la série',turns(positions,offset)[0],positions[0],{offset});
  },
  93: function actorPreference(next,reassigned,n){
    const weights=[[n,1],[1,n]],actor=next?reassigned:0;
    return measure('Poids relatifs des réponses',weights[actor],weights[0],{actor});
  },
  94: function outcomeRefractory(next,inhibit,n){
    const history=next?[n]:[],eligible=inhibit?range(n+1).filter(v=>!history.includes(v)):range(n+1);
    return compare('Réponse encore admissible',n,'∈',eligible,history);
  },
  95: function opponentAdaptation(next,learn,n){
    const exposure=next?[n]:[],responses=learn?exposure.map(t=>-t):[];
    return measure('Réponse au même geste',responses.at(-1)??n,n,exposure);
  },
  96: function samplingCorrelation(next,sameSource,n){
    const previous=next?[n]:[],current=sameSource?n:n+1;
    return measure('Origine déjà observée',previous.includes(current),false,{previous,current});
  },
  97: function latentCarryover(next,carry,n){
    const previousEnd=next?n+1:n,calibration=carry?previousEnd:n;
    return measure('Valeur invisible au départ',calibration,n,{previousEnd});
  },
  98: function measurementJitter(next,edge,n){
    const exact=edge?n:n+1,error=next?-0.25:0.25;
    const reading=exact+error;
    return measure('Classe au seuil',reading>=n,exact>=n,{exact,error,reading});
  },
  99: function selectionBias(next,filtered,n){
    const trials=range(n).map(i=>i>0),logged=next&&filtered?trials.filter(Boolean):trials;
    return measure('Taux estimé sur le relevé',logged.filter(Boolean).length/logged.length,trials.filter(Boolean).length/trials.length,{trials,logged});
  },
  100: function cumulativeDrift(next,drift,n){
    const uses=range(next?n:0),trace=run(0,uses,x=>drift?x+1:0);
    return measure('Décalage accumulé en unités de résolution',Math.floor(trace.last/n),0,trace.states);
  },
};
