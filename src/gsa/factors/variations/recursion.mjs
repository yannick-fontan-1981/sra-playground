import {range,sum,unique,sorted,same,turns,measure,compare,unambiguous,components,
  frequencies,everyPair,walk,route,neighbors,closure,run} from './core.mjs';

export const singleMessages=messages=>unique(messages);
// Equal forecasts of the next observation cast one vote. Sharing
// subsequent evidence requires equality over every supplied contrast.
export function groupForecasts(forecasts,revise=true,limit=Infinity){
  if(!revise)return forecasts.map(f=>[f]);
  const groups=new Map();
  for(const f of forecasts){
    const key=JSON.stringify(f.slice(0,limit));
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(f);
  }
  return [...groups.values()];
}

export const reusedExamples=(development,evaluation)=>evaluation.filter(t=>development.includes(t));
export const supportedRelations=(links,current)=>links.filter(t=>current.some(q=>same(q,t)));
export const relayReach=(links,start,allowed)=>closure([start],x=>allowed(x)?neighbors(links,x):[]);
export const supportsWave=(senders,need)=>singleMessages(senders).length>=need;
export const reachableAgain=(links,start)=>closure([start],x=>neighbors(links,x));
export const recursion={
  1: function closedDomain(next,reusable,n){
    const input={type:'actif',size:n},output={type:reusable?'actif':'final',size:n+1};
    return measure('Type de l’entrée courante',next?output.type:input.type,input.type,{input,output});
  },
  2: function renewableOperand(next,restore,n){
    const stock=run(n,range(next),v=>v-n+restore*n);
    return compare('Moyen avant application',stock.last,'>=',n,stock.states);
  },
  3: function productRole(next,passive,n){
    const actors=[n],product=n+1;if(!passive)actors.push(product);
    return compare('Objet appelé à agir',next?product:n,'∈',actors);
  },
  4: function validInputBoundary(next,edge,n){
    const positions=[0,edge?n:n-1];
    return compare('Point d’application',positions[next],'<',n,positions);
  },
  5: function outputAddress(next,retarget,n){
    const slots=next?[[n,'actif']]:[[0,'actif']],address=retarget?slots[0][0]:0;
    return measure('Objet à l’adresse appelée',unambiguous(slots,address),'actif',slots);
  },
  6: function derivedOrigin(next,restricted,n){
    const lineage=next?[n,n+1]:[n],allowed=restricted?1:2;
    return compare('Profondeur généalogique admise',lineage.length,'<=',allowed,lineage);
  },
  7: function changedRepresentation(next,inverts,n){
    const world=[n,0],current=run(world,range(next),p=>inverts?p.slice().reverse():p);
    return measure('Convention à la réapplication',current.last,world,current.states);
  },
  8: function generatedHandle(next,create,n){
    const handles=next&&create?[[n,1]]:[];
    return compare('Prises sur le produit',neighbors(handles,n).length,'>',0,handles);
  },
  9: function stabilizationDelay(next,ready,n){
    const stable=next?n:0,date=ready?n:1;
    return compare('Date d’utilisation',date,'>=',stable);
  },
  10: function inheritedWitness(next,extra,n){
    const proof=[0,n],needed=next&&extra?[n,n+1]:[n];
    return measure('Obligations sans preuve',needed.filter(t=>!proof.includes(t)),[],proof);
  },
  11: function strictDescent(reduce,progress,n){
    const after=reduce?n-progress:0;
    return compare('Taille restante',after,'<',n);
  },
  12: function executableBase(reduce,base,n){
    const solve=k=>!reduce||k===1?(!reduce||!!base):solve(k-1);
    return measure('Cas terminal exécutable',solve(n),true,{size:n});
  },
  13: function weightedDescent(reduce,easier,n){
    const residual=reduce?[n-1,easier?0:2]:[0,0];
    return compare('Nombre de termes et contraintes',sum(residual),'<',n,residual);
  },
  14: function parentAllocation(reduce,free,n){
    const held=reduce&&!free?[n]:[];
    return measure('Support déjà retenu par l’appelant',held.includes(n),false,held);
  },
  15: function recursiveEndpoints(reduce,flip,n){
    const endpoints=[0,n],child=reduce&&flip?endpoints.slice().reverse():endpoints;
    return measure('Rôles des bornes à la descente',child,endpoints);
  },
  16: function stablePrefix(reduce,overwrite,n){
    const initial=[0],build=(p,k)=>k===n?p:build((overwrite?[k]:p).concat(k),k+1);
    const history=reduce?build(initial,1):range(n);
    return measure('Préfixe au retour',history.slice(0,1),initial,history);
  },
  17: function returnedTool(reduce,side,n){
    const parent=n,child=reduce?parent+side:parent;
    return measure('Position de l’outil à la reprise',child,parent);
  },
  18: function independentCut(reduce,isolated,n){
    const nodes=range(n+1),edges=nodes.slice(isolated?1:0).slice(1).map(i=>[i-1,i]);
    const parts=reduce?components(nodes,(x,y)=>edges.some(e=>e.includes(x)&&e.includes(y))):[nodes];
    return compare('Taille de la plus petite tâche séparée',Math.min(...parts.map(g=>g.length)),'<',nodes.length,parts);
  },
  19: function secondaryDescent(reduce,solveConflict,n){
    const before=[n,n],after=reduce?[n,n-solveConflict]:[0,0];
    return measure('Décroissance lexicographique',after[0]<before[0]||after[0]===before[0]&&after[1]<before[1],true,{before,after});
  },
  20: function prerequisiteDiscovery(reduce,unbound,n){
    const known=reduce&&unbound?range(n-1):range(n);
    return measure('Rôles indispensables identifiés',known.length,n,known);
  },
  21: function hiddenCycleGain(again,profit,n){
    const balances=run(n,range(1+again),v=>v+profit).states;
    const growth=again?balances[2]-balances[1]:0;
    return measure('Gain récurrent détecté',growth,profit,balances);
  },
  22: function extraTurnCost(again,cost,n){
    const paid=again?cost:0;
    return compare('Crédit après retour',n-paid,'>=',n,{paid});
  },
  23: function hiddenPeriod(again,long,n){
    const period=1+long,states=range(2+again).map(t=>[n,t%period]);
    const found=states.findIndex((s,t)=>t>0&&same(s,states[0]));
    return measure('Premier retour intégral',found,period,states);
  },
  24: function progressLimit(again,short,n){
    const trace=run(n-short,range(again),x=>x+1);
    return compare('Avancement à l’arrêt',trace.last,'>=',n,trace.states);
  },
  25: function cyclePermutation(again,swap,n){
    const initial=[0,n],result=run(initial,range(1+again),p=>turns(p,swap));
    return measure('Ordre réel des titulaires',result.last,initial,result.states);
  },
  26: function lastOpportunity(again,urgent,n){
    const elapsed=n*(1+again),limit=urgent?n:3*n;
    return compare('Fin des boucles',elapsed,'<=',limit);
  },
  27: function rareSignal(again,late,n){
    const schedule=[[0,'retour'],[late?2*n:n,'indice']];
    return compare('Indice disponible','indice','∈',schedule.filter(([t])=>t<=n*(1+again)).map(t=>t[1]),schedule);
  },
  28: function disablingLoop(again,toggle,n){
    const trace=run(n,range(again),v=>toggle?n-v:v);
    return measure('Effet à l’arrêt',trace.last,n,trace.states);
  },
  29: function stopAtPhase(again,next,n){
    const phases=[n,n+1],wanted=phases[next];
    return measure('Phase d’arrêt',phases[again],wanted);
  },
  30: function weakeningDependency(again,decay,n){
    const weights=run(n,range(1+again),x=>x-decay).states;
    const assessed=again?weights.at(-2)-weights.at(-1):0;
    return measure('Affaiblissement constaté',assessed,decay,weights);
  },
  31: function stackAddresses(nested,privateSlots,n){
    const frames=range(1+nested).map(i=>[privateSlots?i:0,n+i]),memory=new Map(frames);
    return measure('Adresses restaurées',frames.map(([i])=>memory.get(i)),frames.map(t=>t[1]),frames);
  },
  32: function shadowedParameter(nested,collision,n){
    const locals=new Map([['x',n]]);
    if(nested)locals.set(collision?'x':'y',n+1);
    return measure('Paramètre après retour',locals.get('x'),n,Array.from(locals));
  },
  33: function reentrantTool(nested,shared,n){
    const held=nested?[[0,n]]:[],owner=held.find(t=>t[1]===n)?.[0]??null;
    return measure('Conflit au nouvel appel',!shared&&owner!==null,false,held);
  },
  34: function stackCost(nested,limited,n){
    const depth=nested?2:1,remaining=limited?1:n;
    return compare('Profondeur demandée',depth,'<=',remaining);
  },
  35: function propagatedRefusal(nested,refuse,n){
    const call=depth=>depth===0?(!nested||!refuse):call(depth-1);
    return measure('Accord obtenu à tous les niveaux',call(nested),true,{operation:n,depth:nested+1});
  },
  36: function nestedConclusion(nested,local,n){
    const caller=[n],delivered=nested&&local?[n]:[];
    return measure('Buts non prouvés par le sous-appel',caller.filter(t=>!delivered.includes(t)),[],delivered);
  },
  37: function returnValue(nested,provided,n){
    const stack=[n];if(nested)stack.push(provided?n:null);
    return measure('Valeur disponible à la reprise',stack.at(-1),n,stack);
  },
  38: function localReset(nested,global,n){
    const frames=[[n]];if(nested)frames.push([n+1]);
    if(nested)frames.splice(global?0:1);
    return measure('Données de l’appelant après réinitialisation',frames[0]??[],[n],frames);
  },
  39: function mutualProgress(nested,shrink,n){
    const path=[],first=k=>{
      if(k<=0||!nested)return true;
      if(path.includes(k))return false;
      path.push(k);return second(k);
    },second=k=>first(k-shrink);
    return measure('Fin sans répétition à l’identique',first(n),true,path);
  },
  40: function parentClock(nested,runs,n){
    const ownTime=1,childTime=nested?n:0;
    return compare('Temps débité au parent',ownTime+(runs?childTime:0),'<=',n,{ownTime,childTime});
  },
  41: function attenuatedWave(recur,fade,n){
    const trace=run(n,range(recur?n:1),x=>x-fade);
    return compare('Intensité au dernier relais visé',trace.last,'>=',1,trace.states);
  },
  42: function repeatingRelay(recur,active,n){
    const network=[[0,1],[1,n]],members=relayReach(network,0,x=>x===0||recur&&active);
    return compare('Destination du deuxième saut',n,'∈',members,network);
  },
  43: function repeatedNodes(recur,cycle,n){
    const edges=[[0,1],[1,cycle?0:n]],visited=[0,1];
    if(recur)visited.push(...neighbors(edges,1));
    return measure('Destinataires comptés en double',visited.length-unique(visited).length,0,visited);
  },
  44: function propagationDeadline(recur,short,n){
    const links=range(n).map(x=>[x,x+1]),path=route(links,0,recur?n:1);
    return compare('Arrivée du signal',path.cost,'<=',short?n-1:n,path.steps);
  },
  45: function convergingWaves(recur,double,n){
    const visits=[1];if(double)visits.push(n);
    const paths=visits.map(x=>[x,n+1]),messages=recur?visits.flatMap(x=>neighbors(paths,x)):visits;
    return measure('Messages redondants',messages.length-singleMessages(messages).length,0,messages);
  },
  46: function priorityAmbiguity(recur,opposed,n){
    const signals=recur?[n,opposed?-n:n]:[n];
    const orders=[signals,signals.slice().reverse()];
    return measure('Sorties selon l’ordre d’arrivée',unique(orders.map(t=>t[0])).length,1,orders);
  },
  47: function absorbingFront(recur,stop,n){
    const graph=stop?[[0,1]]:[[0,1],[1,n]],destination=recur?n:1;
    return measure('Destination demandée atteinte',!!route(graph,0,destination),true,graph);
  },
  48: function informativeReturn(recur,newInfo,n){
    const messages=[n,n+newInfo],sent=recur?unique(messages):messages.slice(0,1);
    return measure('Informations non retransmises',messages.filter(x=>!sent.includes(x)),[],sent);
  },
  49: function thresholdCascade(recur,group,n){
    const initial=group?range(n):[0],neighbors=initial.filter(i=>i<n);
    const wave=recur&&supportsWave(neighbors,n)?[n]:[];
    return compare('Membre activé à la vague suivante',n,'∈',wave,initial);
  },
  50: function emergingEdges(recur,extend,n){
    const links=[[0,1]],visited=neighbors(links,0);
    if(extend)links.push([0,n]);
    const all=recur?reachableAgain(links,0):[0,...visited];
    return measure('Nouvelles sorties ignorées',neighbors(links,0).filter(x=>!all.includes(x)),[],links);
  },
  51: function accessCache(reuse,changed,n){
    const memory=[[n,true]],permissions=changed?[]:[n];
    const answer=reuse?unambiguous(memory,n):permissions.includes(n);
    return measure('Accès prédit par la clé',answer,!changed,permissions);
  },
  52: function crossBranchCache(reuse,update,n){
    const branch=[n,n+update],cached=branch[0];
    return measure('Sous-résultat retenu',reuse?cached:branch[1],branch[1],branch);
  },
  53: function relativeCache(reuse,shift,n,{align=true}={}){
    const base=shift?n:0,old={offset:1},current=base+1;
    const origin=align?base:0;
    return measure('Position reconstruite',reuse?origin+old.offset:current,current,{base,old,origin});
  },
  54: function invalidatedEntry(reuse,withdraw,n){
    const required=withdraw?[]:[n],jobs=reuse?[n]:required.slice();
    return measure('Réponses utilisant un droit périmé',jobs.filter(x=>!required.includes(x)),[],required);
  },
  55: function failedSearchCache(reuse,budget,n){
    const graph=budget?range(n).map(i=>[i,i+1]):[];
    const path=walk(0,x=>neighbors(graph,x).map(state=>({state})),x=>x===n,{limit:reuse?1:n+1});
    return measure('Conclusion d’impossibilité exacte',!path,!budget,graph);
  },
  56: function recallExpense(reuse,dear,n){
    const recompute=n,lookup=dear?n+1:1;
    return compare('Temps pour obtenir le résultat',reuse?lookup:recompute,'<=',recompute,{lookup});
  },
  57: function supportedTransfer(reuse,matched,n){
    const known=[[0,n]],current=matched?[[0,n]]:[[1,n]],links=reuse?known:[];
    const shared=supportedRelations(links,current);
    return measure('Dépendances transférées avec appui',shared,known,current);
  },
  58: function firstMismatchRisk(reuse,fatal,n){
    const firstAct=reuse?0:n,probe=fatal?n:0;
    return compare('Premier contrôle possible',probe,'<=',firstAct);
  },
  59: function inheritedLowerBound(reuse,changed,n,{reuseFullCost=false}={}){
    const steps=n,price=changed?1:2,lower=steps*(reuseFullCost?2:1);
    return compare('Borne de prix',reuse?lower:price*steps,'<=',price*steps,{steps,price});
  },
  60: function memoizedWork(reuse,repeated,n){
    const requests=repeated?range(n*n).map(i=>i%n):range(n);
    const evaluations=reuse?unique(requests):requests;
    return compare('Calculs de sous-tâches',evaluations.length,'<=',n,{requests:requests.length});
  },
  61: function revisionAttribution(revise,sensor,n){
    const calibration=n+sensor,trial=n+1,blame=revise&&calibration!==n?'lecture':'action';
    return measure('Cause de l’écart',blame,sensor?'lecture':'action',{trial,calibration});
  },
  62: function discriminatingRevision(revise,changes,n){
    const acts=[n,n+changes],probes=revise?unique(acts):[acts[0]];
    return compare('Décisions que distingue la lecture proposée',probes.length,'>',1,acts);
  },
  63: function adaptHorizon(revise,deep,n){
    const distance=deep?n:1,states=range(n).map(i=>i+1>=distance?[0,1]:[0,0]);
    const horizon=revise?states.findIndex(t=>t[0]!==t[1])+1:1;
    return measure('Effets distingués à l’horizon retenu',unique(states[horizon-1]).length,2,{horizon});
  },
  64: function conceptSplit(revise,stable,n){
    const tests=[[n,n],[n+1,stable?n+1:n]],classes=revise?tests.filter(([x,y])=>x===y):tests.slice(0,1);
    return measure('Classes reproductibles distinguées',unique(classes.map(t=>t[0])).length,2,tests);
  },
  65: function predictionMerge(revise,equal,n,{testBoth=true}={}){
    const forecasts=[[n,n+1],[n,equal?n+1:n-1]];
    const groups=groupForecasts(forecasts,revise,testBoth?2:1);
    return measure('Groupes intérieurement contradictoires',groups.filter(g=>!everyPair(g,same)),[],forecasts);
  },
  66: function deferredRanking(revise,delay,n){
    const costs=[[n,delay?2:0],[n+1,0]],rank=costs.map(t=>revise?sum(t):t[0]);
    const choice=rank.indexOf(Math.min(...rank));
    return measure('Coût final de l’option choisie',sum(costs[choice]),Math.min(...costs.map(sum)),costs);
  },
  67: function localConfidence(revise,cluster,n){
    const contradictions=cluster?[n,n]:[n],count=frequencies(contradictions);
    const excluded=revise?Array.from(count).filter(([,c])=>c>1).map(t=>t[0]):[];
    return measure('Domaines de contradiction laissés sans réserve',unique(contradictions).filter(t=>count.get(t)>1&&!excluded.includes(t)),[],excluded);
  },
  68: function confoundedImprovement(revise,double,n){
    const effects=double?[n,-1]:[n],observed=revise?effects:[sum(effects)];
    return measure('Effets individuellement attribués',observed,effects);
  },
  69: function correctedRecovery(revise,residual,n){
    const start=[n,0],undo=[n,residual],restore=revise&&!same(start,undo)?start.slice():undo;
    return measure('État après reprise retenue',restore,start,undo);
  },
  70: function preservedMethod(revise,useful,n){
    const first=[0,n],second=useful?[n]:[0,n],retained=revise?second:first;
    return measure('Cas antérieurs privés de méthode',first.filter(x=>!retained.includes(x)),[],{first,second});
  },
  71: function constructionCascade(repeat,anchor,n){
    const supported=[0];
    const build=(x,depth)=>{
      if(!depth||!supported.includes(x))return [];
      if(anchor)supported.push(x+1);
      return [x+1,...build(x+1,depth-1)];
    };
    const made=build(0,repeat?n:1);
    return compare('Constructions successives',made.length,'>',1,made);
  },
  72: function reproductiveCopy(repeat,source,n){
    const levels=run(1,range(repeat?n:1),(count,_,i)=>count*(source||i===0?2:1));
    return compare('Copies issues de la génération suivante',levels.last,'>',2,levels.states);
  },
  73: function fillEscape(repeat,opening,n){
    const links=range(n+opening).map(i=>[i,i+1]),successors=x=>neighbors(links,x);
    const filled=repeat?closure([0],successors):[0,...successors(0)];
    return compare('Limite extérieure du remplissage',Math.max(...filled),'<=',n,filled);
  },
  74: function recursiveLoading(repeat,small,n){
    const lot=small?1:n,load=(deficit,k)=>k&&deficit>0?load(deficit-lot,k-1):deficit;
    return measure('Quantité restant à fournir',load(n,repeat?n:1),0,{lot});
  },
  75: function reachFromOutput(repeat,distant,n){
    const target=distant?2*n:n,edges=[[0,n],[n,2*n]];
    const positions=repeat?closure([0],x=>neighbors(edges,x)):neighbors(edges,0);
    return compare('Destination visée',target,'∈',positions,edges);
  },
  76: function residualCorrection(repeat,residual,n){
    const correction=x=>residual?Math.max(0,x-1):0;
    const trace=run(n,range(repeat?n:1),correction);
    return measure('Résidu au dernier passage',trace.last,0,trace.states);
  },
  77: function generatedSuffix(repeat,append,n){
    const desired=append?n+1:n,words=range(n);
    while(repeat&&words.length<desired)words.push(words.at(-1)+1);
    return measure('Suite produite',words,range(desired));
  },
  78: function cascadingKeys(repeat,dependent,n){
    const rights=dependent?[[0,1],[1,n]]:[[0,1],[0,n]];
    const gates=repeat?closure([0],x=>neighbors(rights,x)):neighbors(rights,0);
    return compare('Dernier verrou',n,'∈',gates,rights);
  },
  79: function nestedRetraction(repeat,nested,n){
    const stack=range(nested?n:1),expected=stack.slice().reverse(),closed=[];
    do{closed.push(stack.pop())}while(repeat&&stack.length);
    return measure('Engagements refermés',closed,expected);
  },
  80: function scopeOfRepetition(repeat,change,n){
    const uses=range(repeat?n:1),actual=uses.map(i=>i>0&&change?-1:1);
    return measure('Sens effectif des gestes',unique(actual),[1],actual);
  },
  81: function recursivePrerequisites(deep,blocked,n){
    const needs=blocked?[[n,1],[1,0]]:[[n,0]],available=[0];
    const reach=x=>available.includes(x)||deep&&neighbors(needs,x).some(reach);
    return measure('Prérequis du correctif disponibles',neighbors(needs,n).every(reach),true,needs);
  },
  82: function instrumentDiagnosis(deep,bad,n){
    const sample=n+bad,control=1+bad,estimate=sample-(deep?control-1:0);
    return measure('Valeur après contrôle de la lecture',estimate,n,{sample,control});
  },
  83: function reversibleRestriction(deep,prior,n){
    const history=prior?[{cause:0,blocked:n}]:[];
    const inferred=deep&&history.some(t=>t.blocked===n);
    return measure('Réversibilité du blocage',!!inferred,!!prior,history);
  },
  84: function versionRegression(deep,recent,n){
    const tests=[1-recent,1],start=deep?tests.findIndex(Boolean):0;
    return measure('Version d’apparition annoncée',n+start,n+recent,tests);
  },
  85: function circularRepair(deep,cycle,n){
    const prereqs=[[n,1],[1,cycle?n:0]],reached=closure([n],x=>neighbors(prereqs,x));
    const used=deep?reached:[n,1];
    return compare('Moyen initial indépendant',0,'∈',used,prereqs);
  },
  86: function functionalReclassification(deep,visual,n){
    const hypotheses=[n,-n],sample=visual?-1:1;
    const chosen=deep?hypotheses.find(h=>Math.sign(h)===sample):hypotheses[0];
    return measure('Effet prévu pour le rôle retenu',chosen,n*sample,hypotheses);
  },
  87: function jointRepair(deep,conflict,n){
    const order=deep?[0,n]:[n,0],repaired=run([],order,(s,x)=>x===0&&conflict?[0]:s.concat(x));
    return measure('Conditions réparées simultanément',sorted(repaired.last),[0,n],repaired.states);
  },
  88: function diagnosticProxy(deep,hidden,n){
    const sensors=hidden?[[1,0],[1,n]]:[[0,0],[0,n]];
    const channel=deep?sensors[0][0]:0;
    return measure('Réponses distinguables',unique(neighbors(sensors,channel)).length,2,sensors);
  },
  89: function diagnosticExpense(deep,urgent,n){
    const deadline=urgent?1:n+1,investigation=deep?n:0;
    return compare('Date de réparation',investigation+1,'<=',deadline);
  },
  90: function diagnosticFalsification(deep,contradicted,n){
    const test=[contradicted?0:n,n],selected=deep?test.findIndex(t=>t===n):0;
    return measure('Réponse au correctif retenu',test[selected],n,test);
  },
  91: function hypothesisInheritance(update,drop,n){
    const domain=range(n),extensions=update&&drop?[n]:[],cases=domain.concat(extensions);
    return measure('Applications sans condition héritée',cases.filter(t=>!domain.includes(t)),[],cases);
  },
  92: function independentHoldout(update,reuse,n){
    const development=range(n),evaluation=update&&reuse?[n-1]:[n];
    return measure('Exemples d’invention repris pour vérifier',reusedExamples(development,evaluation),[],evaluation);
  },
  93: function circularEvidence(update,cite,n){
    const origins=range(update?n:1).map(i=>cite?0:i);
    return measure('Preuves indépendantes',unique(origins).length,origins.length,origins);
  },
  94: function uncertaintyInheritance(update,upgrade,n){
    const confidence={yes:n,no:1},record=update&&upgrade?{yes:n,no:0}:confidence;
    return measure('Appuis et objections encore identifiables',record,confidence);
  },
  95: function localRevision(update,special,n){
    const data=[[0,n],[1,n+special],[1,n+special]],rules=new Map([[0,n],[1,n]]);
    if(update&&data[1][1]===data[2][1])rules.set(1,data[1][1]);
    return measure('Réponses dans les deux domaines',Array.from(rules.values()),[n,n+special],data);
  },
  96: function inheritedRefutation(update,repeat,n){
    const contradicted=[n],options=repeat?[n,n+1]:[n+1];
    const choice=options.find(t=>!update||!contradicted.includes(t));
    return measure('Nouvel essai déjà réfuté',contradicted.includes(choice),false,{choice,options});
  },
  97: function reversibleRevision(update,deleteOld,n){
    const versions=[n];
    if(update){if(deleteOld)versions.pop();versions.push(n+1)}
    return compare('Version à rétablir',n,'∈',versions);
  },
  98: function factoredPrerequisite(update,duplicate,n){
    const needs=duplicate?[n,n]:[n],computations=update?unique(needs):needs;
    return measure('Évaluations de la condition commune',computations.length,1,needs);
  },
  99: function reusableRepresentation(update,surface,n){
    const earlier=[[0,n]],later=surface?[[1,n+1]]:earlier;
    const signature=v=>update?v.map(([x,y])=>y-x):v;
    return measure('Structure de dépendance reconnue',signature(later),signature(earlier),later);
  },
  100: function keepImprovement(update,overfit,n){
    const scores={development:[n,n+1],fresh:[n,overfit?n-1:n+1]};
    const retained=update?1:0;
    return measure('Méthode retenue sur les cas indépendants',scores.fresh[retained],Math.max(...scores.fresh),scores);
  },
};
