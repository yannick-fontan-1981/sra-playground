import {range,sum,unique,sorted,same,mod,measure,compare,add,frequencies,
  groupBy,route,neighbors,run} from './core.mjs';

export const scale={
  1: function scaledStride(grow,local,n){
    const unit=grow?n:1,step=local?unit:1;
    return measure('Pas en unités du terrain',step/unit,1,{step,unit});
  },
  2: function relativeRim(grow,thick,n){
    const width=grow?2*n:2,thickness=thick?width/2:1;
    return measure('Fraction de la largeur couverte par le bord',thickness/width,0.5,{width,thickness});
  },
  3: function apertureClearance(grow,widen,n){
    const radius=grow?n:1,aperture=widen?2*radius+1:3;
    return compare('Diamètre entier',2*radius+1,'<=',aperture);
  },
  4: function radiusInCells(grow,relative,n){
    const cell=1+grow,radius=relative?n*cell:n;
    return compare('Cellules couvertes',Math.floor(radius/cell),'>=',n,{cell,radius});
  },
  5: function ambiguousCenter(grow,half,n){
    const center=n+grow*half/2,candidates=unique([Math.floor(center),Math.ceil(center)]);
    return measure('Centres les plus proches',candidates.length,1,{center,candidates});
  },
  6: function proportionalMargin(grow,relative,n){
    const footprint=grow?2*n:2,margin=relative?footprint/2:1;
    return compare('Marge de capture',margin,'>=',footprint/2,{footprint});
  },
  7: function physicalTariff(grow,fixed,n){
    const unit=grow?2:1,cost=sum(range(n).map(()=>unit)),budget=fixed?n:n*unit;
    return compare('Coût du trajet à la nouvelle taille',cost,'<=',budget,{unit});
  },
  8: function diagonalScale(grow,fixed,n){
    const side=grow?n:1,command=fixed?[1,1]:[side,side];
    return measure('Position du voisin diagonal',command,[side,side]);
  },
  9: function enlargedCollision(grow,full,n){
    const half=grow?n:1,distance=3;
    const overlaps=(a,b)=>a[1]>=b[0]&&b[1]>=a[0];
    const observed=overlaps([-half,half],[distance-half,distance+half]);
    return measure('Collision prévue',distance<=(full?2*half:0),observed,{half,distance});
  },
  10: function areaMaterial(grow,fixed,n){
    const shape=grow?[2,2]:[1,1],pieces=range(n),stock=fixed?n:4*n;
    return compare('Aire de matière consommée',sum(pieces.map(()=>shape[0]*shape[1])),'<=',stock,shape);
  },
  11: function remoteFrontier(wide,shift,n){
    const boundary=n+shift,estimate=wide?boundary:n;
    return measure('Classe selon la frontière prévue',estimate%2,boundary%2,{estimate,boundary});
  },
  12: function regionalDetour(wide,distant,n){
    const links=distant?[[0,n],[n,1]]:[[0,1]],scope=wide?links:links.filter(p=>Math.max(...p)<=1);
    return measure('Accès par les liens retenus',!!route(scope,0,1),!!route(links,0,1),scope);
  },
  13: function localRegularity(wide,exception,n){
    const samples=range(n+1).map(i=>i===n&&exception?0:1);
    const visible=wide?samples:samples.slice(0,2);
    return measure('Règle homogène prédite au centre',Math.min(...visible),samples[0],visible);
  },
  14: function remoteSource(wide,far,n){
    const source=far?n:1,sites=range(wide?n+1:2);
    return compare('Source détectée dans le champ',source,'∈',sites);
  },
  15: function regionalCapacity(wide,common,n){
    const demands=[[0,1],[n,1]],cost=scope=>sum(demands.filter(([x])=>x===0||common&&x<=scope).map(t=>t[1]));
    return measure('Capacité restante calculée',n-cost(wide?n:1),n-cost(n),demands);
  },
  16: function lastOccurrence(wide,far,n){
    const instances=range(n).map(x=>({point:far?x+n:x,eligible:x===0}));
    const within=instances.filter(o=>o.point<=(wide?2*n:1));
    return measure('Exemplaires utiles trouvés',within.filter(o=>o.eligible).length,1,instances);
  },
  17: function neighboringRegime(wide,mixed,n){
    const labels=range(n+3).map(i=>i>1&&mixed?1:0),zone=wide?labels:labels.slice(0,2);
    return measure('Réponse majoritaire appliquée au site',Number(sum(zone)>zone.length/2),labels[0],zone);
  },
  18: function remoteBreak(wide,crack,n){
    const links=range(n).filter(i=>!crack||i<n-1).map(i=>[i,i+1]);
    const end=wide?n:1;
    return measure('Continuité extrapolée',!!route(links,0,end),!!route(links,0,n),links);
  },
  19: function territorialVote(wide,minority,n){
    const votes=range(2*n+1).map(i=>i>=n&&minority?-1:1);
    const estimate=sum(wide?votes:votes.slice(0,n));
    return measure('Signe du vote estimé',Math.sign(estimate),Math.sign(sum(votes)),votes);
  },
  20: function boundaryBalance(wide,exported,n){
    const delta=exported?[-n,n]:[0,0],tracked=wide?delta:delta.slice(0,1);
    return measure('Bilan calculé sur les zones retenues',sum(tracked),sum(delta),delta);
  },
  21: function blockConnectivity(block,pockets,n){
    const edges=range(n+2).filter(x=>!pockets||x!==1).map(i=>[i,i+1]);
    const condensed=edges.map(([x,y])=>[x===0?0:1,y===n+2?2:1]);
    const actual=!!route(edges,0,n+2),predicted=block?!!route(condensed,0,2):actual;
    return measure('Traversée prédite',predicted,actual,edges);
  },
  22: function blockOrientation(block,opposed,n){
    const arrows=[n,opposed?-n:n],directions=arrows.map(Math.sign);
    const prediction=block?arrows.map(()=>Math.sign(sum(arrows))):directions;
    return measure('Directions attribuées',prediction,directions,arrows);
  },
  23: function decisiveMinority(block,rare,n){
    const group=range(n+1).map(i=>i===n?rare:0),actual=Math.max(...group);
    return measure('Réponse prévue par le groupe',block?Number(sum(group)>group.length/2):actual,actual,group);
  },
  24: function entryDependentPrice(block,asymmetric,n){
    const charges=[n,n+asymmetric],entry=1;
    return measure('Estimation de traversée',block?Math.min(...charges):charges[entry],charges[entry],charges);
  },
  25: function rigidMotion(block,deform,n){
    const initial=[0,n],moves=[n,n+deform],after=add(initial,moves);
    return measure('Espacement prévu',block?initial[1]-initial[0]:n+deform,after[1]-after[0],{initial,after});
  },
  26: function occupiedEnvelope(block,hole,n){
    const span=range(2*n+1),sites=span.filter(t=>!hole||t!==n);
    const predicted=block?range(Math.max(...sites)-Math.min(...sites)+1):sites;
    return measure('Emprise supposée',predicted,sites);
  },
  27: function blockBudget(block,large,n){
    const units=large?n*n:n,iterations=block?Math.ceil(units/n):units;
    return compare('Opérations requises',iterations,'<=',n,{units});
  },
  28: function roleMotif(block,detail,n){
    const a=[n,0,1],b=[n,detail,1],signature=v=>block?[v[0],v[2]]:v;
    return measure('Signature du second motif',signature(b),signature(a),{a,b});
  },
  29: function memberPhases(block,offset,n){
    const clocks=range(n).map(i=>i===n-1?offset:0);
    return measure('Phases annoncées',block?clocks.map(()=>clocks[0]):clocks,clocks);
  },
  30: function edgeContention(block,other,n){
    const claims=[[0,1],[1,other]],available=v=>n-sum(v.map(t=>t[1]));
    return measure('Disponibilité estimée à la frontière',available(block?claims.slice(0,1):claims),available(claims),claims);
  },
  31: function transientObservation(sparse,brief,n){
    const signal=brief?[1]:range(n).map(i=>i+1),samples=sparse?[0,n]:range(n+1);
    return compare('Lectures positives',samples.filter(t=>signal.includes(t)).length,'>',0,{signal,samples});
  },
  32: function frequencyFolding(sparse,fast,n){
    const period=fast?2:8*n,interval=sparse?4*n:1,phase=interval%period;
    return measure('Fréquence reconstruite',phase/(period*interval),1/period,{period,interval,phase});
  },
  33: function accumulatedDrift(sparse,tiny,n){
    const interval=sparse?n:1,step=tiny?1:n;
    return compare('Variation entre lectures',interval*step,'>=',n,{interval,step});
  },
  34: function eventOrdering(sparse,close,n){
    const times=close?[1,2]:[1,n+1],period=sparse?n:1;
    const readings=times.map(t=>Math.ceil(t/period));
    return compare('Première lecture du premier événement',readings[0],'<',readings[1],times);
  },
  35: function samplingBudget(sparse,paid,n){
    const samples=range(n*n).filter(i=>!sparse||i%n===0),fees=samples.map(()=>paid);
    return compare('Coût de toutes les lectures',sum(fees),'<=',n,samples);
  },
  36: function skipQuietTime(sparse,long,n){
    const next=long?n*n:n,step=sparse?n:1,checks=Math.ceil(next/step);
    return compare('Lectures pour détecter la modification',checks,'<=',n,{step,next});
  },
  37: function aliasedDirection(sparse,rapid,n){
    const period=4*n,elapsed=sparse?3:1,advance=rapid?n:1;
    const phase=mod(advance*elapsed,period),inferred=phase<=period/2?phase:phase-period;
    return measure('Sens du plus court déplacement lu',Math.sign(inferred),1,{period,phase});
  },
  38: function missedDeadline(sparse,early,n){
    const expires=early?n-1:n,times=range(n).map(i=>i+1).filter(t=>!sparse||t%n===0);
    return compare('Première lecture exploitable',times[0],'<=',expires,times);
  },
  39: function causalInterval(sparse,slow,n){
    const effect=slow?n:1,window=sparse?n:1;
    return compare('Délai jusqu’à la conséquence',effect,'<=',window);
  },
  40: function skippedAlternation(sparse,unequal,n){
    const states=range(2*n).map(i=>unequal?i%2:1),readings=states.filter((_,i)=>!sparse||i%2===0);
    return measure('Effets distingués',unique(readings),unique(states),readings);
  },
  41: function distributedCoordination(large,distributed,n){
    const members=n*(1+large),supervisors=distributed?Math.ceil(members/n):1;
    return compare('Responsabilités couvertes',supervisors*n,'>=',members,{supervisors});
  },
  42: function groupCongestion(large,parallel,n){
    const gates=parallel?1+large:1,schedule=range(n*(1+large)).map(i=>i%gates);
    return compare('Demandes au passage le plus chargé',Math.max(...frequencies(schedule).values()),'<=',n,schedule);
  },
  43: function interactionBudget(large,complete,n){
    const size=large?2*n:n,count=complete?size*(size-1)/2:size-1,budget=n*n;
    return compare('Rencontres à examiner',count,'<=',budget,{size});
  },
  44: function specialistProportion(large,distributed,n){
    const count=n*(1+large),experts=range(count).filter(i=>distributed?i%n===0:i===0);
    return compare('Part de spécialistes',experts.length/count,'>=',1/n,experts);
  },
  45: function minorityVeto(large,absolute,n){
    const opinions=range(n*(1+large)).map(i=>i===n?-1:1);
    return compare('Appui déterminant',absolute?Math.min(...opinions):sum(opinions),'>',0,opinions);
  },
  46: function personalSpace(large,fixed,n){
    const population=n*(1+large),area=fixed?2*n:2*population;
    return compare('Espace par personne',area/population,'>=',2,{population,area});
  },
  47: function reliefCapacity(large,unavailable,n){
    const team=range(n*(1+large)),absent=unavailable?team.slice(0,2):[];
    return compare('Effectif en service',team.filter(x=>!absent.includes(x)).length,'>=',n,absent);
  },
  48: function borderRelays(large,more,n){
    const width=n*(1+large),edges=[[0,n]];
    if(more)edges.push([n,2*n]);
    return measure('Signal parvenu au bord',!!route(edges,0,width),true,edges);
  },
  49: function auditEconomy(large,aggregate,n){
    const members=range(n*(1+large)),size=aggregate?2:1;
    const tests=groupBy(members,x=>Math.floor(x/size));
    return compare('Contrôles avec témoin de groupe',tests.size,'<=',n,{size});
  },
  50: function productionRate(large,demand,n){
    const outputs=range(large?2*n:n).map(()=>1);
    return compare('Production avant échéance',sum(outputs),'>=',demand?n+1:n,outputs);
  },
  51: function tilePhase(many,offset,n){
    const starts=range(many?n:1).map(i=>i*(n+offset)),phases=starts.map(t=>t%n);
    return measure('Phases de raccord',unique(phases),[0],starts);
  },
  52: function assembledSymmetry(many,incompatible,n){
    const pieces=[[-1,1]];if(many)pieces.push(incompatible?[-n,0]:[-n,n]);
    const reflected=pieces.map(t=>sorted(t.map(x=>0-x)));
    return measure('Images des pièces réfléchies',reflected,pieces);
  },
  53: function tileAlternation(many,alternate,n){
    const cells=range(many?n:1).map(i=>alternate&&i%2?-1:1);
    return measure('Orientations sous répétition fixe',cells.map(()=>cells[0]),cells);
  },
  54: function truncatedTile(many,cut,n){
    const pieces=many?2:1,limit=2*n-cut;
    return compare('Position du dernier bord',pieces*n,'<=',limit);
  },
  55: function repeatHierarchy(many,repeated,n){
    const starts=many&&repeated?[0,n,2*n]:[0],offsets=starts.slice(1).map((x,i)=>x-starts[i]);
    return measure('Période entre exemplaires',unique(offsets),[n],starts);
  },
  56: function nestedDetail(many,variable,n){
    const example=[[0,1],[n,1]],test=[[0,1],[n,1+variable]];
    const projection=xs=>many?xs.map(t=>t[0]):xs;
    return measure('Relations conservées dans le motif',projection(test),projection(example),test);
  },
  57: function enclosedPocket(many,joined,n){
    const perimeter=range(4*n),pieces=joined?range(4).map(i=>perimeter.slice(i*n,i*n+n)):[perimeter];
    const boundary=many?pieces.flat():pieces[0];
    return measure('Côtés du contour couverts',unique(boundary).length,perimeter.length,boundary);
  },
  58: function commonPeriod(many,unequal,n){
    const lengths=[n,unequal?n+1:n],period=many?range(n*(n+1)+1).find(t=>t&&lengths.every(x=>t%x===0)):n;
    return measure('Déphasage à la reprise',lengths.map(t=>period%t),[0,0],{lengths,period});
  },
  59: function patternGrowth(many,grow,n){
    const sizes=range(many?3:1).map(k=>grow?n*2**k:n);
    return measure('Dimensions obtenues par répétition fixe',sizes.map(()=>n),sizes);
  },
  60: function relativeAddressing(many,parent,n){
    const index=n-1,offset=parent?n:0,calculated=index+(many?offset:0);
    return measure('Adresse reconstruite',calculated,index+offset,{index,offset});
  },
  61: function plannedLiability(deep,debt,n){
    const due=debt?[[n,1]]:[],horizon=deep?n:1;
    const reserved=sum(due.filter(t=>t[0]<=horizon).map(t=>t[1]));
    return compare('Provision pour règlement',reserved,'>=',sum(due.map(t=>t[1])),due);
  },
  62: function finalTool(deep,irreplaceable,n){
    const available=[0,n],final=irreplaceable?[0]:[0,n];
    const consumed=deep&&irreplaceable?n:0;
    return compare('Moyens encore adaptés au dernier geste',available.filter(t=>t!==consumed&&final.includes(t)).length,'>',0,{consumed,final});
  },
  63: function detourPlanning(deep,required,n){
    const edges=[[0,n-1],[0,-1],[-1,n]];
    if(!required)edges.push([n-1,n]);
    const start=deep?route(edges,0,n).steps[0]:n-1;
    return measure('Issue depuis le premier pas',!!route(edges,start,n),true,{start,edges});
  },
  64: function forecastErrorScale(deep,biased,n){
    const steps=range(deep?n:1),forecast=run(0,steps,x=>x+n),actual=run(0,steps,x=>x+n+biased);
    return compare('Écart cumulé',Math.abs(actual.last-forecast.last),'<=',1,{forecast:forecast.last,actual:actual.last});
  },
  65: function delayedParry(deep,guard,n){
    const replies=guard?[[n,-1]]:[],cover=deep&&replies.length?1:0;
    return compare('Résultat après la riposte',n+cover+sum(replies.map(t=>t[1])),'>=',n,{cover,replies});
  },
  66: function horizonDeadline(deep,urgent,n){
    const examined=deep?range(n*n):range(n),due=urgent?n:n*n;
    return compare('Temps de choix du prochain geste',examined.length,'<=',due);
  },
  67: function informativeWaypoint(deep,clue,n){
    const stops=deep?[0,1,n]:[0],hints=clue?[[1,n]]:[];
    const known=stops.flatMap(x=>neighbors(hints,x));
    return compare('Règle apprise sur le trajet',n,'∈',known,stops);
  },
  68: function scheduledSharing(deep,sameTool,n){
    const tasks=[[0,0,n],[sameTool?0:1,deep?n:1,2*n]];
    const conflict=([i,a,b],[j,c,d])=>i===j&&Math.max(a,c)<Math.min(b,d);
    return measure('Chevauchements du même support',conflict(...tasks),false,tasks);
  },
  69: function lawHorizon(deep,switches,n){
    const predictions=range(deep?n:1).map(i=>switches&&i>0?'autre':'initial');
    return measure('Domaines traversés par la prévision',unique(predictions),['initial'],predictions);
  },
  70: function absorbingChoice(deep,dead,n){
    const edges=[[0,1],[0,n],[n,n+1]];
    if(!dead)edges.push([1,n+1]);
    const selected=deep?route(edges,0,n+1).steps[0]:1;
    return measure('Continuation possible depuis le choix',!!route(edges,selected,n+1),true,{selected,edges});
  },
  71: function stockCycles(large,many,n){
    const stock=n*(1+large),cycle=n;
    return compare('Cycles finançables',Math.floor(stock/cycle),'>=',1+many,{stock,cycle});
  },
  72: function agingSurplus(large,age,n){
    const uses=range(n*(1+large)),usable=uses.filter(t=>!age||t<n);
    return measure('Unités utilisables à temps',usable.length,uses.length,uses);
  },
  73: function stockConversion(large,bonus,n){
    const stock=n*(1+large),tiers=bonus?[2*n]:[];
    return compare('Paliers de conversion accessibles',tiers.filter(t=>stock>=t).length,'>',0,tiers);
  },
  74: function reserveCongestion(large,fixed,n){
    const stock=n*(1+large),volume=fixed?n+1:stock+1;
    return compare('Largeur du passage libre',volume-stock,'>=',1,{volume,stock});
  },
  75: function sizeSurcharge(large,dynamic,n){
    const amount=n*(1+large),fee=dynamic?Math.ceil(amount/n):1;
    return compare('Tarif unitaire',fee,'<=',1,{amount});
  },
  76: function safetyStock(large,loss,n){
    const balance=n*(1+large)-loss;
    return compare('Solde après le prélèvement extérieur',balance,'>=',n);
  },
  77: function autonomousBatches(large,multiple,n){
    const stock=range(n*(1+large)),batches=groupBy(stock,x=>Math.floor(x/n));
    return compare('Lots complets indépendants',Array.from(batches.values()).filter(b=>b.length===n).length,'>=',1+multiple,stock);
  },
  78: function withdrawalRate(large,fixed,n){
    const amount=n*(1+large),rate=fixed?1:amount/n;
    return compare('Quantité retirable avant échéance',n*rate,'>=',amount,{rate});
  },
  79: function upkeepCharge(large,costly,n){
    const units=range(n*(1+large)),maintenance=sum(units.map(()=>costly));
    return compare('Solde après entretien',2*n-maintenance,'>=',n,{maintenance});
  },
  80: function pooledRelief(large,concurrent,n){
    const stock=n*(1+large),requests=[[0,n],[concurrent?0:1,n]];
    const peaks=Array.from(groupBy(requests,t=>t[0]).values()).map(g=>sum(g.map(t=>t[1])));
    return compare('Demande de secours maximale',Math.max(...peaks),'<=',stock,requests);
  },
  81: function mergedSpots(fine,near,n){
    const objects=[0,near?1:n],unit=fine?1:n;
    return measure('Positions distinctes lues',unique(objects.map(x=>Math.floor(x/unit))).length,2,{objects,unit});
  },
  82: function invisibleGap(fine,gap,n){
    const units=range(2*n).filter(x=>!gap||x!==n),step=fine?1:n;
    const seen=unique(units.map(x=>Math.floor(x/step)));
    return measure('Continuité reconstruite',seen.length===2*n/step,units.length===2*n,seen);
  },
  83: function nestedRims(fine,nested,n){
    const radii=nested?[n,n+1]:[n],step=fine?1:n;
    return measure('Contours séparés',unique(radii.map(x=>Math.floor(x/step))).length,radii.length,radii);
  },
  84: function fineModifier(fine,small,n){
    const marks=range(small?1:n),resolution=fine?1:n;
    return compare('Étendue du modificateur',marks.length,'>=',resolution,marks);
  },
  85: function highResolutionNoise(fine,noise,n){
    const signal=range(2*n).map(i=>n+(i%2?noise:0-noise));
    const readout=fine?signal:[sum(signal)/signal.length];
    return measure('Niveaux attribués au motif',unique(readout),[n],signal);
  },
  86: function roundedBalance(fine,edge,n){
    const exact=edge?n-0.25:n+1,readout=fine?exact:Math.round(exact);
    return measure('Décision au seuil',readout>=n,exact>=n,{exact,readout});
  },
  87: function fractionalRegistration(fine,small,n){
    const shift=small?1:n,unit=fine?1:n,estimate=Math.floor(shift/unit)*unit;
    return measure('Position correspondante',n+estimate,n+shift,{unit});
  },
  88: function smallResidual(fine,residual,n){
    const exact=residual?1:0,step=fine?1:n;
    return measure('Absence estimée',Math.floor(exact/step)===0,exact===0,{exact,step});
  },
  89: function resolutionBudget(fine,extended,n){
    const width=extended?n*n:n,cell=fine?1:n;
    return compare('Cases de représentation',Math.ceil(width/cell),'<=',n,{width,cell});
  },
  90: function similarSilhouettes(fine,repeat,n){
    const candidates=[[n,0],[repeat?n:n+1,1]],key=v=>v.slice(0,1+fine);
    const matches=candidates.filter(x=>same(key(x),key(candidates[0])));
    return measure('Correspondances admissibles',matches.length,1,candidates);
  },
  91: function authorizedRepresentative(group,delegate,n){
    const members=range(n),recognized=delegate?members.concat([n]):members;
    const proposed=group?[n]:members;
    return measure('Porteurs de décision sans mandat',proposed.filter(x=>!recognized.includes(x)),[],recognized);
  },
  92: function collectiveYield(group,normalized,n){
    const outputs=range(n).map(x=>2*x+1),average=sum(outputs)/outputs.length;
    return measure('Apport prévu',group?average:sum(outputs),normalized?average:sum(outputs),outputs);
  },
  93: function pathDates(group,incompatible,n){
    const windows=[[n],[incompatible?n-1:n+1]];
    const actual=windows[0].some(x=>windows[1].some(y=>y>x));
    const forecast=group?Math.min(...windows[0])<Math.max(...windows[1]):windows.every(v=>v.length>0);
    return measure('Faisabilité du chemin',forecast,actual,windows);
  },
  94: function collectivePromises(group,duplicate,n){
    const obligations=[n,duplicate?n:n+1],stock=unique(obligations);
    const proposals=group?obligations.map(t=>stock.indexOf(t)):obligations.map((_,i)=>i);
    const bound=proposals.filter(i=>i>=0&&i<stock.length);
    return measure('Demandes couvertes par un moyen distinct',unique(bound).length,obligations.length,{obligations,stock,proposals});
  },
  95: function rigidCollective(group,rigid,n){
    const before=[0,n],moves=group&&!rigid?[1,0]:[1,1],after=add(before,moves);
    return measure('Écart après manœuvre',after[1]-after[0],n,{before,after});
  },
  96: function boundarySubstitute(group,different,n){
    const demands=[[0,n],[1,n]],replacement=[[0,n],[1,n-different]];
    const service=group?replacement:demands.map(([id])=>[id,replacement[0][1]]);
    return measure('Services aux frontières après remplacement',service,demands,replacement);
  },
  97: function collectiveFrames(group,opposite,n){
    const frames=[1,opposite?-1:1],orders=frames.map(k=>group?n:k*n);
    return measure('Effets individuels de l’ordre',orders.map((x,i)=>x*frames[i]),[n,n],{frames,orders});
  },
  98: function delegateCompetition(group,conflict,n){
    const preferences=[[0],[conflict?0:n,n+1]],assigned=[];
    for(const list of preferences)assigned.push(list.find(x=>!group||!assigned.includes(x)));
    return measure('Désignations après priorité',unique(assigned).length,2,assigned);
  },
  99: function memberPrediction(group,mixed,n){
    const responses=range(n+1).map(i=>i===n&&mixed?-1:1);
    return measure('Prévision sur le membre interrogé',group?Math.sign(sum(responses)):responses[n],responses[n],responses);
  },
  100: function relationalRestore(group,memory,n){
    const initial={members:[0,n],links:memory?[[0,n]]:[]},state={members:[0,n],links:[]};
    if(group)state.links=initial.links.map(t=>t.slice());
    return measure('État rétabli avec les liens',state,initial);
  },
};
