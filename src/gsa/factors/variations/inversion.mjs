import {range,sum,sorted,turns,measure,compare,add,subtract,walk,route,
  neighbors,pairs,run} from './core.mjs';
import {repair} from './settlement.mjs';

// These operations preserve the distinction between world and observer memory.
const restore=(undo,original,current,compensate)=>undo?original:compensate(current);
const restart=(reset,fresh,current)=>reset?fresh:current;

const ranking=(items,down)=>down?items.slice().reverse():items;

export const inversion={
  1: function causalLag(rival,delayed,n){
    const chain=rival?[[0,1],[1,n]]:[[0,n]];
    const latency=route(chain,0,n).steps.length-1;
    return measure('Étapes intermédiaires constatées',n+delayed-n,latency,chain);
  },
  2: function distantAction(rival,gap,n){
    const positions=[0,1+gap*n],reach=rival?n+1:1;
    return compare('Écart entre les corps',positions[1]-positions[0],'<=',reach,positions);
  },
  3: function diagnosticResidue(rival,mark,n){
    const stamps=[n,-n],found=[0,stamps[mark],0];
    return compare('Résidu prédit',stamps[rival],'∈',found);
  },
  4: function clockOrLimit(rival,early,n){
    const timeline=range(n+1).map(t=>({time:t,amount:Math.max(0,t-early)}));
    const key=rival?'time':'amount';
    return measure('Premier déclenchement de la cause',timeline.findIndex(s=>s[key]>=n),n,timeline.at(-1));
  },
  5: function permissiveSignal(rival,shut,n){
    const channel={open:!shut,strength:n};
    const result=rival?{...channel,open:true}:{...channel,strength:n+1};
    return compare('Signal transmis',result.open?result.strength:0,'>=',n,{channel,result});
  },
  6: function producerOrBrake(rival,lift,n){
    const before=lift?[n,1]:[0,0],after=[n,0];
    const diff=subtract(after,before);
    return measure('Variation de production et de blocage',diff,rival?[0,-1]:[n,0],before);
  },
  7: function arrivalOrigin(rival,carried,n){
    const records=carried?range(n+1):[n],origin=rival?0:n;
    return measure('Premier lieu d’apparition',records[0],origin,records);
  },
  8: function previousPrimer(rival,absent,n){
    const dates=absent?[n]:[n-1,n];
    return compare('Cycle préparatoire exigé',n-rival,'∈',dates);
  },
  9: function sufficientRoute(rival,knocked,n){
    const channels=[[1,n+1]];
    if(!knocked)channels.push([0,n+1]);
    return measure('Destination encore accessible',!!route(channels,rival,n+1),true,channels);
  },
  10: function displacedReference(rival,moved,n){
    const positions=[n,n+(moved?0:1)],origins=[0,0-moved];
    const changes=[positions[1]-positions[0],origins[0]-origins[1]];
    return measure('Part de la variation attribuée à la cause',changes[rival],sum(changes),{positions,origins});
  },
  11: function turnoutReturn(back,switched,n){
    const track=[[0,n],[n,switched?n+1:0]];
    return measure('Terminaux desservis',neighbors(track,n*back),[n*(1-back)],track);
  },
  12: function residualSliding(back,moving,n){
    const impulse=n*(1-2*back),start=moving?n-1:0;
    return compare('Course dans le sens demandé',(start+impulse)*Math.sign(impulse),'>=',n,{start,impulse});
  },
  13: function opposingStop(back,wall,n){
    const path=range(n).map(i=>(1-2*back)*(i+1)),blocked=wall?[-1]:[];
    const trip=run(0,path,(_,x)=>blocked.includes(x)?null:x);
    return measure('Distance franchie',Math.abs(trip.last),n,trip.states);
  },
  14: function localStep(back,turned,n){
    const heading=turned?-1:1,step=back?-n:n;
    return measure('Mouvement dans le monde',step*heading,n,{step,heading});
  },
  15: function rearGrip(back,both,n){
    const grips=both?[-n,n]:[-n],face=back?n:-n;
    return compare('Face à saisir',face,'∈',grips);
  },
  16: function sustainedLink(back,hold,n){
    const connection=[[0,n]];if(hold)connection.push([n,0]);
    return measure('Commande transmise',!!route(connection,back*n,(1-back)*n),true,connection);
  },
  17: function gearingCompensation(back,correct,n){
    const ratio=back?1/n:1,stroke=(back?-n:n)*(correct?1/ratio:1);
    return measure('Extrémité après transmission',back*n+stroke*ratio,(1-back)*n,{ratio,stroke});
  },
  18: function opposedResponse(back,swap,n){
    const command=back?-n:n,coefficients=[1,-1];
    return measure('Position de l’acteur sélectionné',coefficients[swap]*command,n,{coefficients,command});
  },
  19: function reflectedCommand(back,reflect,n){
    const legs=run(back?-n:n,range(reflect),v=>-v);
    return measure('Sens à l’arrivée',Math.sign(legs.last),1,legs.states);
  },
  20: function damagedReturn(back,fragile,n){
    const ground=new Set(range(n+1));
    if(back&&fragile)ground.delete(0);
    const path=range(n).map(i=>back?n-1-i:i+1);
    return measure('Tronçons impraticables',path.filter(t=>!ground.has(t)),[],[...ground]);
  },
  21: function predecessorProof(behind,sole,n){
    const edges=sole?[[0,n]]:[[0,n],[1,n]];
    const candidates=edges.filter(([x,v])=>v===n&&(behind||x===0)).map(t=>t[0]);
    return measure('Antécédents compatibles avec le départ connu du plan',candidates,[0],edges);
  },
  22: function residualPlan(behind,done,n){
    const needs=[n,n+1],acquired=done?[n]:[];
    const plan=behind?needs.filter(k=>!acquired.includes(k)):needs;
    return measure('Obligations satisfaites une seule fois',sorted(acquired.concat(plan)),needs,{acquired,plan});
  },
  23: function negativePrecondition(behind,seek,n){
    const plan=behind&&seek?['retirer','poser']:['poser'];
    const final=run([0],plan,(s,act)=>act==='poser'?[...s,n]:s.filter(x=>x!==0));
    return measure('Présences finales',final.last,[n],plan);
  },
  24: function returnAllowance(behind,restore,n){
    const due=n+restore,budget=n+(behind?restore:0);
    return compare('Durée du travail et des restitutions',due,'<=',budget,{restore});
  },
  25: function absorbingFinish(behind,absorbing,n){
    const graph=[[0,n],[0,1],[1,n]];
    if(!absorbing)graph.push([n,1]);
    const plan=behind?[1,n]:[n,1,n];
    const trip=run(0,plan,(x,y)=>neighbors(graph,x).includes(y)?y:null);
    return measure('Itinéraire couvrant l’obligation et la sortie',trip.ok&&trip.states.includes(1)&&trip.last===n,true,trip.states);
  },
  26: function uncertainVerdict(behind,early,n){
    const expected=n+1,due=expected-early,begin=behind?expected-n:0;
    return compare('Date de réaction',begin+n,'<=',due,{begin,expected});
  },
  27: function alternativeEndings(behind,ambiguous,n){
    const admissible=ambiguous?[n+1,n]:[n],plans=behind?admissible.slice(0,1):admissible;
    const graph=[[0,n]];
    return compare('Arrivées atteignables parmi celles retenues',plans.filter(x=>route(graph,0,x)).length,'>',0,plans);
  },
  28: function upstreamReservation(behind,rare,n){
    const stock=rare?n:n+1,early=behind&&stock<=n?0:1;
    return compare('Reste avant la dernière opération',stock-early,'>=',n,{stock,early});
  },
  29: function meetInMiddle(behind,join,n){
    const first=[[0,1]],last=[[1,n],[n+1,n]];
    if(join)first.push([0,n+1]);
    const junction=behind?last.at(-1)[0]:first[0][1];
    return measure('Préfixe et suffixe vérifiés',!!route(first,0,junction)&&!!route(last,junction,n),true,{first,last,junction});
  },
  30: function antagonisticPreparation(behind,erase,n){
    const prepare=[n,n+1],order=behind?prepare.slice().reverse():prepare;
    const trace=run([],order,(state,key)=>key===n+1&&erase?[key]:[...state,key]);
    return measure('Préparations encore actives',sorted(trace.last),prepare,trace.states);
  },
  31: function signedReserve(minus,empty,n){
    const stock=empty?0:n,delta=minus?-1:1;
    return compare('Solde après opération',stock+delta,'>=',0,{stock,delta});
  },
  32: function dualAxis(minus,reverse,n){
    const axis=reverse?-1:1,delta=minus?-n:n;
    return compare('Déplacement projeté',axis*delta,'>',0,{axis,delta});
  },
  33: function signOperator(minus,negative,n){
    const x=negative?-n:n,op=minus?t=>0-t:t=>t;
    return compare('Image de l’argument',op(x),'>',0,{x});
  },
  34: function rewardPolarity(minus,decrease,n){
    const utility=x=>decrease?0-x:x,before=n,after=before+(minus?-1:1);
    return compare('Utilité finale',utility(after),'>',utility(before),{before,after});
  },
  35: function correctiveMotion(minus,excess,n){
    const start=excess?2*n:0,move=minus?-1:1;
    return compare('Écart à la consigne',Math.abs(start+move-n),'<',Math.abs(start-n),{start,move});
  },
  36: function negativeFeedback(minus,correct,n){
    const signal=minus?-n:n,feedback=correct?0-2*signal:0;
    return compare('Signal résultant',signal+feedback,'>',0,{signal,feedback});
  },
  37: function protectedCoordinate(minus,both,n){
    const movement=[1,n].map(x=>minus?-x:x);
    return measure('Amplitude et coordonnée protégée',[Math.abs(movement[0]),...both?[movement[1]]:[]],both?[1,n]:[1],movement);
  },
  38: function directionOptional(minus,directional,n){
    const delta=minus?-n:n;
    return measure('Variation retenue par le lecteur',directional?delta:Math.abs(delta),n,{delta});
  },
  39: function slopeResponse(minus,fall,n){
    const input=fall?[n,1]:[1,n],slope=input[1]-input[0];
    return compare('Réponse à la dérivée',(minus?-1:1)*slope,'>',0,input);
  },
  40: function edgeTriggered(minus,prior,n){
    const commands=[prior?-n:n,minus?-n:n];
    return compare('Changement de polarité',Math.sign(commands[1]),'≠',Math.sign(commands[0]),commands);
  },
  41: function compensationFee(undo,noMargin,n){
    const allow=n+1-noMargin,spent=n;
    return compare('Dépense après correction',spent+(undo?-1:1),'<=',allow,{spent});
  },
  42: function revertInterleaving(undo,third,n){
    const start=[n,0],applied=add(start,[1,third*n]);
    return measure('État après retour',restore(undo,start,applied,t=>add(t,[-1,0])),start,applied);
  },
  43: function retainedLearning(undo,internal,n){
    const memory=internal?[]:[n],active=internal?[n]:[];
    const resulting=restore(undo,[],active,t=>t);
    return compare('Souvenir exploitable',n,'∈',memory.concat(resulting),{memory,active});
  },
  44: function clippedUndo(undo,clipped,n){
    const start=clipped?n:n-1,applied=Math.min(n,start+1);
    return measure('Valeur après écrêtage et retour',restore(undo,start,applied,t=>t-1),start,{applied});
  },
  45: function closedReturn(undo,locked,n){
    const permitted=locked?[]:[-n];
    const result=restore(undo,0,n,x=>permitted.includes(-n)?x-n:x);
    return measure('Position après les seules opérations admises',result,0,permitted);
  },
  46: function recoveryPhase(undo,timed,n){
    const start=[0,0],applied=[n,1],final=restore(undo,start,applied,([x,t])=>[x-n,t+1]);
    return measure('Composantes nécessaires au retour',final.slice(0,1+timed),start.slice(0,1+timed),final);
  },
  47: function outsideCredit(undo,third,n){
    const start=[0,0],applied=[n,third*n],final=restore(undo,start,applied,t=>subtract(t,[n,0]));
    return measure('Crédit résiduel',sum(final),0,{applied,final});
  },
  48: function reverseWork(a,b,n,settings){
    const r=repair(a,b,settings);
    if(r.access===false)return;
    const target=[r.opening[0],r.applied[1]];
    return measure('Réglage restauré et contribution acquise',r.restored,target,{action:r.applied,retours:r.reversed});
  },
  49: function rollbackDepth(undo,beyond,n){
    const history=range(beyond?n+2:2),capacity=n;
    const current=history.at(-1),remaining=undo?Math.max(0,current-capacity):run(current,history.slice(1),x=>x-1).last;
    return measure('Pas non rétractés',remaining,0,{history,capacity});
  },
  50: function focusRecovery(undo,implicit,n){
    const start={focus:0,amount:0},applied={focus:n,amount:1};
    const next=restore(undo,start,applied,t=>({...t,amount:t.amount-1}));
    return measure('Destinataire de l’ordre suivant',implicit?next.focus:start.focus,start.focus,{applied,next});
  },
  51: function resourceProbe(reset,cost,n){
    const knowledge={price:n},available=n-cost;
    return compare('Solde pour exploiter le renseignement',restart(reset,n,available),'>=',knowledge.price,{available});
  },
  52: function restartConvention(reset,reframe,n){
    const taught=[n,0],next=restart(reset,reframe?[0,n]:taught,taught);
    return measure('Direction de la nouvelle commande',next,taught);
  },
  53: function probeCommitment(reset,bind,n){
    const graph=[[0,1],[0,n]];
    if(!bind)graph.push([1,0]);
    const at=restart(reset,0,1);
    return measure('Voie depuis l’état courant',!!route(graph,at,n),true,{at,graph});
  },
  54: function savedMilestone(reset,saved,n){
    const bank=saved?[n]:[],journal=[n];
    return compare('Progression avant l’expérience',n,'∈',restart(reset,bank,journal),{bank,journal});
  },
  55: function diagnosisAndRetry(reset,corrected,n){
    const first=1,at=restart(reset,0,first),goal=n;
    const links=[[0,first],[0,goal]],retry=corrected?goal:first;
    const reached=neighbors(links,at).includes(retry)?retry:at;
    return measure('But atteint avec une commande révisée',[reached,retry!==first],[goal,true],{at,retry,links});
  },
  56: function replayExpense(reset,expensive,n){
    const prefix=range(expensive?n:n-1),cost=restart(reset,prefix.length,0);
    return compare('Reconstruction et commande utile',cost+1,'<=',n,prefix);
  },
  57: function changedDraw(reset,reshuffled,n){
    const initial=range(n),clue=initial.indexOf(0),draw=restart(reset,reshuffled?turns(initial,1):initial,initial);
    return measure('Contenu à l’index appris',draw[clue],0,{draw,clue});
  },
  58: function futurePenalty(reset,deferred,n){
    const debt=deferred?[{at:n,loss:1}]:[],pending=restart(reset,[],debt);
    return measure('Coût différé avant achèvement',sum(pending.filter(t=>t.at<=n).map(t=>t.loss)),0,debt);
  },
  59: function unrecoverableSupport(reset,breaks,n){
    const initial=range(n+1),standing=breaks?initial.slice(0,n):initial;
    return compare('Dernier appui requis',n,'∈',restart(reset,initial,standing),standing);
  },
  60: function attemptLedger(reset,charged,n){
    const allowance=n,fee=charged&&reset?1:0;
    return compare('Essais restants après reprise',allowance-fee,'>=',n,{fee});
  },
  61: function exceptionBoundary(opposite,exception,n){
    const exceptions=[n,n+1],item=exception?n:0;
    return measure('Résultat annoncé',opposite?-1:1,exceptions.includes(item)?-1:1,{exceptions,item});
  },
  62: function symptomOrCause(opposite,indicator,n){
    const state={cause:indicator?0:n,visible:n};
    const predicted=opposite?0:state.visible;
    return measure('Réponse à l’intervention',state.cause,predicted,state);
  },
  63: function delayedRecoil(opposite,late,n){
    const reactions=[[1,n],[n,-2*n]],time=late?n:1;
    const output=sum(reactions.filter(([t])=>t<=time).map(a=>a[1]));
    return measure('Signe cumulé au relevé',Math.sign(output),opposite?-1:1,reactions);
  },
  64: function negativeControlClass(opposite,outsider,n){
    const group=range(n),subject={appearance:0,member:outsider?n:n-1};
    return measure('Appartenance observée',group.includes(subject.member),!opposite,subject);
  },
  65: function exclusionEdge(opposite,boundary,n){
    const x=n-1+boundary;
    return measure('Verdict à la borne',x<n,!opposite,{x,n});
  },
  66: function conventionOrigin(opposite,other,n){
    const origins=[{factor:1},{factor:-1}];
    return measure('Image prédite hors de la source',origins[other].factor*n,opposite?-n:n,origins);
  },
  67: function alternateMeans(opposite,removed,n){
    const paths=removed?[[[0,1],[1,n]],[[0,1]]]:[[[0,n]]];
    const possible=paths.map(edges=>!!route(edges,0,n));
    return compare('Prévision possible sous les moyens restants',!opposite,'∈',possible,paths);
  },
  68: function repairableCounterexample(opposite,noise,n){
    const clean=n,shift=noise?1:0,observed=clean-shift;
    return measure('Observation avant réparation',observed,opposite?n-1:n,{clean,shift,restored:observed+shift});
  },
  69: function preferenceReversal(opposite,price,n){
    const cost=[price?n+1:n-1,n],values=cost.map(t=>2*n-t);
    return compare('Gain net retenu',values[opposite],'>',values[1-opposite],cost);
  },
  70: function forecastCompatibility(opposite,partial,n){
    const visible=partial?1:2,predictions=[[0,n],[0,n+1]];
    return measure('Projection de la prévision',predictions[opposite].slice(0,visible),predictions[0].slice(0,visible),predictions);
  },
  71: function rankedReceiver(down,large,n){
    const order=ranking(range(n),down);
    return measure('Premier rang proposé',order[0],large?Math.max(...order):Math.min(...order),order);
  },
  72: function reversedReading(down,right,n){
    const series=range(n),layout=ranking(series,down);
    return measure('Séquence lue',ranking(layout,right),series,layout);
  },
  73: function scarceAllocation(down,scarce,n){
    const limits=scarce?[n,n-1]:[n,n],demands=ranking([1,n],down),filled=[];
    for(const need of demands){
      const slot=limits.findIndex(x=>x>=need);
      if(slot!==-1){limits.splice(slot,1);filled.push(need)}
    }
    return compare('Demande prioritaire',n,'∈',filled,demands);
  },
  74: function stackOrder(down,lifo,n){
    const pile=ranking(range(n),down),out=[];
    while(pile.length)out.push(lifo?pile.pop():pile.shift());
    return measure('Séquence de sortie',out,range(n));
  },
  75: function urgentLongTask(down,long,n){
    const jobs=ranking([1,n],down),urgent=long?n:1;
    return compare('Fin de la tâche prioritaire',sum(jobs.slice(0,jobs.indexOf(urgent)+1)),'<=',urgent,jobs);
  },
  76: function tailExtraction(down,end,n){
    const order=ranking(range(2*n),down),picked=end?order.slice(-n):order.slice(0,n);
    return measure('Sous-ensemble obtenu',sorted(picked),range(n),order);
  },
  77: function equalRanks(down,tie,n){
    const items=range(n).map(id=>({id,key:tie?Math.max(1,id):id}));
    const order=ranking(items,down);
    return measure('Inversions de priorité à rang égal',pairs(order).filter(([a,b])=>a.key===b.key&&a.id>b.id).length,0,order);
  },
  78: function penaltyOrder(down,penalty,n){
    const gains=ranking(range(n),down).map(x=>penalty?0-x:x);
    return measure('Avantages dans l’ordre',gains,sorted(gains));
  },
  79: function freeEnd(down,high,n){
    const locked=high?range(n-1):range(n).slice(1),term=ranking(range(n),down)[0];
    return measure('Premier rang verrouillé',locked.includes(term),false,{term,locked});
  },
  80: function rankContinuity(down,above,n){
    const previous=above?n:-1,order=ranking(range(n),down);
    return measure('Saut à la reprise',Math.abs(order[0]-previous),1,{previous,order});
  },
  81: function gainPreimage(solve,changed,n){
    const gain=changed?n:1,target=2*n,source=solve?target/gain:2*n;
    return measure('Valeur après amplification',gain*source,target,{gain,source});
  },
  82: function originPreimage(solve,offset,n){
    const base=n*offset,target=n+1,source=solve?target-base:target;
    return measure('Position après décalage',base+source,target,{source,base});
  },
  83: function roundedPreimage(solve,interval,n){
    const step=interval?n:1,target=1;
    const candidates=range(3*step).filter(x=>Math.floor(x/step)===target);
    const found=solve?range(step).map(i=>target*step+i):[target*step];
    return measure('Entrées proposées',found,candidates,{step,target});
  },
  84: function cyclePreimage(solve,wrapped,n){
    const permitted=wrapped?range(2*n).map(x=>x+n):range(n-1);
    const chosen=solve?permitted.find(x=>x%n===0):0;
    return compare('Entrée de phase nulle',chosen,'∈',permitted.filter(x=>x%n===0),permitted);
  },
  85: function squaredPreimage(solve,noPositive,n){
    const domain=range(2*n+1).map(i=>i-n).filter(x=>!noPositive||x<0);
    const offered=solve?domain.find(x=>x*x===n*n):n;
    return compare('Racine admissible',offered,'∈',domain.filter(x=>x*x===n*n),{target:n*n});
  },
  86: function additivePreimage(solve,pledge,n){
    const share=pledge*n,total=2*n,offer=solve?total-share:total;
    return measure('Somme livrée',offer+share,total,{share,offer});
  },
  87: function permutationPreimage(solve,roll,n){
    const images=turns(range(n),roll),wanted=0,source=solve?images.indexOf(wanted):0;
    return measure('Image de la source',images[source],wanted,{source,images});
  },
  88: function bracketPreimage(solve,far,n){
    const upper=n*n,target=far?upper:1,budget=Math.ceil(Math.log2(upper+1));
    let lo=1,hi=upper;
    const attempts=[];
    while(lo<=hi&&attempts.length<budget){
      const mid=solve?Math.floor((lo+hi)/2):lo;
      attempts.push(mid);
      if(mid===target)break;
      if(mid<target)lo=mid+1;else hi=mid-1;
    }
    return measure('Dernier réglage essayé',attempts.at(-1),target,attempts);
  },
  89: function economicalPreimage(solve,expensive,n){
    const offers=[{key:n,cost:n+expensive},{key:-n,cost:n}];
    const pick=solve?offers.filter(x=>Math.abs(x.key)===n).sort((a,b)=>a.cost-b.cost)[0]:offers[0];
    return compare('Prix de l’entrée retenue',pick.cost,'<=',n,pick);
  },
  90: function indirectPreimage(solve,missing,n){
    const inputs=missing?[1,n]:[1,n,n+1],target=n+1;
    const plan=solve?walk(0,x=>inputs.filter(y=>x+y<=target).map(y=>({state:x+y,action:y})),x=>x===target).steps:[target];
    const route=run(0,plan,(x,inc)=>inputs.includes(inc)?x+inc:null);
    return measure('Sortie des commandes disponibles',route.last,target,{plan,inputs});
  },
  91: function brakeByWall(keep,coast,n){
    const wall=keep?n+1:2*n+1;
    const trip=run(0,range(2*n),x=>x+1===wall||!coast&&x===n?null:x+1);
    return measure('Position d’arrêt',trip.last,n,trip.states);
  },
  92: function redirectedFlow(keep,other,n){
    const outlets=other?[0,n]:[n,0],closed=keep?[0]:[];
    return measure('Premier débouché libre',outlets.find(x=>!closed.includes(x)),n,{outlets,closed});
  },
  93: function protectiveBlock(keep,response,n){
    const threat=response?range(n).map(i=>[i,i+1]):[],links=threat.filter(([x])=>!keep||x!==0);
    return measure('Retour destructeur possible',!!route(links,0,n),false,links);
  },
  94: function forcedWait(keep,early,n){
    const delay=keep?1:0,window=range(n+1).filter(i=>i>=n-1+early);
    return compare('Date de passage',n-1+delay,'∈',window);
  },
  95: function shieldingWall(keep,pulse,n){
    const exposure=pulse?range(n).filter(k=>!keep||k===0):[];
    return measure('Intersection avec le trajet',exposure.filter(x=>x>0),[],exposure);
  },
  96: function toolReaction(keep,dependent,n){
    const forces=[dependent?0:n,keep?n:0];
    return compare('Effort transmis',sum(forces),'>=',n,forces);
  },
  97: function localizationByBump(keep,uncertain,n){
    const possible=uncertain?[n-1,n]:[n],limit=keep?n:2*n;
    const motion=x=>Math.min(limit,x+1)-x,observed=motion(n);
    return measure('Positions compatibles avec le déplacement',possible.filter(x=>motion(x)===observed),[n],{observed,limit});
  },
  98: function sizeFilter(keep,restrict,n){
    const sizes=[1,n],width=keep?1:n,allowed=restrict?[1]:sizes;
    const passed=sizes.filter(x=>x<=width);
    return measure('Éléments interdits livrés',passed.filter(x=>!allowed.includes(x)),[],passed);
  },
  99: function impactProduct(keep,change,n){
    const output={raw:n,impacts:0};
    if(keep)output.impacts++;
    const properties=output.impacts?['brut','traité']:['brut'];
    return compare('Propriété exigée',change?'traité':'brut','∈',properties,output);
  },
  100: function splitMotion(keep,fixed,n){
    const starts=[0,n],stops=keep?[n+1]:[],move=starts.map(x=>stops.includes(x+1)?0:1);
    return measure('Déplacements effectifs',move,fixed?[1,0]:[1,1],{starts,stops});
  },
};
