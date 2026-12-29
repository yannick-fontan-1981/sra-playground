import {range,sum,unique,sorted,mod,measure,compare,unambiguous,components,add,
  subtract,bounds,frequencies,groupBy,route,neighbors,mutual,closure,run} from './core.mjs';

const design=(isolate,n)=>isolate?[[n,0],[0,n]]:[[n,n]];

// Q07.033. Compare what was requested with what the shared controls produce.
export function actualSettings(requests,project){
  return requests.map(t=>project(t));
}

export const decomposition={
  1: function separatedOrder(split,contrary,n){
    const sequence=split&&contrary?['doubler','ajouter']:['ajouter','doubler'];
    const action=run(0,sequence,(x,op)=>op==='ajouter'?x+n:x*2);
    return measure('Sortie de la commande dépliée',action.last,2*n,action.states);
  },
  2: function pressureInterval(split,gap,n){
    const pulses=split?[[0,n],[n+gap,2*n+gap]]:[[0,2*n]];
    const coverage=range(pulses.at(-1)[1]).filter(t=>!pulses.some(([lo,hi])=>lo<=t&&t<hi));
    return measure('Interruptions de commande',coverage,[],pulses);
  },
  3: function billedEmissions(split,each,n){
    const batches=split?[[0],[1]]:[[0,1]],fees=each?batches.map(()=>n):[n];
    return measure('Coût des émissions',sum(fees),n,fees);
  },
  4: function reactiveGap(split,react,n){
    const parts=split?[n,n]:[2*n];
    const path=run(0,parts,(x,d,i)=>x+d-(i?react:0));
    return measure('Position après réactions intercalées',path.last,2*n,path.states);
  },
  5: function movingAddress(split,moved,n){
    const addresses=[n,n+moved],targetAtUse=addresses[split];
    return measure('Adresse envoyée',addresses[0],targetAtUse,addresses);
  },
  6: function optionalComponent(split,acquired,n){
    const required=[n,n+1],known=acquired?[n]:[];
    const sequence=split?required.filter(x=>!known.includes(x)):required;
    return compare('Opérations évitées',required.length-sequence.length,'>',0,{known,sequence});
  },
  7: function retainedDirection(split,memory,n){
    const vector=[[n,0],[0,n]],batches=split?vector:[[n,n]];
    const trajectory=run([0,0],batches,(x,y)=>memory?add(x,y):y);
    return measure('Directions présentes à l’arrivée',trajectory.last,[n,n],trajectory.states);
  },
  8: function atomicAccess(split,forbid,n){
    const stages=split?[n,2*n]:[2*n],illegal=forbid?[n]:[];
    return measure('Paliers interdits visités',stages.filter(x=>illegal.includes(x)),[],stages);
  },
  9: function embeddedSelection(split,preselected,n){
    const focus=preselected?n:0,target=split?focus:n;
    return measure('Destinataire effectif',target,n,{focus});
  },
  10: function partialRetraction(split,local,n){
    const log=split?[[n],[n+1]]:[[n,n+1]];
    const preserved=local?log.slice(0,-1).flat():[];
    return measure('Constituants conservés après retrait',preserved,[n],log);
  },
  11: function functionalCore(divide,spread,n){
    const needed=spread?[0,n]:[0],carried=divide?range(n):range(2*n);
    return measure('Composantes fonctionnelles manquantes',needed.filter(x=>!carried.includes(x)),[],carried);
  },
  12: function tetheredFragments(divide,tether,n){
    const joints=divide?[]:[[0,n]];if(tether)joints.push([0,n]);
    return measure('Mouvement transmis au second fragment',!!route(joints,0,n),true,joints);
  },
  13: function complementaryBreak(divide,filed,n){
    const edge=range(n),other=edge.map(x=>n-x);
    if(divide&&filed)other[0]--;
    return measure('Sommes sur la ligne de jonction',unique(add(edge,other)),[n],{edge,other});
  },
  14: function narrowTransport(divide,narrow,n){
    const width=narrow?n:2*n,parts=divide?[n,n]:[2*n];
    return measure('Charge effectivement transportée',sum(parts.filter(t=>t<=width)),2*n,{width,parts});
  },
  15: function functionalCount(divide,pieces,n){
    const fragments=divide?[n,n]:[2*n];
    return measure('Nombre d’unités portées au compte',pieces?fragments.length:sum(fragments)/(2*n),1,fragments);
  },
  16: function loadBearing(divide,strong,n){
    const loads=divide?[n,n]:[2*n,0],capacity=[strong?2*n:n,n];
    return compare('Surcharge maximale',Math.max(...subtract(loads,capacity)),'<=',0,{loads,capacity});
  },
  17: function openedEnvelope(divide,volatile,n){
    const contents=range(n),lost=divide?contents.filter(()=>volatile):[];
    return measure('Quantité conservée',contents.length-lost.length,n,lost);
  },
  18: function fragmentProvenance(divide,borrow,n){
    const assembled=[{id:0,source:n},{id:1,source:divide&&borrow?n+1:n}];
    return measure('Objets d’origine',unique(assembled.map(t=>t.source)).length,1,assembled);
  },
  19: function relativeFreedom(divide,anchor,n){
    const modes=divide?[[n,0],[n,n]]:[[n,n]],wanted=anchor?[n,0]:[n,n];
    return compare('Déplacement conjoint recherché',wanted,'∈',modes);
  },
  20: function cuttingLoss(divide,kerf,n){
    const pieces=divide?[n,n-kerf]:[2*n];
    return compare('Matière utile après coupe',sum(pieces),'>=',2*n,pieces);
  },
  21: function identicalMiddle(local,alias,n){
    const end=n+2,edges=local?[[0,n],[n+alias,end]]:[[0,end]];
    return measure('Connexion sur les identités réelles',!!route(edges,0,end),true,edges);
  },
  22: function directedChain(local,inward,n){
    const edges=local?[[0,1],inward?[n,1]:[1,n]]:[[0,n]];
    return measure('Propagation vers la sortie',!!route(edges,0,n),true,edges);
  },
  23: function concurrentLinks(local,expired,n){
    const intervals=local?[[0,n],[n-1+expired,2*n]]:[[0,2*n]];
    const duration=Math.min(...intervals.map(t=>t[1]))-Math.max(...intervals.map(t=>t[0]));
    return compare('Durée d’existence commune',duration,'>=',1,intervals);
  },
  24: function delayedLink(local,stored,n){
    const cache=stored?[[1,n]]:[],arrived=local?neighbors(cache,1):[n];
    return compare('Message livré au second maillon',n,'∈',arrived,cache);
  },
  25: function perHopLimit(local,bounded,n){
    const jumps=local?[n,n]:[2*n],radius=bounded?n:2*n;
    return compare('Plus grand saut',Math.max(...jumps),'<=',radius,jumps);
  },
  26: function weakestThroughput(local,weak,n){
    const links=local?[n,n-weak]:[n];
    return compare('Débit de bout en bout',Math.min(...links),'>=',n,links);
  },
  27: function interveningUnits(local,changed,n){
    const factors=local?[1,changed?2:1]:[1];
    const trace=run(n,factors,(v,k)=>v*k);
    return measure('Quantité après réinterprétation',trace.last,n,trace.states);
  },
  28: function confoundedRelation(local,confound,n){
    const output=(x,z)=>local&&confound?z:x;
    const effect=output(n,0)-output(0,0);
    return measure('Effet à cause tierce fixée',effect,n,{uncontrolled:output(n,n)-output(0,0)});
  },
  29: function retainedShipment(local,consume,n){
    const loss=local?[consume*n,0]:[0],transit=run(n,loss,(x,d)=>x-d);
    return measure('Apport final',transit.last,n,transit.states);
  },
  30: function translatingIntermediary(local,other,n){
    const codebook=[[n,other?n+1:n]],packet=local?unambiguous(codebook,n):n;
    return measure('Code compris à l’arrivée',packet,codebook[0][1],codebook);
  },
  31: function maskedContributions(isolate,opposed,n){
    const influence=([x,y])=>x+(opposed?0-y:y);
    const effects=design(isolate,n).map(influence);
    return compare('Plus grande variation absolue',Math.max(...effects.map(Math.abs)),'>',0,effects);
  },
  32: function coactivationThreshold(isolate,high,n){
    const totals=design(isolate,n).map(sum),required=high?2*n:n;
    return compare('Meilleure réponse observée',Math.max(...totals),'>=',required,totals);
  },
  33: function coupledFactors(isolate,auto,n){
    const requests=design(isolate,n),realized=actualSettings(requests,t=>auto?t.map(()=>Math.max(...t)):t);
    return measure('Facteurs effectivement modifiés',realized,requests);
  },
  34: function nonlinearGain(isolate,boost,n){
    const response=([x,y])=>x+y*(1+boost*x),readings=design(isolate,n).map(response);
    return measure('Effet conjoint extrapolé',sum(readings),response([n,n]),readings);
  },
  35: function necessaryPartner(isolate,depends,n){
    const [x,y]=design(isolate,n)[0],response=depends?Math.min(x,y):x;
    return measure('Effet attribuable à la première commande',response,n,{x,y});
  },
  36: function simultaneousInhibition(isolate,inhibit,n){
    const effects=design(isolate,n).map(([x,y])=>inhibit&&x*y?0:x+y);
    return compare('Plus forte réponse non inhibée',Math.max(...effects),'>',0,effects);
  },
  37: function sourceSeparation(isolate,lag,n){
    const events=design(isolate,n).flatMap((row,i)=>row.flatMap((v,j)=>v?[i*2*n+j*lag]:[]));
    return measure('Dates de réponse distinctes',unique(events).length,2,events);
  },
  38: function selectedRecipient(isolate,reroute,n){
    const actual=[n,n+reroute];
    const read=design(isolate,n).flatMap(row=>{
      const destination=actual[row.findLastIndex(Boolean)];
      return row.filter(Boolean).map(()=>destination);
    });
    return measure('Destinataires attribués aux deux causes',read,actual);
  },
  39: function measurementCeiling(isolate,capped,n){
    const max=capped?n:3*n;
    const seen=design(isolate,n).map(t=>Math.min(max,sum(t)));
    return measure('Contribution totale visible',sum(seen),2*n,seen);
  },
  40: function unequalBaselines(isolate,permanent,n){
    const trace=run(n,design(isolate,n),(v,t)=>permanent?v+sum(t):v);
    const starts=trace.states.slice(0,-1);
    return measure('États de référence distincts',unique(starts).length,1,starts);
  },
  41: function connectorCost(split,turn,n){
    const segment=[n,n],billed=split?segment:[n,turn,n];
    return measure('Coût planifié',sum(billed),sum(segment)+turn,billed);
  },
  42: function carriedAttribute(split,acquired,n){
    const arrival={position:n,loaded:!!acquired},start=split?{position:n,loaded:false}:arrival;
    return measure('État supposé par le suffixe',start,arrival);
  },
  43: function doubledReservation(split,samePool,n){
    const stocks=samePool?[n]:[n,n+1],used=[stocks[0]];
    if(split)used.push(stocks.at(-1));
    else if(stocks.length>1)used.push(stocks[1]);
    return measure('Imputations répétées sur les réserves existantes',used.length-unique(used).length,0,{stocks,used});
  },
  44: function pauseAtJoin(split,rolling,n){
    const timeline=range(2*n+1);
    if(split)timeline.splice(n,0,n);
    const pauses=timeline.filter((x,t)=>x===timeline[t-1]);
    return compare('Pauses à la jonction',pauses.length,'<=',rolling?0:1,pauses);
  },
  45: function overlappingLegs(split,shared,n){
    const first=range(n),last=range(n).map(t=>t+n-shared);
    const route=first.concat(split?last.filter(t=>!first.includes(t)):last);
    return measure('Tronçons parcourus',route.length,unique(route).length,{first,last});
  },
  46: function timedJoin(split,strict,n){
    const departure=split?0:n,accepted=strict?[n]:[0,n];
    return compare('Heure de reprise',departure,'∈',accepted);
  },
  47: function consumedReturn(split,back,n){
    const roads=[[0,n],[0,1],[1,n],[n,0]];
    const shortcut=split||!back,after=roads.filter(([x,y])=>!shortcut||x+y!==n||x===1||y===1);
    const required=back?0:n;
    return measure('Accès au dernier point',!!route(after,n,required),true,{shortcut,after});
  },
  48: function safeCut(split,stable,n){
    const events=stable?[]:[n],pause=split?[n]:[];
    return measure('Réactions durant la coupure',events.filter(x=>pause.includes(x)),[],{events,pause});
  },
  49: function swappedSuffix(split,compatible,n){
    const arrival=[n,0],needed=split?[n,1-compatible]:arrival;
    return measure('Position et commande à la jonction',arrival,needed);
  },
  50: function splitSearchCost(split,large,n){
    const legs=large?[n,n]:[n,0],work=split?sum(legs.map(k=>2**k)):2**sum(legs);
    return compare('Configurations à évaluer',work,'<=',2*2**n,legs);
  },
  51: function radicalArgument(parts,reusable,n){
    const sample=['ajout',n],request=['retrait',n];
    const argumentsKnown=parts&&reusable?[sample[1]]:[],operators=[['ajout',1],['retrait',-1]];
    const sign=unambiguous(operators,request[0]);
    const output=argumentsKnown.includes(request[1])?sign*request[1]:null;
    return measure('Application au radical nouveau',output,-n,{sample,request,argumentsKnown});
  },
  52: function strokeOrientation(parts,flip,n){
    const strokes=[n,flip?-n:n],interpreted=parts?strokes.map(Math.sign):[1,1];
    return measure('Sens attribués aux marques',interpreted,strokes.map(Math.sign),strokes);
  },
  53: function intensityStrokes(parts,repeat,n){
    const strokes=['cadre','trait',...repeat?['trait']:[]],signals=strokes.filter(x=>x==='trait');
    return measure('Intensité décodée',n*(parts?signals.length:1),sum(signals.map(()=>n)),strokes);
  },
  54: function operatorBoundary(parts,shift,n){
    const stream=shift?[n,n+1,'|',0]:[n,'|',n+1,0],boundary=parts?stream.indexOf('|'):1;
    return measure('Arguments dans la portée',stream.slice(0,boundary),stream.slice(0,stream.indexOf('|')),stream);
  },
  55: function silentSyntax(parts,mandatory,n){
    const tokens=[{id:0,effect:0},{id:1,effect:n}],retained=tokens.filter(t=>!parts||t.effect);
    const required=mandatory?[0,1]:[1];
    return measure('Constituants requis omis',required.filter(id=>!retained.some(t=>t.id===id)),[],retained);
  },
  56: function commonStroke(parts,overlap,n){
    const components=[[0,n],[n+1-overlap,n+2]],used=new Set();
    const read=components.map(part=>part.filter(x=>{
      if(parts&&used.has(x))return false;
      used.add(x);return true;
    }));
    return measure('Appartenance des traits après découpage',read,components);
  },
  57: function operandOrder(parts,ordered,n){
    const args=[n,1],apply=([a,b])=>ordered?a-b:a+b;
    return measure('Résultat sur les arguments extraits',apply(parts?args:sorted(args)),apply(args),args);
  },
  58: function targetMarker(parts,extra,n){
    const tokens=extra?[['op',n],['cible',n+1]]:[['op',n]];
    const target=parts?unambiguous(tokens,'cible')??n:n;
    return measure('Identité du destinataire',target,n+extra,tokens);
  },
  59: function modifierScope(parts,broad,n){
    const acts=range(1+broad).map(i=>n+i),decoded=acts.map((t,i)=>parts&&i?t:t*2);
    return measure('Valeurs après modification',decoded,acts.map(x=>x*2),acts);
  },
  60: function durationMarker(parts,held,n){
    const tokens=held?['émission','durée']:['émission'];
    const duration=parts&&tokens.includes('durée')?n:1;
    return measure('Durée décodée',duration,held?n:1,tokens);
  },
  61: function poseExit(independent,bound,n){
    const position=[n,n],exits=bound?[[n,n+1]]:[[n+1,n],[n,n+1]];
    const next=independent?add(position,[1,0]):exits[0];
    return compare('Prochaine sortie',next,'∈',exits,position);
  },
  62: function contentCapacity(independent,adaptive,n){
    const inventory={capacity:n,load:'dense'},max=n-adaptive;
    return compare('Volume retenu',independent?inventory.capacity:Math.min(n,max),'<=',max,inventory);
  },
  63: function acquiredExpertise(independent,personal,n){
    const skills=personal?[[0,n]]:[[0,n],[1,n]],actor=independent?1:skills[0][0];
    return compare('Association individu et capacité',[actor,n],'∈',skills);
  },
  64: function colorShapeRule(independent,restricted,n){
    const forms=restricted?[[0,n],[1,n+1]]:[[0,n],[1,n],[1,n+1]];
    const pick=independent?forms[0][1]:neighbors(forms,1)[0];
    return compare('Forme admissible',pick,'∈',neighbors(forms,1),forms);
  },
  65: function queueClock(independent,coupled,n){
    const queue=[1,0],phase=(k)=>mod(n+(coupled?k:0),n);
    return measure('Phase prévue',phase(independent?0:queue[0]),phase(queue[0]),queue);
  },
  66: function reserveRights(independent,tied,n){
    const stock=range(n),earmarked=tied?[n-1]:[];
    const planned=independent?stock:stock.filter(t=>!earmarked.includes(t));
    return measure('Unités engagées deux fois',planned.filter(x=>earmarked.includes(x)),[],planned);
  },
  67: function designatedTarget(independent,forced,n){
    const permitted=forced?[[0,n],[1,n+1]]:[[0,n],[1,n],[1,n+1]];
    const offer=independent?n:neighbors(permitted,1)[0];
    return compare('Couple commande et cible',[1,offer],'∈',permitted);
  },
  68: function memorySite(independent,erase,n){
    const sites=erase?[n]:[],after=sites.includes(n)?[]:[1];
    return measure('Trace attendue sur le site',independent?[1]:after,after,{sites});
  },
  69: function agingQueue(independent,age,n){
    const start=1,wait=n,real=start+age*wait;
    return measure('Priorité estimée',independent?start:real,real,{wait,age});
  },
  70: function regionalPrice(independent,region,n){
    const prices=range(n).map(i=>i===n-1&&region?2:1);
    return measure('Coût prévu',independent?n*prices[0]:sum(prices),sum(prices),prices);
  },
  71: function groupFrontier(separate,cross,n){
    const edges=mutual(range(2*n-1).filter(i=>cross||i!==n-1).map(x=>[x,x+1]));
    const local=edges.filter(([x,y])=>!separate||Math.floor(x/n)===Math.floor(y/n));
    const reachable=g=>closure([0],x=>neighbors(g,x));
    return measure('Population atteinte',reachable(local),reachable(edges));
  },
  72: function subgroupReserve(separate,shared,n){
    const budget=shared?n:n*2,local=[n,n];
    const offers=separate?local:[n,Math.min(n,budget-n)];
    return compare('Engagement cumulé',sum(offers),'<=',budget,offers);
  },
  73: function recipientConflict(separate,common,n){
    const choices=[[n],[common?n:n+1,n+1]],selected=[];
    for(const options of choices)selected.push(options.find(x=>separate||!selected.includes(x)));
    return measure('Destinataires indépendants',unique(selected).length,choices.length,selected);
  },
  74: function groupReunion(separate,sync,n){
    const due=sync?n:2*n,ready=[n,n+1],plan=ready.map(t=>separate?t:Math.min(t,due));
    return compare('Dernière arrivée au rendez-vous',Math.max(...plan),'<=',due,plan);
  },
  75: function specialistLoan(separate,lacking,n){
    const teams=[[n,n+1],lacking?[]:[n+1]],wanted=[n,n+1];
    const missed=wanted.filter((x,i)=>!(separate?teams[i]:teams.flat()).includes(x));
    return measure('Spécialités indisponibles',missed,[],teams);
  },
  76: function unequalMajorities(separate,large,n){
    const votes=[n,n,large?-3*n:-n],actual=sum(votes)>0;
    const predicted=sum(separate?votes.map(Math.sign):votes)>0;
    return measure('Décision calculée',predicted,actual,votes);
  },
  77: function collectiveConflict(separate,conflict,n){
    const orders=[n,conflict?-n:n],channels=separate?orders.map(x=>[x]):[orders];
    return measure('Canaux avec ordres incompatibles',channels.filter(t=>unique(t).length>1),[],channels);
  },
  78: function behaviorPartition(separate,mixed,n){
    const reactions=[n,mixed?0:n],groups=separate?Array.from(groupBy(reactions,x=>x).values()):[reactions];
    const errors=sum(groups.map(row=>row.filter(x=>x!==row[0]).length));
    return measure('Membres mal prédits par leur classe',errors,0,groups);
  },
  79: function delegationCollision(separate,duplicate,n){
    const roles=[n,n+1-duplicate],claims=separate?roles:unique(roles);
    return measure('Rôles à mandats concurrents',Array.from(frequencies(claims)).filter(([,k])=>k>1),[],claims);
  },
  80: function residualCleanup(separate,spill,n){
    const left=spill?[n]:[],cleanup=separate?[]:left.slice();
    return measure('Effets du premier groupe encore actifs',left.filter(t=>!cleanup.includes(t)),[],{left,cleanup});
  },
  81: function causalHistory(episodes,earlier,n){
    const log=range(2*n).map(t=>({t,cause:t===n-earlier})),retained=episodes?log.slice(n):log;
    return measure('Première cause retrouvée',retained.find(e=>e.cause)?.t??null,n-earlier);
  },
  82: function episodeOverlap(episodes,shared,n){
    const end=range(n),next=range(n).map(i=>n+i-shared),all=end.concat(next);
    const events=episodes?all:unique(all);
    return measure('Événements pris en compte',events.length,unique(all).length,{end,next});
  },
  83: function trueReset(episodes,erased,n){
    const end=[n],actual=erased?[]:end,carried=episodes?[]:end;
    return measure('Traces supposées à la reprise',erased?[]:carried,actual);
  },
  84: function informativeRefusal(episodes,novel,n){
    const log=[{ok:false,excludes:novel?[n]:[]},{ok:true,excludes:[]}];
    const excluded=log.filter(e=>!episodes||e.ok).flatMap(e=>e.excludes);
    return compare('Hypothèses éliminées grâce au refus',excluded.length,'>',0,log);
  },
  85: function elapsedFromStart(episodes,global,n){
    const dates=[0,n,2*n],start=episodes?n:global?0:n;
    return measure('Durée depuis la référence',dates[2]-start,dates[2]-dates[global?0:1],dates);
  },
  86: function decisionBoundary(episodes,free,n){
    const available=free?[0,n,2*n]:[0,2*n],decisions=episodes?[0,n]:[0];
    return measure('Décisions proposées sans contrôle',decisions.filter(t=>!available.includes(t)),[],available);
  },
  87: function episodeIdentity(episodes,renumber,n){
    const names=[[n,n+renumber]],before=n;
    const id=episodes?before:unambiguous(names,before);
    return measure('Identité après la frontière',id,n+renumber,names);
  },
  88: function episodeReorder(episodes,dependent,n){
    const order=episodes?[1,0]:[0,1];
    const trace=run(0,order,(stock,k)=>k===0?stock+n:dependent&&stock<n?null:stock);
    return measure('Épisodes exécutés avec les prérequis',trace.states.length-1,2,order);
  },
  89: function hiddenBoundary(episodes,blind,n){
    const known=blind?[0,2*n]:[0,n,2*n],bounds=episodes?[0,n,2*n]:[0,2*n];
    return measure('Bornes sans justification',bounds.filter(t=>!known.includes(t)),[],known);
  },
  90: function regimeEvent(episodes,rare,n){
    const markers=rare?[n]:[],cuts=episodes?[n]:[];
    return measure('Coupures justifiées par un changement',cuts.filter(t=>markers.includes(t)),[n],markers);
  },
  91: function intentionEvidence(parts,assumed,n){
    const seen=assumed?[]:[n],inferred=assumed?[n]:[];
    const asserted=parts?seen:seen.concat(inferred);
    return measure('Buts attribués à une observation',asserted,seen,inferred);
  },
  92: function sufficientExplanation(parts,extra,n){
    const effects=([a,b])=>a&&(!extra||b)?n:0;
    const conditions=parts&&extra?[1,1]:[1,0];
    return measure('Effet sous les seules conditions annoncées',effects(conditions),n,conditions);
  },
  93: function sustainedExplanation(parts,distinct,n){
    const needed=[n,n+distinct],plan=[n,parts?needed[1]:n];
    return measure('Départ et entretien correctement prédits',plan.map((t,i)=>t===needed[i]),[true,true],{needed,plan});
  },
  94: function frozenDisplay(parts,stuck,n){
    const switchState=n,display=stuck?0:switchState,action=parts?switchState:display;
    return measure('Décision sur la capacité réelle',action,switchState,{display});
  },
  95: function situationalEffect(parts,context,n){
    const permitted=context?[]:[n],proposal=parts?permitted.includes(n):true;
    return measure('Réponse prévue dans le milieu',proposal,permitted.includes(n),permitted);
  },
  96: function accessAndGoal(parts,incomplete,n){
    const reached=n,holds=incomplete?[]:[n],requirements=parts?[n]:[];
    const canStop=requirements.every(t=>holds.includes(t));
    return measure('Accès et verdict',[reached,canStop],[n,holds.includes(n)],holds);
  },
  97: function availableMethod(parts,missing,n){
    const known=[n],available=missing?[]:[n];
    return measure('Méthodes considérées exécutables',known.filter(t=>!parts||available.includes(t)),available,{known});
  },
  98: function creditRecipient(parts,reassign,n){
    const actor=n,ledger=[[actor,actor+reassign]],predicted=parts?neighbors(ledger,actor)[0]:actor;
    return measure('Bénéficiaire prévu',predicted,n+reassign,ledger);
  },
  99: function parallelDefects(parts,two,n){
    const probes=[{area:'lecture',error:n},{area:'action',error:two*n}];
    const diagnosis=probes.slice(0,parts?2:1).filter(t=>t.error).map(t=>t.area);
    return measure('Défauts diagnostiqués',diagnosis,probes.filter(t=>t.error).map(t=>t.area),probes);
  },
  100: function transferConditions(parts,lost,n){
    const source=[0,n],target=lost?[0]:source;
    const applied=parts?source.filter(t=>target.includes(t)):source;
    return measure('Hypothèses transférées sans leurs conditions',applied.filter(t=>!target.includes(t)),[],{applied,target});
  },
};
