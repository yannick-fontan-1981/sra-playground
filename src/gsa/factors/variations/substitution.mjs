import {range,sum,unique,sorted,same,mod,turns,measure,compare,unambiguous,
  manhattan,subtract,rotate,normalize,groupBy,walk,route,neighbors,mutual,closure,
  run} from './core.mjs';

export const receivedPrediction=(memory,query)=>unambiguous(memory,query);
export const substitution={
  // Replace the performer while preserving the task.
  1: function rolePermission(other,assigned,n){
    const agents=[{id:n,role:'pilote'},{id:n+1,role:'pilote'}];
    const key=assigned?'role':'id';
    return measure('Identifiant du droit présenté',agents[other][key],agents[0][key],agents);
  },
  2: function relayReach(other,near,n){
    const post=[n,n],candidates=[[n-1,n],[near?n+1:2*n,n]];
    return compare('Distance au relais',manhattan(post,candidates[other]),'<=',1,candidates);
  },
  3: function delegatePermission(other,signed,n){
    const mandates=signed?[[n,n+1]]:[];
    const authorized=closure([n],id=>neighbors(mandates,id));
    return compare('Acteur porteur du mandat',n+other,'∈',authorized,mandates);
  },
  4: function initiator(other,independent,n){
    const signatures=[n,n+other];
    return compare('Signataires distincts',unique(signatures).length,'>=',1+independent,signatures);
  },
  5: function nextInTurn(other,advance,n){
    const order=range(n),turn=turns(order,advance);
    return measure('Titulaire sollicité',order[other],turn[0],turn);
  },
  6: function sharedEvidence(other,witness,n){
    const memories=[[[n,n+1]],witness?[[n,n+1]]:[]];
    return measure('Prévision sans nouvelle sonde',receivedPrediction(memories[other],n),n+1,memories);
  },
  7: function personalWear(other,spent,n){
    const charges=[n,n];
    for(let i=0;i<spent*n;i++)charges[0]--;
    return compare('Usages restants',charges[other],'>',0,charges);
  },
  8: function signatureOwner(other,moved,n){
    const names=['a','b'],trace=new Map([[n,names[moved]]]);
    return measure('Propriétaire de la signature',trace.get(n),names[other],n);
  },
  9: function duplicateDeputy(other,declared,n){
    const backup=declared?[n+1]:[];
    const nominees=other?backup.concat([n+2]):backup;
    return compare('Suppléants pour le même poste',unique(nominees).length,'<=',1,nominees);
  },
  10: function grip(other,adapt,n){
    const span=[n,n+1],ports=range(span[adapt]);
    return measure('Ouverture de la prise',span[other],ports.length,ports);
  },
  11: function conductor(replace,bridge,n){
    let chain=range(n).map(i=>[i,i+1]);
    if(replace)chain.shift();
    if(bridge)chain.push([0,n+1],[n+1,1]);
    const result=route(chain,0,n);
    return measure('Continuité électrique',!!result,true,result?.steps??chain);
  },
  12: function surfaceTrace(replace,keep,n){
    const marks=[new Set([n]),new Set(keep?[n]:[])];
    return compare('Trace de référence',n,'∈',[...marks[replace]]);
  },
  13: function loadTolerance(replace,heavy,n){
    const limits=[2*n,n];
    return compare('Poids appliqué',n+heavy,'<=',limits[replace],limits);
  },
  14: function fasteners(replace,adapt,n){
    const base=[[0,0],[0,n],[1,0]];
    const feet=base.map(p=>rotate(p,replace)),sockets=base.map(p=>rotate(p,adapt));
    return measure('Fixations alignées',normalize(feet),normalize(sockets));
  },
  15: function pressure(replace,full,n){
    const contact=[n,2*n],force=n*(1+full);
    return compare('Pression transmise',force/contact[replace],'>=',1,{force,contact});
  },
  16: function independentAnchor(replace,external,n){
    const before=[[n,0]],after=replace?[]:before;
    const stays=external?[[n+1,0]]:[];
    const stability=[before,after].map(stage=>stage.concat(stays).length);
    return compare('Ancrages minimaux pendant la manœuvre',Math.min(...stability),'>',0,stability);
  },
  17: function drain(replace,overflow,n){
    const drains=[n,0],inflow=n+overflow;
    const excess=Math.max(0,inflow-n);
    return measure('Surplus après drainage',Math.max(0,excess-drains[replace]),0,{inflow,drains});
  },
  18: function acrossSeam(replace,cross,n){
    const links=range(2*n).flatMap(i=>replace&&i===n?[]:[[i,i+1]]);
    const path=route(links,0,cross?2*n:n);
    return measure('Trajet sans rupture',!!path,true,path?.steps??links);
  },
  19: function reverseAdhesion(replace,back,n){
    const grip=[[n,0],[0,n]];
    return compare('Force sur la face présentée',grip[replace][back],'>=',n,grip[replace]);
  },
  20: function templateWidth(replace,adjust,n){
    const edge=range(n+replace);
    return compare('Encombrement',Math.max(...edge)-Math.min(...edge)+1,'<=',n+adjust,edge);
  },
  21: function exchangeRate(alternate,more,n){
    const rates=[2*n,n],units=1+(alternate?more:0);
    return compare('Valeur livrée',rates[alternate]*units,'>=',rates[0],{units,rates});
  },
  22: function purity(alternate,pure,n){
    const lot=range(n).map(i=>i===0&&alternate?'inert':'active');
    return compare('Part de matière active',lot.filter(t=>t==='active').length/n,'>=',pure?1:.5,lot);
  },
  23: function settlementCurrency(alternate,convert,n){
    const currencies=['local','étranger'],rates=convert?[[currencies[1],currencies[0]]]:[];
    const accepted=closure([currencies[alternate]],c=>neighbors(rates,c));
    return compare('Devise exigée',currencies[0],'∈',accepted,{amount:n,rates});
  },
  24: function guarantor(alternate,guaranteed,n){
    const duration=[n,1],underwritten=guaranteed?n:0;
    return compare('Durée couverte',Math.max(underwritten,duration[alternate]),'>=',n,{duration,underwritten});
  },
  25: function divisible(alternate,split,n){
    const face=[n,2*n][alternate],possible=split?range(face+1):[0,face];
    return compare('Prix exact',n,'∈',possible);
  },
  26: function shelfLife(alternate,store,n){
    const lives=[n+1,n],age=store?n:0;
    return compare('Fraîcheur restante',lives[alternate]-age,'>',0,{age,lives});
  },
  27: function secondExpense(alternate,again,n){
    const stock=[2*n,n][alternate];
    return compare('Solde avant la demande',stock-n*again,'>=',n,stock);
  },
  28: function provenance(alternate,certificate,n){
    const known=[n],origin=n+alternate;
    if(certificate)known.push(n+1);
    return compare('Origine attestée',origin,'∈',known);
  },
  29: function mixture(alternate,supplement,n){
    const dose=[n,0][alternate],mix=[dose,n*supplement];
    return compare('Composant essentiel dans le mélange',sum(mix),'>=',n,mix);
  },
  30: function refundable(alternate,refund,n){
    const receipts=[n,0],balance=n-n+receipts[alternate];
    return compare('Valeur récupérable',balance,'>=',n*refund,receipts);
  },
  31: function effectivePressure(pulses,full,n){
    const trace=pulses?range(n).map(i=>i||full?1:0):[n];
    return compare('Durée d’appui cumulée',sum(trace),'>=',n,trace);
  },
  32: function traction(pull,opposite,n){
    const side=opposite?-1:1,effort=pull?-n:n;
    return measure('Composante transmise',side*effort,n,{side,effort});
  },
  33: function menuOffset(relative,selected,n){
    const entries=range(n+2),cursor=selected?n:0;
    return measure('Élément rejoint',entries[relative?cursor+1:n+1],n+1,cursor);
  },
  34: function endpointCommand(discrete,pad,n){
    const contact=discrete?[0,n]:range(n+1);
    const triggers=pad?[n-1]:[];
    return measure('Effets en cours de route',contact.filter(x=>triggers.includes(x)),[],contact);
  },
  35: function mobileAxes(relative,oriented,n){
    const displacement=[n,0],actual=relative?rotate(displacement,oriented):displacement;
    return measure('Déplacement dans le monde',actual,displacement);
  },
  36: function confirmations(change,extra,n){
    const received=extra?[n,n+1]:[n];
    return compare('Validations distinctes',unique(received).length,'>=',[1,2][change],received);
  },
  37: function transshipment(deposit,free,n){
    const holds=free?[]:range(n),incoming=deposit?[n]:[];
    return compare('Occupation maximale du transit',holds.concat(incoming).length,'<=',n,holds);
  },
  38: function pairedAct(simple,partner,n){
    const signals=simple?[[n,'a']]:[[n,'a'],[n,'b']];
    if(partner)signals.push([n,'b']);
    return measure('Voies actives dans le même créneau',unique(neighbors(signals,n)).length,2,signals);
  },
  39: function refractory(alternate,repeat,n){
    const pulses=repeat?[0,1]:[0],latency=alternate?n:1;
    const eligible=pulses.filter((x,i)=>!i||x-pulses[i-1]>=latency);
    return measure('Nombre d’impulsions reconnues',eligible.length,pulses.length,{pulses,latency});
  },
  40: function release(retract,held,n){
    const before=held?n:0,after=retract?0:n;
    return measure('Amplitude du changement de prise',Math.abs(after-before),n,[before,after]);
  },
  41: function signalContrast(alternate,bright,n){
    const background=n,pigments=[0,n-(bright?n:1)];
    return compare('Contraste du message',Math.abs(pigments[alternate]-background),'>=',2,pigments);
  },
  42: function pulseTrain(alternate,swapped,n){
    const message=range(n),candidate=swapped?turns(message,1):message;
    return measure('Impulsions reçues',alternate?candidate:message,message);
  },
  43: function decoder(alternate,local,n){
    const codes=[range(n),turns(range(n),1)];
    return measure('Instruction décodée',codes[local].indexOf(codes[alternate][0]),0,codes);
  },
  44: function carrierChannel(alternate,open,n){
    const channels=open?[n,n+1]:[n];
    return compare('Canal de transmission',n+alternate,'∈',channels);
  },
  45: function capturedPulse(alternate,long,n){
    const read=n-1,ends=[n,long?n:1];
    return compare('Instant de lecture',read,'<',ends[alternate],ends);
  },
  46: function addressedTag(alternate,id,n){
    const objects=[{tag:1,class:n},{tag:2,class:n}];
    const field=id?'tag':'class';
    return measure('Étiquette attendue',objects[alternate][field],objects[0][field],objects);
  },
  47: function auxiliaryMark(alternate,aux,n){
    const marks=range(n).map(i=>[alternate?0:i,aux?i:null]);
    return measure('Lectures concurrentes',marks.filter(t=>same(t,marks[0])).length,1,marks);
  },
  48: function readingDirection(alternate,reverse,n){
    const data=range(n),wire=alternate?data.slice().reverse():data.slice();
    return measure('Message décodé',reverse?wire.reverse():wire,data);
  },
  49: function interruptPriority(alternate,alarm,n){
    const events=[['signal',alternate?n-1:n+1],...alarm?[['alarme',n]]:[]];
    const queue=events.sort((x,y)=>y[1]-x[1]);
    return measure('Premier événement traité',queue[0][0],'signal',queue);
  },
  50: function originReceipt(alternate,ack,n){
    const witnesses=alternate?range(n):[0],returns=ack?[0]:witnesses;
    return measure('Sources compatibles',witnesses.filter(x=>returns.includes(x)),[0],returns);
  },
  51: function detourBudget(change,extra,n){
    const costs=change?[n,1,1]:[n];
    return compare('Prix du trajet',sum(costs),'<=',n+2*extra,costs);
  },
  52: function waypoints(change,required,n){
    const path=change?[0,n+1,n]:range(n+1),check=required?[n-1,n]:[n];
    return measure('Étapes omises',check.filter(i=>!path.includes(i)),[],path);
  },
  53: function bearing(change,restricted,n){
    const path=[[0,0],change?[n,0]:[0,n],[n,n]];
    const final=subtract(path[2],path[1]).map(Math.sign);
    return compare('Direction d’arrivée',final,'∈',restricted?[[1,0]]:[[1,0],[0,1]],path);
  },
  54: function guidedPath(change,marked,n){
    const signs=range(n).filter(i=>!change||marked||i%2===0);
    const graph=signs.map(i=>[i,i+1]);
    return measure('Guidage jusqu’au terme',!!route(graph,0,n),true,signs);
  },
  55: function loadedWidth(change,load,n){
    const clearances=change?[n,n-1,n]:[n,n+1];
    return compare('Gabarit à transporter',n-1+load,'<=',Math.min(...clearances),clearances);
  },
  56: function returnRoute(change,back,n){
    const edges=range(n).map(i=>[i,i+1]);
    const links=change?edges:mutual(edges),legs=back?[[0,n],[n,0]]:[[0,n]];
    return measure('Trajets possibles',legs.filter(([u,v])=>route(links,u,v)).length,legs.length,links);
  },
  57: function avoidEncounter(change,danger,n){
    const hours=range(n+1),path=hours.map(i=>change&&i===n-1?n+1:i);
    const hazards=danger?[[n-1,n-1]]:[];
    return measure('Rencontres avec le danger',hazards.filter(([hour,p])=>path[hour]===p),[],path);
  },
  58: function phaseOfArrival(change,offset,n){
    const duration=n+change,departure=offset?n-1:0;
    return measure('Phase à l’arrivée',mod(duration+departure,n),0,{duration,departure});
  },
  59: function chainOfCouriers(change,relay,n){
    const goal=change?2*n:n;
    const stops=relay&&goal>n?[0,n,goal]:[0,goal];
    return compare('Plus long segment sans relève',Math.max(...stops.slice(1).map((x,i)=>x-stops[i])),'<=',n,stops);
  },
  60: function simultaneousPaths(change,reserved,n){
    const paths=[range(n),range(n).map(i=>n+i)];
    const taken=reserved?paths[1]:[];
    return measure('Conflits d’occupation',paths[change].filter(i=>taken.includes(i)),[],paths[change]);
  },
  // Independence is inherited from the observation, not its rendering.
  61: function originOfEvidence(indirect,independent,n){
    const sample=independent?n+1:n;
    const second=indirect?{read:n+3,derived:sample}:{read:sample};
    return measure('Nombre d’origines distinctes',unique([n,second.derived??second.read]).length,2,second);
  },
  62: function staleProxy(indirect,change,n){
    const log=[n,n+change];
    return measure('État indiqué',log[indirect?0:1],log.at(-1),log);
  },
  63: function absenceControl(indirect,verified,n){
    const samples=verified?[[0,0],[n,1]]:[[0,0]];
    const positive=indirect?unambiguous(samples,n):Number(n>0);
    return measure('Réponse positive établie avant la conclusion',positive,1,samples);
  },
  64: function transmissionChain(indirect,checked,n){
    const controls=range(n).map(i=>i||checked?'confirmé':'inconnu');
    const relied=indirect?controls:controls.slice(-1);
    return measure('Maillons non vérifiés',relied.filter(t=>t==='inconnu').length,0,controls);
  },
  65: function rivalCause(indirect,rival,n){
    const emissions=[[n,1],[n+1,rival]];
    const candidates=emissions.filter(([id,signal])=>indirect?signal===1:id===n);
    return measure('Causes encore compatibles',candidates.map(t=>t[0]),[n],emissions);
  },
  66: function eliminateAlternative(indirect,excluded,n){
    const options=[n,n+1],forbidden=excluded?[n+1]:[];
    const possible=options.filter(t=>indirect?!forbidden.includes(t):t===n);
    return measure('Explications restantes',possible,[n],forbidden);
  },
  67: function representativeness(indirect,exception,n){
    const classes=range(n).map(i=>exception&&i===n-1?1:0);
    const sample=indirect?classes.slice(0,1):classes;
    return measure('Classes couvertes par la vérification',unique(sample),unique(classes),classes);
  },
  68: function attributeDebit(indirect,exclusive,n){
    const entries=exclusive?[[0,n]]:[[0,n],[1,n]];
    const possible=entries.filter(([id,spent])=>indirect?spent===n:id===0);
    return measure('Auteurs possibles de la dépense',possible.map(t=>t[0]),[0],entries);
  },
  69: function precursor(indirect,uniqueOrigin,n){
    const history=[[n,n+1],[0,uniqueOrigin?1:n+1]];
    const reverse=history.map(([k,v])=>[v,k]);
    return measure('État antérieur identifié',indirect?unambiguous(reverse,n+1):history[0][0],n,history);
  },
  70: function resolvingPower(indirect,close,n){
    const samples=[n,close?n+1:2*n],width=indirect?n:1;
    const bins=samples.map(x=>Math.floor(x/width));
    return measure('Classes distinguées',unique(bins).length,2,{samples,bins});
  },
  71: function inventoryOrFormula(inventory,wide,n){
    const count=wide?2*n:n;
    const inspected=inventory?range(count).slice(0,n):[];
    const value=inventory?sum(inspected.map(i=>i+1)):count*(count+1)/2;
    return measure('Somme produite dans le budget',value,sum(range(count+1)),{budget:n,inspected});
  },
  72: function greedyAscent(greedy,decline,n){
    const scores=[n,decline?0:n+1,n+2];
    const path=walk(0,i=>i+1<scores.length&&(!greedy||scores[i+1]>scores[i])?[{state:i+1}]:[],i=>i===2);
    return measure('Accès au maximum',path?.state??null,2,scores);
  },
  73: function reflectedPermissions(reflect,symmetry,n){
    const valid=range(n+1);
    if(!symmetry)valid.pop();
    const projected=reflect?n:valid.at(-1);
    return compare('Placement autorisé',projected,'∈',valid);
  },
  74: function causalAnalogy(analogy,shared,n){
    const prior=x=>2*x,local=x=>shared?2*x:x+n;
    return measure('Effet de la perturbation', (analogy?prior:local)(n+1),local(n+1),{first:prior(n),local:local(n)});
  },
  75: function intervalComparison(coarse,apart,n){
    const values=[n,2*n],intervals=values.map(x=>[x-(apart?0:n),x+(apart?0:n)]);
    return compare('Borne supérieure du premier',coarse?intervals[0][1]:values[0],'<',
      coarse?intervals[1][0]:values[1],intervals);
  },
  76: function decisionHorizon(short,late,n){
    const cost=[[1,late*n],[2,0]],observed=cost.map(t=>short?t[0]:sum(t));
    const chosen=observed.indexOf(Math.min(...observed));
    return measure('Prix complet du choix',sum(cost[chosen]),Math.min(...cost.map(sum)),cost);
  },
  77: function witnessRoute(single,possible,n){
    const arcs=[[0,1],[1,n]];
    if(possible)arcs.push([0,n]);
    const moves=single?[n]:route(arcs,0,n).steps;
    const replay=run(0,moves,(p,next)=>neighbors(arcs,p).includes(next)?next:null);
    return measure('Destination effectivement rejointe',replay.last,n,moves);
  },
  78: function partitionMethod(split,disjoint,n){
    const groups=[range(n),range(n).map(i=>i+n-1+disjoint)];
    const assignments=groupBy(groups.flat(),i=>i);
    const counts=[...assignments.values()].map(t=>split?t.length:unique(t).length);
    return measure('Affectations multiples',counts.filter(t=>t>1).length,0,groups);
  },
  79: function fixedStrategy(fixed,adapts,n){
    const previous=n,refused=adapts?[previous]:[];
    const pending=fixed?[previous]:[previous,n+1];
    const chosen=pending.find(t=>!refused.includes(t));
    return measure('Réponse encore admise',chosen!=null,true,{previous,refused});
  },
  80: function rankWitness(single,ordered,n){
    const scores=[[0,n],ordered?[1,n+1]:[n,0]];
    const orders=scores.map(([x,y])=>Math.sign(y-x));
    const predicted=single?orders.map(()=>orders[0]):orders;
    return measure('Classements prédits',predicted,orders,scores);
  },
  81: function bearerCredit(change,bearer,n){
    const payment={owner:n,holder:n+change};
    const eligible=bearer?payment.holder:payment.owner;
    return measure('Titulaire admis',payment.holder,eligible,payment);
  },
  82: function needCompatibility(change,common,n){
    const wants=[[1,n],[1,common?n:n+1]],product=[1,n];
    return measure('Service fourni',product,wants[change]);
  },
  83: function sharedAccount(change,common,n){
    const account=common?[0,0]:[0,1],balances=[0,0];
    balances[account[change]]+=n;
    return measure('Crédit du compte requis',balances[account[0]],n,balances);
  },
  84: function recipientCapacity(change,full,n){
    const holdings=[0,full*n];
    return compare('Occupation après remise',holdings[change]+1,'<=',n,holdings);
  },
  85: function allowedRecipients(change,enlarge,n){
    const whitelist=range(n+enlarge);
    return compare('Nouveau destinataire',n-1+change,'∈',whitelist);
  },
  86: function receiverSyntax(change,format,n){
    const codecs=[x=>[x,0],x=>[0,x]];
    return measure('Encodage du règlement',codecs[format](n),codecs[change](n));
  },
  87: function currentRequest(change,pass,n){
    const pending=new Map([[n,'service']]);
    if(pass){pending.set(n+1,pending.get(n));pending.delete(n)}
    return measure('Service en cours',pending.get(n+change)??null,'service',[...pending.keys()]);
  },
  88: function reciprocalDemand(change,returnDue,n){
    const exchanges=[[0,1],[1,0],[0,2]],client=change+1;
    const rounds=returnDue?[[0,client],[client,0]]:[[0,client]];
    const cost=rounds.map(([x,y])=>route(exchanges,x,y)?.cost??null);
    return measure('Retours sans chemin',cost.filter(k=>k==null).length,0,{amount:n,cost});
  },
  89: function serviceQueue(change,priority,n){
    const people=[{id:n,time:0},{id:n+1,time:priority?-1:1}];
    return measure('Prochain dans la file',people.slice().sort((a,b)=>a.time-b.time)[0].id,n+change,people);
  },
  90: function distributionDistance(change,remote,n){
    const from=[0,0],receivers=[[0,n],[n,remote]];
    return compare('Distance à la remise',manhattan(from,receivers[change]),'<=',n,receivers);
  },
  91: function terminalSubstitution(change,continueAfter,n){
    const result=[{done:true,left:n},{done:true,left:0}][change];
    return compare('Solde permettant la suite',result.left,'>=',continueAfter,result);
  },
  92: function toleratedDestination(change,tolerant,n){
    const center=[n,n],landing=[n+change,n];
    return compare('Écart à la destination',manhattan(landing,center),'<=',tolerant,landing);
  },
  93: function complementReading(change,inverted,n){
    const reference=range(n).map(i=>+(i%2===0));
    const reading=reference.map(x=>x^change).map(x=>x^inverted);
    return measure('Signal après interprétation',reading,reference);
  },
  94: function substituteProof(change,any,n){
    const proof={event:n,source:change};
    const accepted=any?{event:n}:{event:n,source:0};
    return measure('Clauses manquantes',Object.keys(accepted).filter(k=>proof[k]!==accepted[k]),[],proof);
  },
  95: function pooledFinish(change,pool,n){
    const contribution=change?n-1:n,credit=contribution+(pool?1:0);
    return compare('Contributions reconnues',credit,'>=',n,{contribution});
  },
  96: function degradedQuality(change,tolerance,n){
    const defects=range(n).map(i=>change&&i===0?1:0);
    return compare('Qualité après remise',n-sum(defects),'>=',n-tolerance,defects);
  },
  97: function recipeOrder(change,inspect,n){
    const ids=range(n),batch=change?turns(ids,1):ids;
    return measure('Fabrication recevable',inspect?batch:sorted(batch),ids);
  },
  98: function restoreTools(change,required,n){
    const tools=range(n),returns=tools.slice(change);
    return measure('Outils dus non restitués',required?tools.filter(t=>!returns.includes(t)):[],[],returns);
  },
  99: function riskSpread(change,closed,n){
    const paths=[[0,1],[1,n]];
    if(change)paths.push([0,n+1],[n+1,n]);
    const usable=paths.filter(([u])=>!closed||u!==1);
    return measure('Itinéraire restant',!!route(usable,0,n),true,usable);
  },
  100: function finalRepair(change,correction,n){
    const target=range(n),result=target.slice();
    if(change)result[n-1]=n;
    return compare('Corrections requises',target.filter((x,i)=>result[i]!==x).length,'<=',correction,result);
  },
};
