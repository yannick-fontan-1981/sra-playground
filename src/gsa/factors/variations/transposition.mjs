import {range,sum,unique,sorted,same,turns,cap,measure,compare,unambiguous,
  manhattan,add,subtract,frequencies,route,neighbors,mutual,closure,subsets,run} from './core.mjs';

export const transposition={
  1: function spaceReservation(assign,overlap,n){
    const arrivals=[n,overlap?n:n+1];
    const schedule=run([],arrivals,(taken,t)=>taken.concat(assign&&taken.includes(t)?t+1:t)).last;
    return measure('Créneaux distincts au même poste',unique(schedule).length,2,{arrivals,schedule});
  },
  2: function routeBalance(assign,recharge,n){
    const costs=[n,-recharge,n],estimate=assign?sum(costs):sum(costs.filter(t=>t>0));
    return measure('Coût net prévu',estimate,2*n-recharge,costs.map(t=>t||0));
  },
  3: function relayAppointments(assign,several,n){
    const jobs=range(1+several),appointments=jobs.map(i=>assign?n+i:n);
    return compare('Services simultanés du relais',Math.max(...frequencies(appointments).values()),'<=',1,appointments);
  },
  4: function detourInvestment(assign,pays,n){
    const cost=n+1,gain=pays?2:0,offers=[n,cost-(assign?gain:0)];
    return measure('Meilleure dépense estimée',Math.min(...offers),Math.min(n,cost-gain),offers);
  },
  5: function returnLiability(assign,returning,n){
    const forecast=[n];if(assign&&returning)forecast.push(n);
    return compare('Trajet financé',sum(forecast),'>=',n*(1+returning),forecast);
  },
  6: function terrainPricing(assign,unequal,n){
    const paths=[[1,n+unequal],[1,n]],price=p=>sum(p);
    const key=p=>assign?price(p):p.length;
    const choice=paths.slice().sort((a,b)=>key(a)-key(b))[0];
    return measure('Prix réel de la voie retenue',price(choice),Math.min(...paths.map(price)),paths);
  },
  7: function consumablePlace(assign,breaks,n){
    const history=breaks?[n]:[],available=assign?range(n+1).filter(t=>!history.includes(t)):range(n+1);
    return measure('Disponibilité annoncée du passage',available.includes(n),!breaks,history);
  },
  8: function openingRights(assign,shared,n){
    const locks=[n,n+1-shared],claims=assign?unique(locks):locks;
    return measure('Conflits pour le même droit',claims.length-unique(claims).length,0,claims);
  },
  9: function reservedMovingSupport(assign,shift,n){
    const start=n,arrival=start+shift,delivery=assign?arrival:start;
    return measure('Emplacement retenu pour la remise',delivery,arrival);
  },
  10: function pairedTransport(assign,more,n){
    const loads=more?[1,n]:[1],porters=[n,1];
    const options=assign?[porters,porters.slice().reverse()]:[porters];
    const valid=options.filter(p=>loads.every((x,i)=>p[i]>=x));
    return compare('Affectations possibles',valid.length,'>',0,{loads,options});
  },
  11: function distantNeighbor(graph,long,n){
    const sites=[0,n+long],neighbors=graph?sites.slice(1):sites.slice(1).filter(x=>x<=n);
    return measure('Voisins annoncés au-delà de la portée',neighbors.filter(v=>v>n),[],sites);
  },
  12: function directedEdge(graph,oneWay,n){
    const roads=oneWay?[[0,n]]:mutual([[0,n]]);
    const predicted=graph?roads:mutual([[0,n]]);
    return measure('Retours non réalisables annoncés',predicted.filter(([a,b])=>!route(roads,a,b)),[],roads);
  },
  13: function stateVertex(graph,changed,n){
    const visits=[[n,0],[n,changed]],ids=visits.map(v=>v.slice(0,graph?2:1).join('/'));
    return measure('États de visite distingués',unique(ids).length,unique(visits.map(v=>v[1])).length,visits);
  },
  14: function regionBottleneck(graph,narrow,n){
    const opening=n-narrow,admitted=graph?n:Math.min(n,opening);
    return compare('Capacité supposée de la composante',admitted,'<=',opening);
  },
  15: function transitionGuard(graph,joint,n){
    const prerequisites=joint?[0,n]:[0],tail=graph?prerequisites.slice():[0];
    return measure('Préconditions de transition omises',prerequisites.filter(x=>!tail.includes(x)),[],tail);
  },
  16: function separatingCut(graph,multiple,n){
    const paths=[[0,1],[1,n+1]];if(multiple)paths.push([0,n],[n,n+1]);
    const proposals=graph?subsets(paths):[[paths[0]]];
    const cut=proposals.sort((a,b)=>a.length-b.length).find(c=>!route(paths.filter(t=>!c.includes(t)),0,n+1));
    return measure('Séparation par une coupure disponible',!!cut,true,{paths,cut:cut??null});
  },
  17: function neighboringFaces(graph,fold,n){
    const incidence=[[0,n]],projected=fold?[[0,0]]:incidence;
    return measure('Face voisine reconstruite',neighbors(graph?incidence:projected,0),[n],projected);
  },
  18: function historicalToll(graph,wear,n){
    const crossings=[0,1],charges=crossings.map(i=>n+wear*i);
    return measure('Coût total prévu',graph?charges[0]*crossings.length:sum(charges),sum(charges),charges);
  },
  19: function cargoVertex(graph,paired,n){
    const next=paired?[n,n+1]:[n],blocked=[n+1];
    const state=graph?next:next.slice(0,1),legal=xs=>xs.every(v=>!blocked.includes(v));
    return measure('Faisabilité avec charge',legal(state),legal(next),{next,blocked});
  },
  20: function decisionDistance(graph,coast,n){
    const transitions=coast?[[0,n]]:range(n).map(i=>[i,i+1]),moves=route(transitions,0,n);
    return measure('Décisions jusqu’au but',graph?moves.steps.length:n,moves.cost,transitions);
  },
  21: function chronologicalRanks(pattern,together,n){
    const timeline=[0,n,n+1-together],rank=timeline.map((t,i)=>pattern?i:unique(timeline).indexOf(t));
    return measure('Simultanéités conservées',unique(rank).length,unique(timeline).length,{rank,timeline});
  },
  22: function periodColumns(pattern,interleaved,n){
    const cycles=[n,n+interleaved],forecast=pattern?cycles.map(()=>n):cycles.slice();
    return measure('Prochains retours prévus',forecast.map(t=>2*t),cycles.map(t=>2*t),cycles);
  },
  23: function durationSpan(pattern,vary,n){
    const lengths=range(n).map(t=>t===0?1+vary:1),line=lengths.flatMap((dt,i)=>range(dt).map(()=>i));
    return measure('Durée de l’épisode',pattern?line.length:lengths.length,sum(lengths),line);
  },
  24: function timeIntersection(pattern,cross,n){
    const starts=[0,n-cross],segments=starts.map(x=>range(n).map(t=>t+x));
    const meetings=pattern?segments[0].filter(t=>segments[1].includes(t)):starts.filter(t=>starts.every(x=>x===t));
    return compare('Dates de rencontre repérées',meetings.length,'>',0,{meetings,segments});
  },
  25: function dependencyLayers(pattern,parallel,n){
    const before=parallel?[]:[[0,1]],calendar=pattern?[0,before.length]:[0,1];
    const possible=before.every(([x,y])=>calendar[x]<calendar[y]);
    return measure('Durée admissible la plus courte',possible?(1+Math.max(...calendar))*n:0,n*(1+before.length),calendar);
  },
  26: function ringChronology(pattern,wrap,n){
    const start=wrap?n-1:0,phases=range(n),predicted=pattern?turns(phases,1)[start]:phases[start+1]??null;
    return measure('Phase suivante',predicted,(start+1)%n,{start,phases});
  },
  27: function datedCrossing(pattern,offset,n){
    const a=[n,0,n],b=[n,0,n+offset],key=t=>t.slice(0,pattern?2:3);
    return measure('Rencontre déduite',same(key(a),key(b)),same(a,b),{a,b});
  },
  28: function marginMap(pattern,distinct,n){
    const deadlines=[2*n,2*n-distinct],margins=deadlines.map(t=>t-n);
    const first=pattern?margins.indexOf(Math.min(...margins)):0;
    return measure('Date limite de la tâche prioritaire',deadlines[first],Math.min(...deadlines),margins);
  },
  29: function branchingHistory(pattern,fork,n){
    const traces=[[0,n],[0,n+fork]],view=t=>pattern?t.join('/'):t[0];
    return measure('Suites identifiables',unique(traces.map(view)).length,1+fork,traces);
  },
  30: function gapAsHole(pattern,irregular,n){
    const dates=[0,1,n+1],expected=irregular?dates:range(n+2),grid=pattern?range(n+2):expected;
    const missing=ts=>ts.filter(t=>!dates.includes(t));
    return measure('Événements manquants proposés',missing(grid),missing(expected),dates);
  },
  31: function directionalStroke(code,reversed,n){
    const path=reversed?[n,0]:[0,n],observed=code?path:sorted(path);
    return measure('Sens de tracé inféré',Math.sign(observed[1]-observed[0]),reversed?-1:1,path);
  },
  32: function currentArgument(code,newValue,n){
    const arg=n+newValue,apply=x=>x*2;
    return measure('Effet du signe',code?apply(arg):apply(n),2*arg,{arg});
  },
  33: function instructionReference(code,remote,n){
    const references=[[0,n]],address=remote?0:n;
    return measure('Opération désignée',code?unambiguous(references,address)??address:address,n,references);
  },
  34: function nextRecipient(code,future,n){
    const sequence=[n,n+1],cursor=code?future:0;
    return measure('Élément traité',sequence[cursor],n+future,sequence);
  },
  35: function guardedInstruction(code,absent,n){
    const actors=absent?[]:[n],trigger=code?actors.includes(n):true;
    return measure('Effet prévu à la seconde lecture',trigger,!absent,actors);
  },
  36: function instructionMultiplicity(code,extra,n){
    const glyph=['incrément',extra?n:1],steps=code?glyph[1]:1;
    return measure('Exécutions de l’instruction',run(0,range(steps),v=>v+1).last,glyph[1],glyph);
  },
  37: function explanatoryAnnotation(code,comment,n){
    const tokens=[{id:0,do:true},{id:n,do:!comment}],executed=tokens.filter(t=>!code||t.do);
    return measure('Marques exécutées',executed.map(t=>t.id),comment?[0]:[0,n],tokens);
  },
  38: function programBoundary(code,several,n){
    const text=several?[0,'|',n]:[0,n],program=[[]];
    for(const t of text)if(t!=='|')program.at(-1).push(t);else if(code)program.push([]);
    return measure('Instructions après lecture',program,several?[[0],[n]]:[[0,n]],text);
  },
  39: function outputAsCommand(code,read,n){
    const signal=n,consumers=read?[[signal,'acte']]:[],picked=code?neighbors(consumers,signal):[];
    return measure('Ordres reconnus en sortie',picked,read?['acte']:[],consumers);
  },
  40: function personalLegend(code,different,n){
    const tables=[[[n,'sol']],[[n,different?'mur':'sol']]];
    const prediction=tables.map((_,i)=>unambiguous(tables[code?i:0],n));
    return measure('Possibilités attribuées à chaque lecteur',prediction,tables.map(v=>v[0][1]),tables);
  },
  41: function deadlineOrder(constraints,urgent,n){
    const due=[2*n,urgent?n:2*n],order=constraints?[0,1].sort((a,b)=>due[a]-due[b]):[0,1];
    return measure('Tâches hors délai',order.filter((x,i)=>n*(i+1)>due[x]),[],{order,due});
  },
  42: function incompatibleSelection(constraints,opposed,n){
    const actions=[n,opposed?-n:n],selected=constraints&&sum(actions)===0?actions.slice(0,1):actions;
    return compare('Effet utile des gestes retenus',sum(selected),'>',0,selected);
  },
  43: function solvencyPath(constraints,prefix,n){
    const actions=constraints&&prefix?[n,-n]:[-n,n],ledger=run(0,actions,(x,y)=>x+y);
    const checked=prefix?ledger.states:[ledger.last];
    return compare('Plus bas solde contrôlé',Math.min(...checked),'>=',0,ledger.states);
  },
  44: function simultaneousRights(constraints,short,n){
    const ends=short?1:2*n,other=constraints?0:n,windows=[[0,ends],[other,other+n]];
    const overlap=Math.min(...windows.map(t=>t[1]))-Math.max(...windows.map(t=>t[0]));
    return compare('Durée d’accès commun',overlap,'>',0,windows);
  },
  45: function transformationLedger(constraints,loss,n){
    const movements=[n,-1];if(loss)movements.push(-1);
    return measure('Stock final prédit',constraints?sum(movements):n-1,n-1-loss,movements);
  },
  46: function matchingEndpoints(constraints,strict,n){
    const first=[0,n],next=constraints?[first[1],n+1]:[0,n+1];
    return measure('Erreur de raccord',strict?Math.abs(first[1]-next[0]):0,0,{first,next});
  },
  47: function causalSort(constraints,history,n){
    const order=constraints?[1,0]:[0,1],dependency=history?[[0,1]]:[];
    const trace=run([],order,(state,k)=>neighbors(dependency,k).every(v=>state.includes(v))?[...state,k]:null);
    return measure('Effets obtenus en ordre causal',trace.states.length-1,2,{order,dependency,amount:n});
  },
  48: function alternateRequirements(constraints,either,n){
    const tasks=[0,n],plans=constraints?subsets(tasks):[tasks],need=either?1:2;
    const best=plans.filter(t=>t.length>=need).sort((a,b)=>a.length-b.length)[0];
    return measure('Obligations accomplies',best.length,need,best);
  },
  49: function integerRepetition(constraints,many,n){
    const needed=many?n+1:n,uses=constraints?Math.ceil(needed/n):1;
    return compare('Quantité produite',uses*n,'>=',needed,{uses});
  },
  50: function assignmentSymmetry(constraints,tied,n){
    const feasible=[[0,n]],matches=tied?[[n,0],[0,n]]:feasible;
    const chosen=constraints?matches.find(t=>t[0]===0):matches[0];
    return compare('Attribution compatible',chosen,'∈',feasible,matches);
  },
  51: function heightOrigin(extent,multiple,n){
    const levels=multiple?[n,n+1]:[n],base=levels.map((_,i)=>i);
    const tops=add(levels,base),heights=extent?subtract(tops,base):tops;
    return measure('Mesures rapportées à zéro',heights,levels,{tops,base});
  },
  52: function signedPosition(extent,cross,n){
    const values=cross?[n,-n]:[n,n],points=values.map(t=>t+n);
    const read=points.map(x=>Math.sign(extent?x-n:Math.abs(x-n)));
    return measure('Polarités reconnues',read,values.map(Math.sign),points);
  },
  53: function contourThreshold(extent,varies,n){
    const values=[n,n],limits=[n,n+varies];
    const predicted=values.map((x,i)=>x>=limits[extent?i:0]);
    return measure('Classement selon la frontière',predicted,subtract(values,limits).map(v=>v>=0),limits);
  },
  54: function timeAsDistance(extent,varies,n){
    const speeds=[1,1+varies],distances=speeds.map(v=>v*n);
    return measure('Durées estimées',extent?distances:distances.map((d,i)=>d/speeds[i]),[n,n],speeds);
  },
  55: function proportionByArea(extent,unequal,n){
    const areas=[1,unequal?n:1],completed=[true,false];
    const proportion=extent?areas[0]/sum(areas):completed.filter(Boolean).length/areas.length;
    return measure('Taux par unités réalisées',proportion,0.5,areas);
  },
  56: function angleDistance(extent,cyclic,n){
    const period=2*n,raw=period-1,arc=Math.min(raw,period-raw);
    return measure('Distance estimée',extent&&cyclic?arc:raw,cyclic?1:raw,{period});
  },
  57: function uncertaintySpan(extent,rangeUnknown,n){
    const possibilities=rangeUnknown?[n-1,n+1]:[n],safeLimit=extent?Math.min(...possibilities):sum(possibilities)/possibilities.length;
    return measure('Cas où le choix est impossible',possibilities.filter(v=>v<safeLimit),[],{safeLimit,possibilities});
  },
  58: function progressVector(extent,opposed,n){
    const start=[0,0],wanted=[n,opposed?-n:n],options=[[1,1],[1,-1]];
    const score=x=>manhattan(x,wanted),move=extent?options.sort((a,b)=>score(a)-score(b))[0]:options[0];
    return compare('Écart après déplacement',score(move),'<',score(start),{wanted,move});
  },
  59: function flowSlope(extent,irregular,n){
    const span=irregular?2:1,delta=span*n;
    return measure('Débit estimé',extent?delta/span:delta,n,{delta,span});
  },
  60: function quotaFrontier(extent,shared,n){
    const capacity=shared?n:2*n,first=Math.ceil(n/2),second=extent?Math.min(n,capacity-first):n;
    return compare('Partage de la réserve',first+second,'<=',capacity,{first,second});
  },
  61: function lightAsWindow(role,window,n){
    const slots=window?[n]:[0,n],when=role?slots[0]:0;
    return compare('Créneau retenu',when,'∈',slots);
  },
  62: function auraBoundary(role,observed,n){
    const samples=[[n-1,0],[n,observed],[n+1,0]];
    const boundaries=role?samples.filter(t=>t[1]).map(t=>t[0]):[];
    return compare('Limite ayant provoqué une réponse',n,'∈',boundaries,samples);
  },
  63: function surfaceAffinity(role,different,n){
    const passable=different?[[0,n]]:[[0,n],[1,n]],actor=1;
    return measure('Sol utilisable par le porteur',neighbors(passable,role?actor:0).includes(n),!different,passable);
  },
  64: function vanishedEntitlement(role,used,n){
    const before=used?[n]:[],now=[],predicted=role?before.filter(x=>!now.includes(x)):[];
    return measure('Droits consommés reconnus',predicted,used?[n]:[],{before,now});
  },
  65: function overlapIdentity(role,overlap,n){
    const centers=overlap?[n,n]:[n,n+1],motion=[1,-1];
    const predictions=centers.map((x,i)=>role?[x,motion[i]]:[x]);
    return measure('Identités suivies malgré le recouvrement',unique(predictions.map(t=>t.join('/'))).length,2,centers);
  },
  66: function functionalBoundary(role,propagate,n){
    const observations=[0,propagate?n:0],predicted=role&&observations[1]!==observations[0];
    return measure('Liaison fonctionnelle prédite',!!predicted,!!propagate,observations);
  },
  67: function permissionIcon(role,changes,n){
    const trials=[[n,true],[n+1,false]],symbol=changes?n+1:n;
    const prediction=role?unambiguous(trials,symbol):true;
    return measure('Admission prévue à la nouvelle lecture',prediction,!changes,{trials,symbol});
  },
  68: function colorCorrespondence(role,shared,n){
    const signatures=[[n,1],[n,shared?0:1]],width=role?2:1;
    return measure('Équivalence proposée',same(...signatures.map(v=>v.slice(0,width))),!shared,signatures);
  },
  69: function laggingAnimation(role,delayed,n){
    const material=n,display=n+delayed;
    return measure('Instant attribué à l’effet',role?material:display,material,{display});
  },
  70: function apparentGround(role,exception,n){
    const ground=range(n+1),blocked=exception?[1]:[];
    const path=role?ground.filter(t=>!blocked.includes(t)):ground;
    return measure('Zones interdites du trajet',path.filter(t=>blocked.includes(t)),[],path);
  },
  71: function mobilityProvider(role,transfer,n){
    const tools=transfer?[0,n]:[n,0],selected=role?tools.findIndex(t=>t>0):0;
    return measure('Moyen de mouvement chez le titulaire',tools[selected],n,tools);
  },
  72: function replaceableSupport(role,many,n){
    const capacity=many?[0,n,n]:[n,0,0],chosen=role?capacity.findIndex(x=>x>=n):0;
    return compare('Capacité du soutien choisi',capacity[chosen],'>=',n,capacity);
  },
  73: function contributorCredit(role,partition,n){
    const amounts=partition?[n-1,n]:[n,0],predicted=role?amounts.indexOf(Math.max(...amounts)):0;
    return measure('Crédit attribué au contributeur',predicted,partition?1:0,amounts);
  },
  74: function changingGuardian(role,relief,n){
    const duty=range(n).map(i=>relief&&i>0?1:0),covered=duty.filter(id=>role||id===0);
    return measure('Périodes de garde reconnues',covered.length,n,duty);
  },
  75: function trajectoryAttribution(role,wall,n){
    const remove=i=>i===wall?0:n,observed=n;
    const predicted=role?[0,1].find(i=>remove(i)!==observed):0;
    return measure('Intervenant modifiant le trajet',predicted,wall,[remove(0),remove(1)]);
  },
  76: function remoteDecision(role,remote,n){
    const message={from:remote?n:0,to:0};
    return measure('Auteur de la décision',role?message.from:message.to,message.from,message);
  },
  77: function reversedProducer(role,flip,n){
    const output=turns([n,-n],flip),producer=role?output.findIndex(x=>x>0):0;
    return compare('Flux sortant de la source désignée',output[producer],'>',0,output);
  },
  78: function qualifiedSubstitutes(role,more,n){
    const capacities=[n,more?n:0],eligible=capacities.flatMap((x,i)=>x>=n?[i]:[]);
    return measure('Remplaçants connus',role?eligible.slice(1):[],more?[1]:[],capacities);
  },
  79: function movingWitness(role,shift,n){
    const frame=[0,shift*n],relative=n;
    return measure('Position attribuée à la mesure',frame[role]+relative,frame[1]+relative,frame);
  },
  80: function nontransferableDuty(role,personal,n){
    const allowed=personal?[0]:[0,n],selected=role?n:0;
    return compare('Mandataire admis',selected,'∈',allowed);
  },
  81: function remappedPalette(translate,shuffle,n){
    const pigment=turns([n,n+1],shuffle),observed=pigment.map((x,i)=>[x,i]);
    const forecast=translate?observed.map(([,i])=>observed.find(t=>t[1]===i)[0]):[n,n+1];
    return measure('Palette par fonction',forecast,pigment,observed);
  },
  82: function remappedCommands(translate,rename,n){
    const transitions=rename?[[0,0],[1,n]]:[[0,n],[1,0]],key=translate?transitions.find(t=>t[1]===n)[0]:0;
    return measure('Changement obtenu',unambiguous(transitions,key),n,transitions);
  },
  83: function transferredPrerequisite(translate,different,n){
    const providers=different?[[1,n]]:[[0,n]],selected=translate?providers[0][0]:0;
    return compare('Précondition obtenue',n,'∈',neighbors(providers,selected),providers);
  },
  84: function intermediateDestination(translate,partial,n){
    const graph=partial?[[0,n],[n,n+1]]:[[0,n]],candidate=translate?closure([0],x=>neighbors(graph,x)).at(-1):n;
    return measure('Dernier lieu requis',candidate,n+partial,graph);
  },
  85: function rearmEvent(translate,changed,n){
    const probes=[[0,1-changed],[n,changed]],event=translate?probes.find(t=>t[1])[0]:0;
    return measure('Réactivation après l’événement choisi',unambiguous(probes,event),1,probes);
  },
  86: function contraryAnalogy(translate,opposite,n){
    const probe=opposite?-1:1,forecast=translate?n*Math.sign(probe):n;
    return measure('Effet extrapolé à une nouvelle amplitude',forecast,opposite?-n:n,{probe});
  },
  87: function translatedUnit(translate,other,n){
    const unit=other?2:1,physical=2*n,steps=translate?physical/unit:physical;
    return measure('Longueur dans le nouveau milieu',steps*unit,physical,{steps,unit});
  },
  88: function requiredRoleSet(translate,missing,n){
    const roles=[0,n],offered=missing?[[0,1]]:[[0,1],[n,2]];
    const matched=translate?roles.filter(r=>neighbors(offered,r).length):[];
    return measure('Correspondances explicitement établies',matched,roles,offered);
  },
  89: function scopedAnalogy(translate,exception,n){
    const sites=range(n+1),banned=exception?[n]:[];
    const predicted=sites.filter(x=>!translate||!banned.includes(x));
    return measure('Cas de transfert interdits',predicted.filter(x=>banned.includes(x)),[],sites);
  },
  90: function changedUtility(translate,reverse,n){
    const effects=[n,-n],utility=x=>reverse?-x:x;
    const pick=translate?effects.sort((a,b)=>utility(b)-utility(a))[0]:n;
    return compare('Utilité de la décision',utility(pick),'>',0,effects);
  },
  91: function portableDiscrimination(adapt,other,n){
    const options=other?[n,n+1]:[0,1],test=adapt?options[0]:0;
    return measure('Réponses différentes à la sonde',unique(options.map(x=>x===test)).length,2,{test,options});
  },
  92: function backgroundRate(adapt,shift,n){
    const readings=[1,1+n*(1+shift)],rate=adapt?(readings[1]-readings[0])/n:1;
    return measure('Variation spontanée par unité',rate,1+shift,readings);
  },
  93: function portableWithdrawal(adapt,silent,n){
    const source=silent?n:0,removed=adapt?source:0;
    return measure('Préparations effectives restantes',[source].filter(t=>t!==removed),[],{removed});
  },
  94: function replacementReadout(adapt,other,n){
    const instruments=other?[[0,0],[1,n+1]]:[[1,n+1],[0,0]],pick=adapt?instruments.find(t=>t[1]!==t[0]):instruments[0];
    return measure('Différence avant et après',pick[1]-pick[0],n,instruments);
  },
  95: function distinguishingContinuation(adapt,fresh,n){
    const pair=fresh?[n,n+1]:[0,1],switchAt=adapt?Math.max(...pair):1;
    const next=pair.map(x=>x>=switchAt);
    return compare('Suites après continuation',next[0],'≠',next[1],{pair,switchAt});
  },
  96: function reusedInduction(adapt,other,n){
    const initial=other?n:0,examples=[initial,initial+2],difference=examples[1]-examples[0];
    return measure('Terme suivant',adapt?examples[1]+difference:4,initial+4,examples);
  },
  97: function transferredLimit(adapt,adjust,n){
    const budget=adjust?2*n+2:n,price=adjust?2:1;
    const cap=adapt?Math.floor(budget/price):n;
    return measure('Achats maximaux',cap,range(budget+1).filter(k=>k*price<=budget).at(-1),{budget,price});
  },
  98: function divergenceLocation(adapt,other,n){
    const plan=range(n+1),observed=plan.slice();observed[other?n:0]++;
    const mismatch=adapt?plan.findIndex((v,i)=>v!==observed[i]):0;
    return measure('Première divergence détectée',mismatch,other?n:0,{plan,observed});
  },
  99: function transferredRecovery(adapt,irreversible,n){
    const graph=irreversible?[]:[[n,0]];
    if(adapt&&irreversible)graph.push([n,1],[1,0]);
    return measure('Retour protégé après erreur',!!route(graph,n,0),true,graph);
  },
  100: function observableRefutation(adapt,lost,n){
    const channels=lost?[]:[0,n],probe=adapt?n:0;
    return compare('Lecture de réfutation',probe,'∈',channels);
  },
};
