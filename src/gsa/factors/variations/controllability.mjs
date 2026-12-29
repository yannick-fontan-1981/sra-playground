import {range,sum,unique,same,measure,compare,unambiguous,add,route,neighbors,
  mutual,closure,subsets,run} from './core.mjs';

export const controllability={
  1: function autonomousPace(act,fast,n){
    const progression=run(act,range(n),(x,t)=>x+(t||fast?1:0));
    return compare('Progression à la date limite',progression.last,'>=',n,progression.states);
  },
  2: function emittedCommand(act,open,n){
    const graph=open?[[0,n]]:[],heard=closure(act?[0]:[],x=>neighbors(graph,x));
    return compare('Sortie du canal activée',n,'∈',heard,graph);
  },
  3: function interruptMotion(act,started,n){
    const speeds=range(n).map(t=>started&&(!act||t===0)?1:0);
    return measure('Progression spontanée sans interruption',sum(speeds),n,speeds);
  },
  4: function independentDeadline(act,due,n){
    const triggers=[due?n:n+1];if(act)triggers.push(1);
    return compare('Première réalisation',Math.min(...triggers),'<=',n,triggers);
  },
  5: function delayedByActivity(act,cost,n){
    const steps=range(n).map(t=>t===0&&act&&cost?'occupé':'libre');
    return measure('Avancées libres',steps.filter(x=>x==='libre').length,n,steps);
  },
  6: function anyActivity(act,peer,n){
    const events=[];if(act)events.push([0,n]);if(peer)events.push([1,n-1]);
    return compare('Interventions dans l’intervalle',events.filter(([,t])=>t<=n).length,'>',0,events);
  },
  7: function causalWindow(act,committed,n){
    const issue=act?[n]:[],commit=committed?n-1:n+1;
    return compare('Ordres avant la décision autonome',issue.filter(t=>t<commit).length,'>',0,{issue,commit});
  },
  8: function sustainedMovement(act,started,n){
    const speeds=run(started*n,range(n),v=>act?v:Math.max(0,v-1));
    return compare('Vitesse restante',speeds.last,'>',0,speeds.states);
  },
  9: function timeoutSelection(act,automatic,n){
    const choices=act?[[n-1,n+1]]:[];
    if(!choices.length&&automatic)choices.push([n,n]);
    return measure('Choix exécuté à échéance',choices.at(-1)?.[1]??null,n,choices);
  },
  10: function coincidentRelay(act,remote,n){
    const signals=[[0,n],[1,n]],active=[act,remote];
    const effects=signals.filter(([x])=>active[x]).map(t=>t[1]);
    return compare('Cible atteinte par un signal',n,'∈',effects,active);
  },
  11: function commandHolder(other,holder,n){
    const controls=[[n,holder]];
    return compare('Destinataire de la commande',other,'∈',neighbors(controls,n),controls);
  },
  12: function coupledMovement(other,linked,n){
    const links=linked?mutual([[0,1]]):[],moved=closure([other],x=>neighbors(links,x));
    return measure('Déplacement du premier participant',moved.includes(0)?n:0,n,moved);
  },
  13: function eligibleMover(other,common,n){
    const edges=[[0,n]];if(common)edges.push([1,n]);
    return measure('Accès du candidat à la cible',!!route(edges,other,n),true,edges);
  },
  14: function actorTurn(other,reply,n){
    const roster=[n,n+1],turn=2*n+reply;
    return measure('Candidat actif',roster[other],roster[turn%roster.length],{turn});
  },
  15: function paletteCommand(other,selected,n){
    const colors=[2*n,3*n],selection=colors[selected];
    return measure('Couleur du participant commandé',colors[other],selection,colors);
  },
  16: function stationaryIndicator(other,report,n){
    const displacement=[n,0],signals=report?[[other,n]]:[];
    const proof=displacement[other]!==0||neighbors(signals,other).length>0;
    return measure('Sélection attestée',proof,true,{displacement,signals});
  },
  17: function maskedResponse(other,hidden,n){
    const reported=[n,n+1];if(hidden)reported.pop();
    return compare('Candidat visible durant la commande',n+other,'∈',reported);
  },
  18: function inheritedControl(other,gone,n){
    const queue=[n,n+1];if(gone)queue.shift();
    return measure('Commande attribuée au premier admissible',n+other,queue[0],queue);
  },
  19: function commandNetwork(other,connected,n){
    const links=[[n,0]];if(connected)links.push([0,1]);
    return measure('Ordre parvenu au destinataire',!!route(links,n,other),true,links);
  },
  20: function governedGroup(other,separate,n){
    const assignments=[[0,n],[1,n+separate]];
    return compare('Groupe du candidat',n,'∈',neighbors(assignments,other),assignments);
  },
  21: function cyclePulse(candidate,all,n){
    const commands=['témoin','candidate'],accepted=all?commands:[];
    const clock=n+accepted.filter(t=>t===commands[candidate]).length;
    return compare('Compteur après émission',clock,'>',n,{accepted,action:commands[candidate]});
  },
  22: function blockedCommand(candidate,free,n){
    const obstacles=free?[]:[n],request=candidate?n:0;
    const result=obstacles.includes(request)?0:request;
    return measure('Déplacement exécuté',result,n,{request,obstacles});
  },
  23: function targetFunction(candidate,role,n){
    const targets=[{look:n,role:0},{look:n,role}],active=targets[candidate];
    return measure('Fonction déclenchée par le contact',active.role,1,targets);
  },
  24: function debitTrigger(candidate,threshold,n){
    const cost=[1,1],before=threshold?n-1:n-2;
    return compare('Dépense cumulée',before+cost[candidate],'>=',n,{before,cost});
  },
  25: function countedRefusal(candidate,count,n){
    const approved=!!candidate,log=approved||count?[{at:n,approved}]:[];
    return measure('Tentatives comptées',log.length,1,log);
  },
  26: function pendingSelection(candidate,pending,n){
    const queue=pending?[n]:[],confirmed=candidate?queue.splice(0):[];
    return compare('Sélection confirmée',n,'∈',confirmed,queue);
  },
  27: function activeControlProbe(candidate,relay,n){
    const edges=[[1,n]];if(relay)edges.push([0,1]);
    const path=route(edges,candidate,n);
    return measure('Effet direct ou transmis',path?.state??null,n,edges);
  },
  28: function commandRearming(candidate,ready,n){
    const refractoryUntil=ready?n:n+1,requests=candidate?[n]:[];
    return compare('Commandes après réarmement',requests.filter(t=>t>=refractoryUntil).length,'>',0,{requests,refractoryUntil});
  },
  29: function pendingDefault(candidate,expired,n){
    const options=[0,n],confirmed=expired?null:options[candidate],fallback=n;
    return measure('Choix validé à la clôture',confirmed??fallback,n,{confirmed,fallback});
  },
  30: function equivalentDisplacements(candidate,distinct,n){
    const responses=[distinct?0:n,n],positions=[1,1+responses[candidate]];
    return measure('Déplacement net du porteur',positions[1]-positions[0],n,positions);
  },
  31: function proportionalResponse(high,far,n){
    const requested=far?2*n:n,force=1+high;
    return measure('Course à réponse linéaire',n*force,requested,{force});
  },
  32: function inputDeadZone(high,blind,n){
    const magnitude=n*(1+high),limit=blind?n+1:n;
    return compare('Signal hors de la zone morte',magnitude,'>=',limit);
  },
  33: function harmfulOvershoot(high,lose,n){
    const path=range(n*(1+high)).map(x=>x+1),credit=lose?[path.at(-1)]:path;
    return compare('Point encore crédité',n,'∈',credit,path);
  },
  34: function impulseDuration(high,held,n){
    const load=n*(1+high),duration=1+held;
    return compare('Impulsion cumulée',duration*load,'>=',2*n,{duration,load});
  },
  35: function amplitudeBand(high,next,n){
    const signal=high?n+1:n,unit=next?n+1:n+2;
    return compare('Tranche de la commande',Math.floor(signal/unit),'>',0,{signal,unit});
  },
  36: function nonlinearBreakout(high,hard,n){
    const velocity=1+high,energy=n*velocity**2,resistance=hard?2*n:n;
    return compare('Énergie transmise',energy,'>=',resistance,{velocity});
  },
  37: function safeSaturation(high,limited,n){
    const amplitude=n*(1+high),actual=limited?Math.min(n,amplitude):amplitude;
    return compare('Réponse effective',actual,'<=',n,{amplitude});
  },
  38: function opposingForce(high,opposed,n){
    const forces=[n*(1+high),opposed?-n:0];
    return compare('Résultante selon l’ordre',sum(forces),'>',0,forces);
  },
  39: function repeatMagnitude(high,multiple,n){
    const positions=run(0,range(n*(1+high)),p=>p+1);
    return compare('Pas exécutés',positions.states.length-1,'>=',multiple?2*n:n,positions.states);
  },
  40: function brokenControl(high,fragile,n){
    const load=n*(1+high),strength=fragile?n:2*n;
    return compare('Tension maximale',load,'<=',strength);
  },
  41: function fullMediation(live,sent,n){
    const line=live?[[0,1],[1,n]]:[[0,1]],initial=sent?[0]:[];
    return compare('Destinataire de l’ordre',n,'∈',closure(initial,x=>neighbors(line,x)),line);
  },
  42: function bypassPath(live,direct,n){
    const edges=live?[[0,1],[1,n]]:[];
    if(direct)edges.push([0,n]);
    return measure('Chemin de commande',!!route(edges,0,n),true,edges);
  },
  43: function inhibitoryRelay(live,opposed,n){
    const messages=[n],queued=opposed?[-n]:[];
    if(live)messages.push(...queued);
    return compare('Ordre net à la réception',sum(messages),'>',0,messages);
  },
  44: function mediatorAlignment(live,onPath,n){
    const path=range(n+1).map(x=>[x,0]),bridges=live?[[1,1-onPath]]:[];
    return compare('Intermédiaires interceptant le signal',bridges.filter(t=>path.some(p=>same(p,t))).length,'>',0,bridges);
  },
  45: function channelTranslation(live,translated,n){
    const translation=[[0,n]],arrived=live?unambiguous(translation,0):0;
    return measure('Canal après transmission',arrived,translated?n:0,translation);
  },
  46: function disposableRelay(live,used,n){
    const remaining=live?[n]:[];if(used)remaining.pop();
    return compare('Relais encore utilisable',n,'∈',remaining);
  },
  47: function relayReserve(live,charged,n){
    const energy=charged?n:0,commands=live?[n]:[];
    const release=sum(commands.filter(cost=>cost<=energy));
    return measure('Énergie relâchée',release,n,{energy,commands});
  },
  48: function relayRouter(live,changed,n){
    const destinations=[[0,n],[1,n+1]];
    return measure('Adresse choisie par l’aiguillage',unambiguous(destinations,live),n+changed,destinations);
  },
  49: function controlFeedback(live,loop,n){
    const links=[[0,n]];if(loop)links.push([n,1]);if(live)links.push([1,0]);
    const echo=route(links,n,0);
    return measure('Nombre d’ordres à la première réinjection',1+Number(!!echo),1,links);
  },
  50: function competingSource(live,independent,n){
    const supplies=live?[[1,n]]:[];
    if(independent)supplies.push([0,n]);
    return compare('Voies actives vers la cible',supplies.filter(([,v])=>v===n).length,'>',0,supplies);
  },
  51: function queuedWhileBusy(later,memory,n){
    const input={t:later?n:0,order:n+1},queue=memory?[input]:[];
    const actions=input.t>=n?[input]:queue;
    return compare('Ordre exécuté après reprise',input.order,'∈',actions.map(t=>t.order),input);
  },
  52: function interruptRight(later,allowed,n){
    const release=allowed?0:n,pressed=later?n:0;
    return compare('Prise de contrôle demandée',pressed,'>=',release);
  },
  53: function fleetingTarget(later,vanish,n){
    const availableUntil=vanish?n:n+1;
    return compare('Instant de la commande',later*n,'<',availableUntil);
  },
  54: function restoredByNotice(later,signal,n){
    const notices=signal?[n]:[],issued=later?n:0;
    return compare('Signaux de restitution reçus',notices.filter(t=>t<=issued).length,'>',0,notices);
  },
  55: function partialAxisControl(later,free,n){
    const blockedUntil=[free?0:n,n],request=[1,0];
    const actual=request.map((x,i)=>later*n>=blockedUntil[i]?x:0);
    return measure('Axes ayant répondu',actual,request,blockedUntil);
  },
  56: function fadingReserve(later,spent,n){
    const debits=spent?[n]:[],balance=n-debits.filter(t=>t<=later*n).length;
    return compare('Réserve à la commande',balance,'>=',n,debits);
  },
  57: function newControlHolder(later,transfer,n){
    const events=[[0,0]];if(transfer)events.push([n,1]);
    return measure('Titulaire au moment de l’ordre',events.filter(([t])=>t<=later*n).at(-1)[1],0,events);
  },
  58: function lastInputWins(later,competing,n){
    const orders=[[later?n+1:0,'choisi']];
    if(competing)orders.push([n,'concurrent']);
    const last=orders.sort((a,b)=>a[0]-b[0]).at(-1);
    return measure('Ordre retenu à la reprise',last[1],'choisi',orders);
  },
  59: function animationBuffer(later,many,n){
    const commands=range(n),capacity=many?n:1;
    const executed=later?commands.slice():commands.slice(-capacity);
    return measure('Entrées exécutées',executed,commands,{capacity});
  },
  60: function defensivePreemption(later,threat,n){
    const damageAt=threat?n-1:n+1,commandAt=later?n:0;
    return compare('Date de protection',commandAt,'<',damageAt);
  },
  61: function groupUnison(collective,opposite,n){
    const options=[[n,n],[-n,-n]];
    if(!collective)options.push([n,-n],[-n,n]);
    return compare('Mouvements demandés',[n,opposite?-n:n],'∈',options);
  },
  62: function blockingFreedom(collective,stop,n){
    const destinations=[n,n+1],limits=stop?[n+1]:[],commands=collective?[1,1]:[1,0];
    const motion=destinations.map((t,i)=>limits.includes(t)?0:commands[i]);
    return measure('Mobilité obtenue',motion,[1,0],{commands,limits});
  },
  63: function opposedFrames(collective,invert,n){
    const frame=[1,invert?-1:1],desired=[n,-n];
    const orders=collective?[n,n]:desired.map((x,i)=>x*frame[i]);
    return measure('Mouvements dans le monde',orders.map((x,i)=>x*frame[i]),desired,{frame,orders});
  },
  64: function disengagedGrip(collective,release,n){
    const connected=release?[0]:[0,1],addresses=collective?[0,1]:[0];
    return measure('Prises transmettant l’effort',connected.filter(t=>addresses.includes(t)),[0],{force:n,addresses});
  },
  65: function selectiveCommand(collective,immune,n){
    const receptors=[n,immune?n+1:n],addressed=collective?[0,1]:[0];
    return measure('Destinataires sensibles',addressed.filter(t=>receptors[t]===n),[0],receptors);
  },
  66: function commandSynchrony(collective,strict,n){
    const effects=[n,collective?n:n+1];
    return compare('Écart entre effets',Math.abs(effects[1]-effects[0]),'<=',strict?0:1,effects);
  },
  67: function commandEconomy(collective,tight,n){
    const groups=collective?[[0,n]]:[[0],[n]];
    return compare('Émissions nécessaires',groups.length,'<=',tight?1:2,groups);
  },
  68: function recipientEditing(collective,editable,n){
    const members=[0,n];if(editable)members.pop();
    return measure('Bénéficiaires effectifs',collective?members:[0],[0],members);
  },
  69: function neighboringCascade(collective,coupled,n){
    const first=n,relayed=coupled?first:0,direct=collective?n:n-relayed;
    return measure('Mouvements après cascade',[first,direct+relayed],[n,n],{direct,relayed});
  },
  70: function influenceOverlap(collective,overlap,n){
    const fields=[[0,1],[overlap?1:n,n+1]],deliveries=fields.flat();
    const received=collective?deliveries:unique(deliveries);
    return measure('Livraisons surnuméraires',received.length-unique(received).length,0,fields);
  },
  71: function driftCorrection(correct,side,n){
    const path=run([0,0],range(n),([x,y])=>[x+1,y+side-(correct?side+y:0)]);
    return measure('Arrivée avec dérive',path.last,[n,0],path.states);
  },
  72: function unforeseenShift(correct,shift,n){
    const expected=n,observed=n+shift,command=2*n-(correct?observed:expected);
    return measure('Position après la commande',observed+command,2*n,{observed,command});
  },
  73: function staleFeedback(correct,late,n){
    const actual=[0,n],read=actual[late?0:1],plan=correct?2*n-read:n;
    return measure('Résultat sur la position courante',actual[1]+plan,2*n,{read,plan});
  },
  74: function coarseCorrection(correct,small,n){
    const step=3*n,error=small?1:step+1,residual=error-(correct?step:0);
    return compare('Erreur après commande minimale',Math.abs(residual),'<=',1,{error,step});
  },
  75: function commonDrift(correct,together,n){
    const target=n+together,position=1,move=n-(correct?position:0);
    return measure('Écart relatif résiduel',target-position-move,0,{position,target,move});
  },
  76: function finalActionReserve(correct,tight,n){
    const stock=tight?n:n+1,adjust=correct?1:0;
    return compare('Crédit libre pour conclure',stock-adjust,'>=',n,{stock,adjust});
  },
  77: function feedbackPolarity(correct,inverted,n){
    const error=n,reading=inverted?-error:error,act=correct?reading:0;
    return measure('Erreur résiduelle',error-act,0,{reading,act});
  },
  78: function correctionLimit(correct,excess,n){
    const missing=n+excess,orders=correct?[Math.min(n,missing)]:[n,...excess?[1]:[]];
    return measure('Effort compensé',sum(orders),missing,orders);
  },
  79: function residualRevision(correct,changed,n){
    const gain=changed?2:1,probe=n*gain,estimate=correct?probe/n:1;
    const act=2*n/estimate;
    return measure('Réponse après lecture du résidu',act*gain,2*n,{probe,estimate,act});
  },
  80: function predictiveCue(correct,warning,n){
    const events=warning?[[n-1,'alerte'],[n,'choc']]:[[n,'choc'],[n+1,'trace']];
    const signals=correct?events.filter(t=>t[1]!=='choc').map(t=>t[0]):[];
    return compare('Corrections avant perturbation',signals.filter(t=>t<n).length,'>',0,events);
  },
  81: function recoveryRoute(reserve,closed,n){
    const graph=[[1,0]];
    if(!closed)graph.push([n,0]);if(reserve)graph.push([n,1]);
    return measure('Issues sans retour',[1,n].filter(x=>!route(graph,x,0)),[],graph);
  },
  82: function reverseBranch(reserve,bad,n){
    const outcomes=bad?[n,-n]:[n],undo=reserve?[-n]:[];
    return measure('Résultats indésirables irréparables',outcomes.filter(t=>t<0&&!undo.includes(t)),[],undo);
  },
  83: function referenceGuard(reserve,react,n){
    const disturbance=react?[1]:[],applied=reserve?[]:disturbance;
    return measure('Témoin avant la lecture',n+sum(applied),n,disturbance);
  },
  84: function spareBridge(reserve,critical,n){
    const supports=critical?[n]:[n,1];if(reserve)supports.push(n+1);
    const after=supports.filter(t=>t!==n);
    return compare('Appuis après la sonde',after.length,'>=',1,supports);
  },
  85: function preservePositive(reserve,only,n){
    const records=only?[n]:[n,n+1],backup=reserve?records.slice(0,1):[];
    records.shift();
    return compare('Références positives conservées',records.concat(backup).length,'>',0,{records,backup});
  },
  86: function memoryBeforeRollback(reserve,loss,n){
    const record=reserve?[n]:[],restored=loss?[]:[n];
    return compare('Lecture encore disponible après retour',n,'∈',record.concat(restored),{record,restored});
  },
  87: function rescueTiming(reserve,narrow,n){
    const duration=reserve?n-1:n,restoreTime=1,deadline=narrow?n:n+1;
    return compare('Date de fin de la correction',duration+restoreTime,'<=',deadline,{duration,restoreTime});
  },
  88: function escapeBeforeLoop(reserve,lock,n){
    const actions=lock?[]:[[n,0]];if(reserve)actions.push([n,1],[1,0]);
    return measure('Sortie encore atteignable',!!route(actions,n,0),true,actions);
  },
  89: function rescuePrice(reserve,expensive,n){
    const budget=n,options=reserve?[expensive?1:0]:[];
    return compare('Budget net après précaution',budget-sum(options),'>=',n,options);
  },
  90: function secondReference(reserve,disturb,n){
    const initial=n,after=initial+disturb,retest=reserve?initial:after;
    return measure('État de départ de la contre-épreuve',retest,initial,{after});
  },
  91: function indirectVariable(chain,hidden,n){
    const actions=hidden?[]:[[0,n]];if(chain)actions.push([0,1],[1,n]);
    return measure('Variable atteignable',!!route(actions,0,n),true,actions);
  },
  92: function invariantBreaking(chain,breakIt,n){
    const motion=chain&&breakIt?[[n,n],[0,-n]]:[[n,n]],state=motion.reduce(add,[0,0]);
    return measure('Écart entre les composantes',state[0]-state[1],breakIt?n:0,motion);
  },
  93: function independentAxes(chain,two,n){
    const vectors=chain?[[n,0],[0,n]]:[[n,0]];
    const attainable=subsets(vectors).map(chosen=>chosen.reduce(add,[0,0]));
    return compare('Déplacement recherché',[n,n*two],'∈',attainable,vectors);
  },
  94: function unlockCommand(chain,locked,n){
    const initial=locked?[0]:[0,n],rules=chain?[[0,n]]:[];
    return compare('Commande utile',n,'∈',closure(initial,x=>neighbors(rules,x)),rules);
  },
  95: function detourControl(chain,lost,n){
    const routes=[{cost:1,selected:!lost}];
    if(chain)routes.push({cost:2,selected:true});
    return compare('Trajets conservant la sélection',routes.filter(t=>t.selected&&t.cost<=n).length,'>',0,routes);
  },
  96: function isolatedChange(chain,keep,n){
    const commands=[[n,n]];if(chain&&keep)commands.push([0,-n]);
    const result=commands.reduce(add,[0,0]);
    return measure('Composantes sous contrainte',result.slice(0,1+keep),[n,0].slice(0,1+keep),commands);
  },
  97: function constrainedSequence(chain,forced,n){
    const orders=chain?(forced?[[1,0]]:[[0,1],[1,0]]):[[0],[1]];
    const results=orders.map(order=>run(0,order,(v,x)=>x===0?1:v===1?n:null).last);
    return compare('État final réalisable',n,'∈',results,orders);
  },
  98: function forbiddenIntermediate(chain,blocked,n){
    const moves=chain?[1,n-1]:[n],banned=blocked?[1]:[];
    const states=run(0,moves,(x,y)=>x+y).states;
    return measure('Positions interdites traversées',states.filter(t=>banned.includes(t)),[],states);
  },
  99: function jointReachBudget(chain,limited,n){
    const costs=chain?range(n).map(()=>1):[1],balance=limited?1:n;
    return compare('Coût jusqu’à la reprise du contrôle',sum(costs),'<=',balance,costs);
  },
  100: function reusableManeuver(chain,again,n){
    const moves=[[0,n]];if(chain)moves.push([n,0]);
    const demands=again?[n,0,n]:[n];
    const route=run(0,demands,(x,y)=>neighbors(moves,x).includes(y)?y:null);
    return measure('Réalisations contrôlées',route.states.filter(x=>x===n).length,1+again,route.states);
  },
};
