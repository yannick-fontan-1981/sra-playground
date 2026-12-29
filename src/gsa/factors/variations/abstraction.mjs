import {range,sum,unique,sorted,same,mod,turns,measure,compare,unambiguous,
  components,manhattan,add,subtract,rotate,route,neighbors,mutual,pairs,run} from './core.mjs';


// Q01.073. A terminal requirement can admit several implementations.
export function realizationsOf(candidates,target,measure,equals=Object.is){
  const wanted=measure(target);
  return candidates.filter(t=>equals(measure(t),wanted));
}
export function commonCandidates(universe,left,right){
  return universe.filter(i=>left.includes(i)&&right.includes(i));
}
function summaryCheck(histories,compress,answer,reduced){
  const rows=histories.map(h=>[reduced?compress(h):h,answer(h)]);
  const unresolved=rows.filter(([key])=>unambiguous(rows,key)==null);
  return measure('Lectures ambiguës après regroupement',unresolved.length,0,rows);
}

const stepsOf=values=>[Math.min(...values),Math.max(...values)];
// Q01.042 can be asked of the observed graph as well as the scaled control.
export function stepRole(step,exits,distinguish=true){
  return distinguish&&neighbors(exits,step).length?'transit':'fin';
}
export const abstraction={
  // Identify which visual cues carry an invariant.
  1: function colorWitness(replace,relearn,n){
    const legends=[[n,'mobile'],[n+1,'obstacle']];
    const actual=legends.map(([ink,role])=>[replace?2*n+1-ink:ink,role]);
    return measure('Fonction lue',unambiguous(relearn?actual:legends,actual[0][0]),'mobile',actual);
  },
  2: function notch(replace,port,n){
    const row=range(2*n+1).map(i=>i===n?'gap':'rim');
    if(replace)row[port?n:0]='tile';
    return measure('Position du seul passage',row.flatMap((v,i)=>v==='gap'?[i]:[]),[n],row);
  },
  3: function texture(replace,textureOnly,n){
    const tokens=[{x:n,mark:[1,0]},{x:2*n,mark:[0,1]}];
    const project=t=>[textureOnly?null:t.x,replace?[1,1]:t.mark];
    const visible=tokens.map(project);
    return compare('Signatures des candidats',visible[0],'≠',visible[1],visible);
  },
  4: function figureGround(replace,blend,n){
    const inks=[n,n+1];
    const background=replace?inks[1]:inks[0];
    const pigment=replace&&!blend?inks[0]:inks[1];
    const strip=[background,...Array(n).fill(pigment),background];
    return measure('Deux transitions du contour',strip.slice(1).filter((x,i)=>x!==strip[i]).length,2,strip);
  },
  5: function insideOrEdge(fill,container,n){
    const square=range(n+2).flatMap(i=>range(n+2).map(j=>[i,j]));
    const rim=([x,y])=>Math.min(x,y,n+1-x,n+1-y)===0;
    const pixels=square.filter(t=>fill||rim(t));
    const visible=container?square.filter(t=>!pixels.includes(t)):pixels.filter(rim);
    return measure(container?'Positions intérieures libres':'Positions de frontière',visible.length,
      square.filter(t=>container?!rim(t):rim(t)).length,{occupied:pixels.length});
  },
  6: function flicker(staticView,isolated,n){
    const sequence=range(n+1).map(i=>i%2);
    const signals=(staticView?[sequence[0]]:sequence);
    const channels=isolated?[unique(signals).length]:[unique(signals).length,n];
    return compare('Intensité du signal discriminant',Math.max(...channels),'>',1,signals);
  },
  7: function elevation(flat,raised,n){
    const pos=[n,2*n,raised?1:0];
    const shadow=flat?pos.slice(0,2):[pos[0]+pos[2],pos[1]+pos[2]];
    return measure('Hauteur reconstruite',manhattan(shadow,pos)/2,pos[2],shadow);
  },
  8: function insignia(erase,needMark,n){
    const members=range(n).map(i=>({badge:erase?0:i,rank:i}));
    const requested=needMark?{badge:n-1}:{rank:n-1};
    const k=Object.keys(requested)[0];
    return measure('Membre identifié',unambiguous(members.map(t=>[t[k],t.rank]),requested[k]),n-1,members);
  },
  9: function substrate(repaint,changes,n){
    const old={ink:n,stiffness:2},coating={ink:n+1,stiffness:5};
    const sheet=repaint?{...coating}:old;
    const material=changes?sheet:old;
    const pressure=10*n;
    return measure('Déformation sous la même pression',pressure/material.stiffness,pressure/old.stiffness,
      {ink:sheet.ink,pressure});
  },
  10: function occlusion(block,localized,n){
    const features=localized?[0,1]:[0,n+1];
    const hidden=block?[0,1]:[0,n];
    const visible=features.filter(i=>!hidden.includes(i));
    return compare('Indices distinctifs encore visibles',visible.length,'>',0,{hidden,visible});
  },
  // Permute labels and relations independently.
  11: function personalRights(swap,credited,n){
    const seats=range(n),memory=credited?[seats[0]]:[];
    const now=swap?turns(seats,1):seats;
    return measure('Bénéficiaires du crédit',memory.map(i=>now[i]),memory,now);
  },
  12: function workstation(swap,personal,n){
    const staff=range(n),roster=swap?turns(staff,1):staff;
    const skills=personal?roster:staff;
    return measure('Outil accessible au poste initial',skills[0],0,roster);
  },
  13: function localDirectory(rename,reindex,n){
    const names=range(n),labels=rename?turns(names,1):names;
    const directory=reindex?turns(names,1):names;
    return measure('Index du destinataire',labels.indexOf(directory[0]),0,{labels,directory});
  },
  14: function delegate(swap,designated,n){
    const team=range(n+1),allowed=designated?[0]:team;
    const seats=team.slice();
    const i=swap?0:2;
    [seats[1],seats[i]]=[seats[i],seats[1]];
    return compare('Identité du représentant',seats[0],'∈',allowed,seats);
  },
  15: function certifiedOrigin(swap,certified,n){
    const goods=range(n).map(id=>({id,lot:id+n}));
    const cargo=swap?turns(goods,1):goods;
    const certificate=goods[0].lot;
    return compare('Lot délivré',cargo[0].lot,'∈',certified?[certificate]:goods.map(g=>g.lot),cargo);
  },
  16: function possession(swap,pinned,n){
    const holders=range(n),contents=swap?turns(holders,1):holders;
    const right=pinned?holders:contents;
    return measure('Titulaire de l’autorisation',right.indexOf(0),contents.indexOf(0),{contents,right});
  },
  17: function separateIdentities(swap,erased,n){
    const jobs=range(n),merged=swap?turns(jobs,1):jobs;
    const marks=erased?merged.map(()=>null):merged;
    const retrieved=marks.map((key,i)=>key??i);
    return measure('Reprise des tâches initiales',retrieved,merged,marks);
  },
  18: function neighborIdentity(swap,links,n){
    const roster=range(n),actors=swap?turns(roster,1):roster;
    const assigned=links?turns(roster,1):roster;
    const responses=roster.map(id=>assigned[actors.indexOf(id)]);
    return measure('Voisins qui répondent à chaque acteur',responses,roster,{actors,assigned});
  },
  19: function independentWitness(swap,independent,n){
    const reports=[{reader:0,ref:n},{reader:swap?1:0,ref:n+independent}];
    return measure('Événements indépendants',unique(reports.map(r=>r.ref)).length,2,reports);
  },
  20: function memberClass(swap,mixed,n){
    const jobs=range(n).map(i=>mixed?i:0),team=swap?turns(jobs,1):jobs;
    return measure('Capacité du remplaçant',team[0],jobs[0],team);
  },
  // Which discrete relations survive an embedding?
  21: function contactOrder(stretch,cross,n){
    const labels=range(n+1);
    const coords=labels.map(i=>stretch?i*i:i);
    if(cross)[coords[0],coords[1]]=[coords[1],coords[0]];
    return measure('Suite des contacts',labels.slice().sort((a,b)=>coords[a]-coords[b]),labels,coords);
  },
  22: function distanceEdges(stretch,metric,n){
    const expected=range(n).map(i=>[i,i+1]);
    const coords=range(n+1).map(i=>i+(stretch&&i>=1?n:0));
    const reached=metric?pairs(range(n+1)).filter(([i,j])=>coords[j]-coords[i]<=1):expected;
    return measure('Relations de proximité',reached,expected,coords);
  },
  23: function closedRegions(stretch,breach,n){
    const width=n*(stretch?2:1);
    const plane=range(width+4).flatMap(x=>range(5).map(y=>[x,y]));
    const air=plane.filter(([x,y])=>!x||!y||x===width+3||y===4||
      y===2&&(x>=2&&x<=width+1||x===1&&breach));
    const regions=components(air,(p,q)=>manhattan(p,q)===1);
    return measure('Composantes intérieures',regions.length-1,1,regions.map(t=>t.length));
  },
  24: function allowedDirection(stretch,invert,n){
    const arcs=range(n).map(i=>[i,i+1,stretch?i+1:1]);
    if(invert)arcs[0]=[1,0,arcs[0][2]];
    return measure('Trajet orienté existant',!!route(arcs,0,n),true,arcs);
  },
  25: function articulation(compress,only,n){
    const graph=range(n).map(i=>[i,i+1]);
    if(!only)graph.push([0,n+1],[n+1,n]);
    const open=graph.filter(edge=>!compress||!edge.includes(1));
    const path=route(mutual(open),0,n);
    return measure('Composante connexe',!!path,true,path?.steps??open);
  },
  26: function incidence(tilt,normal,n){
    const direction=tilt?[1,n]:[0,n],unit=[0,1];
    const cross=direction[0]*unit[1]-direction[1]*unit[0];
    return compare('Écart angulaire admissible',Math.abs(cross),'<=',normal?0:n,direction);
  },
  27: function rangeUnits(stretch,metric,n){
    const path=range(n).map(i=>[i,i+1,stretch?i+1:1]);
    const q=route(path,0,n);
    return compare('Portée requise',metric?q.cost:q.steps.length,'<=',n,path);
  },
  28: function doorway(narrow,width,n){
    const door=narrow?[0]:range(n),footprint=width?[0,1]:[0];
    return measure('Hauteurs franchissables',footprint.filter(x=>door.includes(x)),footprint,door);
  },
  29: function physicalShortcut(closer,touch,n){
    const arcs=range(n).map(i=>[i,i+1]);
    const gap=n+1-(closer?n-1:0)-touch;
    if(gap<=1)arcs.push([0,n]);
    return measure('Distance minimale en arêtes',route(arcs,0,n).cost,n,{gap,arcs});
  },
  30: function cyclicOrder(elongate,reflect,n){
    const ring=[[1,0],[0,1],[-1,0],[0,-1]];
    const yScale=reflect?-1:1;
    const angles=ring.map(([x,y])=>mod(Math.atan2(y*yScale,x*(elongate?n:1)),2*Math.PI));
    return measure('Ordre autour du centre',range(4).sort((a,b)=>angles[a]-angles[b]),range(4),angles);
  },
  // A summary is sufficient only if every history with that summary
  // predicts the same outcome under the requested continuation.
  31: function lastVisit(reduce,all,n){
    const paths=[range(n+1),[0,n]];
    return summaryCheck(paths,h=>[h.at(-1)],h=>all?unique(h).length:h.at(-1),reduce);
  },
  32: function parity(reduce,threshold,n){
    return summaryCheck([[n],[n+2]],h=>sum(h)%2,h=>threshold?sum(h)>n:sum(h)%2===1,reduce);
  },
  33: function factSet(reduce,last,n){
    return summaryCheck([[n,n+1],[n+1,n]],sorted,h=>last?h.at(-1):sorted(h),reduce);
  },
  34: function reopen(reduce,review,n){
    const settled=[[],[]],former=[[n],[n+1]];
    return summaryCheck(settled.map((t,i)=>[former[i],t]),h=>h.at(-1),h=>h[review?0:1],reduce);
  },
  35: function failureMemory(reduce,temporary,n){
    const cases=[[0,n],[1,n]];
    return summaryCheck(cases,h=>h.at(-1),([phase,now])=>temporary?phase===now%2:true,reduce);
  },
  36: function undoPoint(reduce,undo,n){
    return summaryCheck([[0,1,n],[0,n+1,n]],h=>h.at(-1),h=>h.at(undo?-2:-1),reduce);
  },
  37: function period(reduce,drift,n){
    const visits=[[0,n,2*n],[0,n,2*n+drift]];
    return summaryCheck(visits,h=>h[1]-h[0],h=>h[2]+h[2]-h[1],reduce);
  },
  38: function peak(reduce,cumulative,n){
    const records=[[n,0],[n,n]];
    return summaryCheck(records,h=>Math.max(...h),h=>(cumulative?sum(h):Math.max(...h))>n,reduce);
  },
  39: function countSources(reduce,reuse,n){
    const claims=[[n,n+1],[n,reuse?n:n+1]];
    return summaryCheck(claims,h=>h.length,h=>unique(h).length,reduce);
  },
  40: function eventWindow(reduce,repeated,n){
    const hits=repeated?[[0,n+1],[1,n+1]]:[[n],[n+1]];
    return summaryCheck(hits,h=>h.at(-1),h=>h.at(-1)-h[0],reduce);
  },
  // Functional identification is tested against a later consequence.
  41: function beneficiary(effect,separate,n){
    const display=0,balance=range(n).map(()=>0);
    balance[separate?n-1:display]+=n;
    const id=effect?balance.findIndex(x=>x>0):display;
    return measure('Gain du bénéficiaire désigné',balance[id],n,balance);
  },
  42: function arrivalRole(effect,transport,n){
    const exits=transport?[[n,n+1]]:[],step=n;
    const classification=stepRole(step,exits,effect);
    return measure('Rôle de l’étape',classification,transport?'transit':'fin',exits);
  },
  43: function orientedFrame(effect,attached,n){
    const original=[1,0],frame=attached?rotate(original):original;
    const motion=frame.map(x=>x*n);
    return measure('Axe estimé',effect?motion.map(Math.sign):original,frame,motion);
  },
  44: function firstCause(effect,latent,n){
    const trail=range(n).map(i=>({source:i,next:i+1,visible:!latent||i===n-1}));
    const first=trail.find(t=>effect||t.visible);
    return measure('Origine reconstruite',first.source,0,trail);
  },
  45: function executor(effect,relay,n){
    const chain=range(relay?n:1),actual=chain.at(-1);
    const output=chain.map(i=>({id:i,completed:i===actual}));
    return measure('Exécutant désigné',effect?output.find(t=>t.completed).id:chain[0],actual,chain);
  },
  46: function movingSupport(effect,moving,n){
    const initial=[1,1],trace=range(n).map(i=>add(initial,[i*moving,0]));
    const destination=effect?trace.at(-1):initial;
    return measure('Distance à l’appui lors du contact',manhattan(trace.at(-1),destination),0,trace);
  },
  47: function futureCost(effect,deferred,n){
    const bills=[[n,0],[n,deferred*n]];
    const prices=bills.map(t=>effect?sum(t):t[0]);
    return measure('Équivalence des deux devis',prices[0]===prices[1],sum(bills[0])===sum(bills[1]),bills);
  },
  48: function refusalIdentity(effect,onlyFailure,n){
    const rows=range(n).map(i=>({mark:onlyFailure?0:i,response:i===0?'refus':'accord'}));
    const key=t=>effect?t.response:t.mark;
    return measure('Réponse refusée',unambiguous(rows.map(t=>[key(t),t.response]),key(rows[0])),'refus',rows);
  },
  49: function indicator(effect,decoupled,n){
    const display=true,open=route(decoupled?[]:[[0,n]],0,n);
    const claim=effect?!!open:display;
    return measure('Droit de passage estimé',claim,!!open,{display,path:open?.steps??[]});
  },
  50: function localClass(effect,personal,n){
    const observers=[[n,'sol'],[n,personal?'mur':'sol']];
    const accessible=observers.map(t=>t[1]==='sol');
    const projection=effect?accessible.indexOf(accessible[1]):0;
    return measure('Classe appliquée au porteur',observers[projection][1],observers[1][1],accessible);
  },
  51: function broker(remove,feedback,n){
    const peers=[n,n+feedback],prior=peers[0]*2;
    const projected=remove?prior:peers.at(-1)*2;
    return measure('Prochaine contribution du relais',projected,peers[1]*2,peers);
  },
  52: function fixedAttribute(remove,newContext,n){
    const training=[1,n],test=[1,n+newContext];
    const observed=remove?[test[0],training[1]]:test;
    return measure('Prédiction sur le second contexte',sum(observed),sum(test),{training,test});
  },
  53: function stalledTarget(remove,intercept,n){
    const path=range(n+1).map(i=>n+Math.floor(i/n));
    const deadline=intercept?n:n-1;
    return measure('Point d’interception',path[remove?0:deadline],path[deadline],path);
  },
  54: function duplicate(remove,obscured,n){
    const readable=[remove?null:n,obscured?null:n].filter(x=>x!=null);
    return measure('Symbole encore lisible',readable[0]??null,n,readable);
  },
  55: function sharedOccupancy(remove,common,n){
    const crossings=[[-1,n,-2],[-3,common?n:n+1,-4]];
    const simultaneous=crossings[0].every((p,i)=>crossings[1][i]!==p);
    const delay=remove?0:Number(!simultaneous);
    return measure('Conflits de passage',crossings[0].filter((p,i)=>p===crossings[1][i-delay]).length,0,crossings);
  },
  56: function nuisance(remove,causal,n){
    const observation={core:n,detail:2},rule=t=>t.core+t.detail;
    const forecast=rule({...observation,...remove&&{detail:0}});
    return measure('Valeur après intervention',forecast,n+2*causal,observation);
  },
  57: function outdated(remove,moved,n){
    const address=[n,n+moved],record=remove?null:address[0];
    const located=record??address.at(-1);
    return measure('Adresse d’accès',located,address.at(-1),address);
  },
  58: function ordinalGap(remove,margin,n){
    const examples=[[0,1],[0,n+1]];
    return summaryCheck(examples,([x,y])=>Math.sign(y-x),([x,y])=>y-x>=(margin?n:1),remove);
  },
  59: function reserveInterval(remove,last,n){
    const need=last?n:n-1;
    return summaryCheck([[n-1],[n]],()=>[n-1,n],h=>h[0]>=need,remove);
  },
  60: function contextMode(remove,dependent,n){
    return summaryCheck([[0,n],[1,n]],h=>h[1],([mode,x])=>x+(mode&&dependent?-1:1),remove);
  },
  61: function viewpointCommand(reverse,adapt,n){
    const wanted=[n,0],command=adapt?rotate(wanted,2*reverse):wanted;
    return measure('Direction physique',rotate(command,2*reverse),wanted,command);
  },
  62: function relativeOrigin(other,recenter,n){
    const carrier=[n*other,0],point=[n+1,n-1];
    return measure('Déplacement relatif',subtract(point,recenter?carrier:[0,0]),subtract(point,carrier),carrier);
  },
  63: function receiverView(other,receiver,n){
    const endpoints=[[0,0],[n,0]],signal=[1,n];
    const read=i=>subtract(signal,endpoints[i]);
    return measure('Coordonnée du signal',read(other),read(receiver),{signal,endpoints});
  },
  64: function visibility(other,hidden,n){
    const occluder=hidden?[1]:[];
    const ray=other?range(n+1):range(n+1).map(i=>0-i);
    return measure('Intersections avant la cible',ray.slice(0,-1).filter(x=>occluder.includes(x)),[],ray);
  },
  65: function internalNode(other,adapt,n){
    const node=[n,1],coordinates=rotate(node,other);
    return measure('Nœud du graphe repéré',rotate(coordinates,adapt?-other:0),node,coordinates);
  },
  66: function privilegedView(other,exclusive,n){
    const keys=exclusive?[[],[n]]:[[n],[n]];
    return measure('Indices nouveaux',keys[other].filter(x=>!keys[0].includes(x)),[n],keys);
  },
  67: function remoteView(other,remote,n){
    const sensors=[n,n*2],reach=remote?n*2:n;
    return compare('Portée du témoin',sensors[other],'>=',reach,sensors);
  },
  68: function legend(other,local,n){
    const marks=[['A',n],['A',n+local]];
    return measure('Sens du symbole commun',marks[0][1],marks[other][1],marks);
  },
  69: function verso(other,flipped,n){
    const faces=[range(n),range(n)];
    if(flipped)faces[1].reverse();
    return measure('Indications encore exactes',faces[other],faces[0],faces);
  },
  70: function corroboration(other,required,n){
    const universe=range(n+1),evidence=required?[[0,1],[1,n]]:[[0],[0]];
    const open=commonCandidates(universe,evidence[0],evidence[other]);
    return measure('Incertitude levée',Math.min(1,evidence[0].length-open.length),1,{evidence,open});
  },
  // Replace a named goal with an admissible set. Test for lost clauses.
  71: function exitClass(broad,named,n){
    const goals=range(n),allowed=named?[goals.at(-1)]:goals;
    const selected=broad?goals[0]:goals.at(-1);
    return compare('Sortie retenue',selected,'∈',allowed,goals);
  },
  72: function reachOrStay(broad,mustStay,n){
    const path=broad?[0,n,n+1]:[0,n,n];
    const evaluation=mustStay?path.slice(-1):path;
    return compare('Position requise',n,'∈',evaluation,path);
  },
  73: function realizations(broad,second,n){
    const examples=[[n,0],[n-1,1]],target=examples[0];
    const candidates=examples.slice(0,second+1);
    const accepted=broad?realizationsOf(candidates,target,sum):realizationsOf(candidates,target,t=>t,same);
    return compare('Réalisations distinctes',accepted.length,'>',1,accepted);
  },
  74: function flexiblePrice(broad,discount,n){
    const prices=[n+1,n+1-discount],available=prices.slice(0,1+broad);
    return compare('Dépense minimale à effet égal',Math.min(...available),'<',prices[0],prices);
  },
  75: function absence(broad,exclude,n){
    const outcome=broad?[n,0]:[n],prohibited=exclude?[0]:[];
    return measure('Présences interdites',outcome.filter(x=>prohibited.includes(x)),[],outcome);
  },
  76: function symmetricGoal(broad,oriented,n){
    const base=[n,1],poses=range(4).map(i=>rotate(base,i));
    return compare('Orientation choisie',poses[broad],'∈',oriented?[base]:poses);
  },
  77: function compositionQuota(broad,quota,n){
    const offered=[...Array(n).fill(0),1],take=broad?offered.slice(0,n):offered.slice(1);
    return compare('Unités de la classe imposée',take.filter(Boolean).length,'>=',quota,take);
  },
  78: function apparentEnd(broad,residual,n){
    const requirements=range(n+residual),credited=range(broad?n:requirements.length);
    return measure('Obligations ouvertes',requirements.filter(i=>!credited.includes(i)),[],credited);
  },
  79: function sharedService(broad,personal,n){
    const delivered=range(n).map(i=>broad?0:i);
    const records=personal?unique(delivered):delivered;
    return measure('Services recevables',records.length,n,delivered);
  },
  80: function relativeGoal(broad,move,n){
    const leader=n*move,slot=leader+1;
    const destination=broad?leader+1:1;
    return measure('Arrivée près du porteur',destination,slot,{leader});
  },
  // Keep internal boundaries when changing the decision unit.
  81: function interruptions(block,interloper,n){
    const messages=block?[range(n)]:range(n).map(i=>[i]);
    const gaps=messages.slice(1).map((_,i)=>i+1);
    return measure('Interventions insérées',interloper?gaps.slice(0,1):[],[],gaps);
  },
  82: function interiorReturn(block,middle,n){
    const restore=block?[0,n]:range(n+1);
    return compare('Point de reprise demandé',middle?Math.floor(n/2):0,'∈',restore);
  },
  83: function acknowledgments(block,confirm,n){
    const packets=block?[Array(n).fill(1)]:range(n).map(()=>[1]);
    const counts=packets.map(xs=>confirm?unique(xs).length:xs.length);
    return measure('Gestes individuellement reconnus',sum(counts),n,counts);
  },
  84: function emissionBudget(block,fixed,n){
    const packets=block?[n]:Array(n).fill(1);
    const prices=packets.map(size=>size+fixed);
    return compare('Prix des envois',sum(prices),'<=',n+1,prices);
  },
  85: function midcourse(block,fork,n){
    const planned=1,steps=range(n).map(i=>i&&fork?-1:1);
    const actual=steps.map(t=>block?planned:t);
    return measure('Instructions exécutées après retour',actual,steps);
  },
  86: function boundaryValidation(block,temporary,n){
    const values=temporary?[n,0,n]:[n,n,n];
    const checkpoints=block?values.slice(-1):values;
    return measure('États hors invariant aux contrôles',checkpoints.filter(v=>v!==n),[],values);
  },
  87: function sessionOwner(block,locked,n){
    const owners=range(n).map(i=>block?0:i);
    const denied=owners.filter(id=>locked&&id!==owners[0]);
    return measure('Gestes rejetés par le verrou',denied.length,0,owners);
  },
  88: function parcelUnit(block,perMessage,n){
    const receipts=block?[n]:Array(n).fill(1);
    return compare('Quantité facturée',perMessage?receipts.length:sum(receipts),'<',n,receipts);
  },
  89: function internalOrder(block,dependent,n){
    const order=range(n);
    if(block)order.reverse();
    const edges=dependent?range(n-1).map(i=>[i,i+1]):[];
    return measure('Précédences enfreintes',edges.filter(([x,y])=>order.indexOf(y)<order.indexOf(x)),[],order);
  },
  90: function atomicFailure(block,denied,n){
    const moves=range(n).map(i=>i===n-1&&denied?0:1);
    const trial=run(0,moves,(state,t)=>t?state+1:null);
    return measure('Acquis restant après envoi',block&&!trial.ok?0:trial.last,sum(moves),moves);
  },
  // Test relation-only predictions on a second observation.
  91: function backdrop(relation,repaint,n){
    const template=[0,n,0],view=[repaint,n,repaint];
    const signature=xs=>relation?xs.map(x=>x===n):xs;
    return measure('Signature du motif',signature(view),signature(template),view);
  },
  92: function commonShift(relation,shift,n){
    const base=[0,n],later=base.map(x=>x+shift*n);
    const key=t=>relation?subtract(t,[t[0],t[0]]):t;
    return measure('Reconnaissance de l’écart',unambiguous([[key(base),n]],key(later)),n,later);
  },
  93: function veto(relation,veto,n){
    const votes=Array(n).fill(true).concat(!veto);
    const considered=relation?votes.slice(0,n):votes;
    return measure('Approbation collective',considered.every(Boolean),votes.every(Boolean),votes);
  },
  94: function relocatedOrigin(relation,move,n){
    const indices=range(n),offset=move*n;
    const targets=indices.map(i=>i+offset);
    const mapping=indices.map(i=>targets.indexOf(i+(relation?offset:0)));
    return measure('Correspondance des indices',mapping,indices,targets);
  },
  95: function symmetricAmbiguity(relation,tie,n){
    const features=[[0,n],[1,n+1-tie]];
    const key=([id,d])=>relation?[d]:[id,d];
    return measure('Nombre de correspondants',features.filter(f=>same(key(f),key(features[0]))).length,1,features);
  },
  96: function signOnly(relation,minimum,n){
    const samples=[n,2*n];
    return summaryCheck(samples.map(x=>[x]),h=>Math.sign(h[0]),([x])=>x>=(minimum?n+1:1),relation);
  },
  97: function boundaryProjection(relation,move,n){
    const first=range(n),second=first.map(t=>t+n*move);
    const mapped=relation?first.map(t=>t+second[0]-first[0]):first;
    return measure('Coordonnées des bords',stepsOf(mapped),stepsOf(second));
  },
  98: function recoverableDetail(relation,query,n){
    const source={key:'a',precision:n};
    const compressed=relation?{key:source.key}:source;
    const fetched=query?new Map([[source.key,n]]):new Map();
    return measure('Détail restitué',compressed.precision??fetched.get(compressed.key)??null,n,compressed);
  },
  99: function lineage(relation,copy,n){
    const roots=[{id:n,form:0},{id:n+1,form:0}];
    const child={...roots[copy]};
    const parent=relation?roots.find(t=>t.form===child.form):roots.find(t=>t.id===child.id);
    return measure('Parent attribué',parent.id,child.id,roots);
  },
  100: function rankOnly(relation,exact,n){
    const grades=[[n,2*n],[n,2*n+1]];
    return summaryCheck(grades,([x,y])=>x<y,([x,y])=>exact?y-x===n:y>x,relation);
  },
};
