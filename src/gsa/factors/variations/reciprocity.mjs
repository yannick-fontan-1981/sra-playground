import {range,sum,unique,turns,measure,compare,manhattan,add,rotate,route,
  neighbors,mutual} from './core.mjs';

export const coarseIndex=(x,pitch)=>Math.floor(x/pitch);
// Q04.022 adds an edge in a separate candidate world. Q04.028 asks
// what actually came out of that end, including contradictory answers.
export const counterpartGraph=(observed,reciprocal)=>reciprocal?mutual(observed):observed;
export const outlets=(links,site)=>neighbors(links,site);
export const reciprocity={
  // Ownership, claims, debts and roles need not follow the object.
  1: function alienation(right,both,n){
    const grants=both?[n,n+1]:[n];
    return compare('Titulaire de la remise',n+right,'∈',grants);
  },
  2: function loan(right,outstanding,n){
    const debt=outstanding?[[1,0,n]]:[];
    const order=[right,1-right,n];
    return compare('Paiement compensant une dette',order,'∈',debt);
  },
  3: function consent(right,both,n){
    const recipients=both?[n,n+1]:[n+1];
    return compare('Receveur',n+1-right,'∈',recipients);
  },
  4: function reserveLocation(right,remote,n){
    const deposits=[0,0];deposits[remote]+=n;
    return compare('Disponibilité du donneur',deposits[right],'>=',n,deposits);
  },
  5: function routeLiability(right,payer,n){
    const price=n+1,balances=[n,n];balances[payer]++;
    return compare('Solde pour le trajet',balances[right],'>=',price,balances);
  },
  6: function noReturn(right,stamped,n){
    const stamp=stamped?n:null,recipient=n+1-right;
    return compare('Destinataire distinct de l’origine',recipient,'≠',stamp);
  },
  7: function cleanVessel(right,used,n){
    const containers=used?[[n],[]]:[[],[]];
    return measure('Résidu dans le contenant',containers[right].length,0,containers);
  },
  8: function witnessedDelivery(right,present,n){
    const arrival=1-right,watch=present?[[n],[]]:[[],[]];
    const requirements=[1,0];
    return compare('Témoins au lieu de remise',watch[arrival].length,'>=',requirements[arrival],watch);
  },
  9: function inKind(right,replica,n){
    const holdings=[{id:0,amount:n},{id:replica,amount:n}];
    const key=right?'id':'amount';
    return measure('Propriété requise à la restitution',holdings[right][key],holdings[0][key],holdings);
  },
  10: function trust(right,defaulted,n){
    const ledger=defaulted?[[n+1,'défaut']]:[];
    return measure('Défauts du donneur',neighbors(ledger,n+right),[],ledger);
  },
  11: function anchoring(second,fixed,n){
    const mass=[n,n],free=mass.map((v,i)=>i===fixed?0:n/v);
    return compare('Distance de mouvement',free[second],'>',0,free);
  },
  12: function pullTransmission(second,twoWay,n){
    const ends=[0,n],arcs=twoWay?mutual([[0,n]]):[[0,n]];
    return measure('Réponse en bout de liaison',!!route(arcs,ends[second],ends[1-second]),true,arcs);
  },
  13: function reactionDelay(second,held,n){
    const transit=[n,2*n],duration=held?2*n:n;
    return compare('Durée de propagation',transit[second],'<=',duration,transit);
  },
  14: function impactFace(second,reverse,n){
    const centers=[0,3*n],direction=Math.sign(centers[1-second]-centers[second]);
    return measure('Normale de la face en contact',direction,[1,-1][reverse],centers);
  },
  15: function breakaway(second,strong,n){
    const friction=[n-1,n],force=n+strong;
    return compare('Force appliquée',force,'>',friction[second],friction);
  },
  16: function recoilSpace(second,wall,n){
    const start=[0,n],obstacles=wall?[n+1]:[];
    const next=start[second]+Math.sign(start[second]-start[1-second]);
    return measure('Contact pendant le recul',obstacles.includes(next),false,{next,obstacles});
  },
  17: function impulse(second,inMotion,n){
    const direction=1-2*second,initial=inMotion?n:0;
    const impulse=direction*n;
    return compare('Quantité de mouvement projetée',(initial+impulse)*direction||0,'>',0,{initial,impulse});
  },
  18: function relayBehind(second,third,n){
    const positions=[0,n],holders=third?[-n,2*n]:[2*n];
    const point=positions[1-second]+(positions[1-second]-positions[second]);
    return compare('Point de réception supplémentaire',point,'∈',holders);
  },
  19: function reflection(second,reflecting,n,{firstWall=0}={}){
    const walls=[firstWall,reflecting],outward=n*(1-2*second);
    const face=1-second,contact=face?2*n:-n,returning=0-outward*walls[face];
    const arrival=contact+returning;
    return measure('Lieu atteint après le rebond',arrival,n*face,{contact,returning,walls});
  },
  20: function priorRelease(second,release,n){
    const unlocked=[0,release?n:n+1];
    return compare('Date de déverrouillage',unlocked[second],'<=',n,unlocked);
  },
  21: function valve(back,reverse,n){
    const inlet=[0,n],direction=inlet[1-back]-inlet[back];
    return measure('Sens à la vanne',Math.sign(direction),reverse?-1:1);
  },
  22: function pairedWire(back,added,n){
    const links=counterpartGraph([[0,n]],added);
    return compare('Liaison nécessaire',[back*n,(1-back)*n],'∈',links);
  },
  23: function uphill(back,steep,n){
    const heights=[steep?2*n:n,0],rise=heights[1-back]-heights[back];
    return compare('Dénivelé positif',Math.max(0,rise),'<=',n,heights);
  },
  24: function earnedReturn(back,recorded,n){
    const tickets=recorded?[[0,n],[n,0]]:[[0,n]];
    return compare('Trajet autorisé par l’historique',[n*back,n*(1-back)],'∈',tickets);
  },
  25: function buffer(back,filled,n){
    const contents=[filled*n,0];
    return compare('Occupation du tampon aval',contents[1-back],'<',n,contents);
  },
  26: function creatorPort(back,remote,n){
    const installed=[n,n+1],owner=installed[remote];
    return measure('Origine du passage',installed[back],owner,installed);
  },
  27: function delayedReverse(back,stabilized,n){
    const activated=[n,n+1],date=n+stabilized;
    return compare('Première transmission autorisée',activated[back],'<=',date,activated);
  },
  28: function oneWayBranch(back,divert,n){
    const table=[[0,n],[n,divert?n+1:0]];
    return measure('Première sortie',outlets(table,n*back),[n*(1-back)],table);
  },
  29: function contest(back,priority,n){
    const requests=[{dir:back,time:n}];
    if(priority)requests.push({dir:0,time:n-1});
    return measure('Direction prioritaire',requests.slice().sort((x,y)=>x.time-y.time)[0].dir,back,requests);
  },
  30: function relativeAddress(back,absolute,n){
    const endpoints=[0,n],base=absolute?0:endpoints[back],distance=back?-n:n;
    return measure('Adresse physique du récepteur',base+distance,endpoints[1-back],{base,distance});
  },
  31: function commonSight(other,clear,n){
    const eye=[-n,n][other],screens=clear?[]:[1];
    const intersections=screens.filter(p=>p*(p-eye)<0);
    return measure('Écrans entre l’observateur et le point commun',intersections.length,0,{eye,screens});
  },
  32: function localRight(other,local,n){
    const gaze=[[0,n],[0,-n]],right=gaze.map(([,y])=>[y,0]);
    return measure('Droite annoncée',right[local?other:0],right[other],gaze);
  },
  33: function foregroundMember(other,front,n){
    const depth=[n,n];depth[front]--;
    return measure('Distance du sujet retenu',depth[other],Math.min(...depth),depth);
  },
  34: function legendAccess(other,shared,n){
    const pages=[range(n),shared?range(n):[]],symbols=[0,n-1];
    return measure('Indices requis sans explication',symbols.filter(i=>!pages[other].includes(i)),[],pages);
  },
  35: function witnessReach(other,remote,n){
    const observers=[[0,0],[n,remote]],target=[0,0];
    return compare('Écart à la cible',manhattan(observers[other],target),'<=',n,observers);
  },
  36: function firsthand(other,actor,n){
    const relation=[n+actor,2*n];
    return compare('Auteur du relevé',n+other,'∈',relation);
  },
  37: function twoReceipts(other,signed,n){
    const letters=mutual([[0,n]]).map(([from,to])=>({from,to,seal:signed?from:null}));
    const receipts=letters.filter(t=>t.seal===t.from&&t.to===other*n);
    const verified=receipts.filter(t=>letters.some(u=>u.from===t.to&&u.to===t.from&&u.seal===u.from));
    return measure('Destinataires avec double accusé',verified.map(t=>t.to),[n],letters);
  },
  38: function sightEpoch(other,late,n){
    const times=[n-1,n-1+late],history=[[0,'initial'],[n,'modifié']];
    const state=history.filter(([t])=>t<=times[other]).at(-1)[1];
    return measure('État au moment du relevé',state,history[0][1],times);
  },
  39: function complementaryAxes(other,share,n){
    const candidates=[[0,0],[0,n],[n,0]],readers=share&&other?[0,1]:[other];
    const possible=candidates.filter(p=>readers.every(axis=>p[axis]===0));
    return measure('Positions encore possibles',possible,[[0,0]],{candidates,readers});
  },
  40: function stereoDepth(other,deep,n){
    const eye=other*n,depth=deep?2:1,projection=(0-eye)/depth;
    return measure('Position reconstruite sur le plan de référence',projection+eye,0,{eye,depth});
  },
  41: function controlTransfer(second,handed,n){
    const log=[[0,0]];if(handed)log.push([n,1]);
    return measure('Signataire de la dernière consigne',second,log.at(-1)[1],log);
  },
  42: function latentSelection(second,clear,n){
    const active=new Set(clear?[]:[n]);active.add(n+second);
    return measure('Sélection finale',[...active],[n+second]);
  },
  43: function operatorBearing(second,rebase,n){
    const bases=[[n,0],[0,n]];
    return measure('Commande dans le plan commun',rotate([n,0],rebase).map(x=>x||0),bases[second]);
  },
  44: function handTool(second,move,n){
    const pockets=[[n],[]];
    if(move)pockets[1].push(pockets[0].pop());
    return compare('Instrument requis',n,'∈',pockets[second],pockets);
  },
  45: function incumbentAssent(second,allow,n){
    const orders=[[0,0,n]];
    if(allow)orders.push([0,1,n]);
    return compare('Accord pour la commande',[0,second,n],'∈',orders);
  },
  46: function operatorRange(second,out,n){
    const stations=[[-n,0],[n,out]],target=[0,0];
    return compare('Portée de l’action',manhattan(stations[second],target),'<=',n,stations);
  },
  47: function delegationExpiry(second,expired,n){
    const terms=[[0,2*n],[1,expired?n-1:n]],now=n;
    return compare('Jour de la commande',now,'∈',range(terms[second][1]+1).filter(t=>t>=terms[second][0]),terms);
  },
  48: function operatorProgram(second,writer,n){
    const directory=new Map([[writer,range(n)]]);
    return measure('Programme chargé pour le titulaire',directory.get(second)??null,range(n));
  },
  49: function reliefDriver(second,live,n){
    const heartbeat=[live?n:n-2,n-1];
    const eligible=heartbeat.map((time,id)=>({time,id})).filter(t=>n-t.time<=1);
    return measure('Premier opérateur joignable',eligible[0].id,second,heartbeat);
  },
  50: function exclusiveCustody(second,owned,n){
    const locks=owned?[[n,0]]:[];
    return measure('Objets sous garde incompatible',locks.filter(([,owner])=>owner!==second),[],locks);
  },
  51: function skillCoverage(swap,cross,n){
    const skill=[0,1].map(i=>cross?[n,n+1]:[n+i]),duties=[n+swap,n+1-swap];
    return measure('Tâches sans qualification',duties.filter((d,i)=>!skill[i].includes(d)),[],skill);
  },
  52: function fixedWorkplace(swap,follow,n){
    const usual=[0,n],jobs=turns(usual,swap),access=follow?jobs:usual;
    return measure('Déplacements manquants vers les postes',jobs.map((x,i)=>Math.abs(access[i]-x)),[0,0],{jobs,access});
  },
  53: function handoffProgress(swap,file,n){
    const marks=[[0,n],[1,n-1]],jobs=turns([0,1],swap);
    const retained=jobs.map((job,i)=>marks[file?job:i]).filter(([id],i)=>jobs[i]===id);
    return measure('Travail récupéré',sum(retained.map(t=>t[1])),sum(marks.map(t=>t[1])),retained);
  },
  54: function transferDeadline(swap,unequal,n){
    const work=turns([n,2*n],swap),due=[unequal?n:2*n,2*n];
    return compare('Retard maximal',Math.max(...work.map((t,i)=>t-due[i])),'<=',0,{work,due});
  },
  55: function independentReview(swap,self,n){
    const authors=self?[1,0]:[n,n+1],reviews=turns([0,1],swap);
    return measure('Auteurs vérifiant leur propre production',reviews.filter((i,k)=>i===authors[k]),[],authors);
  },
  56: function workloadExchange(swap,heavy,n){
    const loads=turns([heavy?2*n:n,n],swap),free=[2*n,n];
    return compare('Temps libre minimal',Math.min(...free.map((budget,i)=>budget-loads[i])),'>=',0,loads);
  },
  57: function transitionLocks(swap,released,n){
    const old=released?[]:[[0,n]],fresh=turns([n,n+1],swap);
    return measure('Engagements incompatibles',old.filter(([id,t])=>fresh[id]!==t),[],fresh);
  },
  58: function tiringDuty(swap,exhausted,n){
    const stamina=[exhausted?n-1:2*n,2*n],jobs=turns([2*n,1],swap);
    return compare('Endurance du responsable de la charge principale',stamina[jobs.indexOf(Math.max(...jobs))],'>=',2*n,{jobs,stamina});
  },
  59: function orderedTeam(swap,fixed,n){
    const original=[n,n+1],eligible=fixed?[original]:[original,original.slice().reverse()];
    return compare('Équipe dans l’ordre demandé',turns(original,swap),'∈',eligible);
  },
  60: function inheritedUrgency(swap,impose,n){
    const expected=[1,n],jobs=turns([0,1],swap);
    const ranking=jobs.map((job,i)=>impose?expected[i]:expected[job]);
    return measure('Priorités effectives par tâche',expected.map((_,i)=>ranking[jobs.indexOf(i)]),expected,{jobs,ranking});
  },
  61: function reviewerLicence(reverse,first,n){
    const rights=[[1-first,n]];
    return compare('Compétence pour la proposition',[1-reverse,n],'∈',rights);
  },
  62: function reviewerResolution(reverse,sharp,n){
    const precision=[sharp?1:n,1],pixels=[0,1].map(x=>coarseIndex(x,precision[1-reverse]));
    return measure('Détails séparés',unique(pixels).length,2,{precision,pixels});
  },
  63: function correlatedCopy(reverse,separate,n){
    const roots=[separate?n+1:n,n];
    return compare('Origine de l’avis de contrôle',roots[1-reverse],'≠',roots[reverse],roots);
  },
  64: function calibrationCertificate(reverse,first,n){
    const stamps=[null,null];stamps[1-first]=n;
    return measure('Révision certifiée de la référence',stamps[1-reverse],n,stamps);
  },
  65: function negativeReadings(reverse,detect,n){
    const channels=[detect?['absent',null]:[null,null],['absent',null]];
    const readings=channels[1-reverse].map(t=>t===null?null:[n,t]);
    return compare('Lecture négative',readings[0],'≠',readings[1],readings);
  },
  66: function secondOpinionBudget(reverse,tight,n){
    const price=[n+1,n],budget=tight?n:n+1;
    return compare('Prix du contrôle',price[1-reverse],'<=',budget,price);
  },
  67: function claimRevision(reverse,updated,n){
    const versions=[n-1,n-1];versions[updated]++;
    return measure('Édition de la proposition relue',versions[reverse],n,versions);
  },
  68: function reviewDomain(reverse,wider,n){
    const domains=[range(n),range(n+wider)],point=domains[reverse].at(-1);
    return compare('Dernier cas déclaré par la source',point,'∈',domains[1-reverse],domains);
  },
  69: function hostileWitness(reverse,objection,n){
    const objections=objection?[{target:1,source:n,valid:true}]:[];
    return measure('Objections indépendantes valables',objections.filter(t=>t.target===reverse&&t.source!==reverse&&t.valid).length,0,objections);
  },
  70: function reviewerTrace(reverse,full,n){
    const traces=[full?range(n):[n-1],range(n)];
    return measure('Intervalles vérifiables par le contrôleur',traces[1-reverse].length-1,n-1,traces);
  },
  71: function rescueGrip(back,both,n){
    const handles=both?[[0,n],[1,n]]:[[0,n]];
    return compare('Point d’appui de l’aidant',[back,n],'∈',handles);
  },
  72: function exhaustedBeneficiary(back,gone,n){
    const actors=new Set([n,n+1]);
    if(gone)actors.delete(n);
    return compare('Partenaire à assister',n+1-back,'∈',[...actors]);
  },
  73: function donorStock(back,owner,n){
    const surplus=[0,0];surplus[owner]=n;
    return compare('Réserve de dépannage',surplus[back],'>',0,surplus);
  },
  74: function concurrentRelief(back,together,n){
    const previous=back?[[0,n]]:[],start=n-1;
    const overlap=previous.filter(([a,b])=>a<=start&&start<b);
    return compare('Services simultanés',overlap.length+1,'<=',1+together,previous);
  },
  75: function repaymentService(back,history,n){
    const ledger=history?[[0,1,n]]:[];
    const credit=ledger.filter(([a,b])=>a===1-back&&b===back).map(t=>t[2]);
    return compare('Services reçus de ce partenaire',sum(credit),'>=',back*n,ledger);
  },
  76: function serviceRadius(back,distant,n){
    const homes=[0,n+distant],ranges=[2*n,n];
    return compare('Distance à parcourir',Math.abs(homes[1-back]-homes[back]),'<=',ranges[back],homes);
  },
  77: function shieldOther(back,exposed,n){
    const gaps=exposed?[n]:[],protectedId=n+1-back;
    return measure('Participants encore exposés',gaps.filter(id=>id!==protectedId),[],{gaps,protectedId});
  },
  78: function informedMessenger(back,knower,n){
    const messages=[[],[]];messages[knower].push(n);
    const novel=messages[back].filter(t=>!messages[1-back].includes(t));
    return compare('Information utile',n,'∈',novel,messages);
  },
  79: function externalHelpDebt(back,debt,n){
    const balance=debt?[[1,n]]:[];
    return measure('Obligations envers des tiers',neighbors(balance,back).filter(x=>x!==1-back),[],balance);
  },
  80: function consumedCorridor(back,single,n){
    const path=mutual(range(n).map(i=>[i,i+1]));
    const traversable=back&&single?path.filter(([a,b])=>a+b!==1):path;
    return measure('Passage de service',!!route(traversable,back*n,(1-back)*n),true,traversable);
  },
  81: function productInput(reverse,socket,n){
    const types=['source','produit'],inlets=socket?types:types.slice(0,1);
    return compare('Interface du lot '+n,types[reverse],'∈',inlets);
  },
  82: function dissipatedFeature(reverse,loss,n){
    const source=range(n),product=source.slice(loss),batches=[source,product];
    return measure('Attributs à recréer sans support',batches[1-reverse].filter(x=>!batches[reverse].includes(x)),[],batches);
  },
  83: function conversionCatalyst(reverse,change,n){
    const path=[n,n+1],active=turns(path,change);
    return measure('Paire de transformation demandée',turns(path,reverse),active);
  },
  84: function separationCost(reverse,rich,n){
    const labour=[n,n+n-1],stock=rich?2*n:n;
    return compare('Travail requis',labour[reverse],'<=',stock,labour);
  },
  85: function productPreimages(reverse,multiple,n){
    const source=multiple?[[0,n],[1,n]]:[[0,n]];
    const process=reverse?source.map(([i,j])=>[j,i]):source;
    return measure('Possibilités de sortie',unique(neighbors(process,n*reverse)).length,1,process);
  },
  86: function dismantlingRight(reverse,permit,n){
    const actions=permit?['assembler','démonter']:['assembler'];
    const delta=(1-2*reverse)*n;
    return compare('Opération régie par la licence',delta>0?'assembler':'démonter','∈',actions,{delta});
  },
  87: function fragmentDelivery(reverse,fine,n){
    const fragments=[n,n-fine],packet=reverse?fragments:[sum(fragments)];
    return compare('Plus petite unité livrée',Math.min(...packet),'>=',n,packet);
  },
  88: function supportRecovery(reverse,kept,n){
    const inventory=range(n);
    if(reverse&&!kept)inventory.pop();
    return compare('Support de transformation',n-1,'∈',inventory);
  },
  89: function purgeLoss(reverse,purge,n){
    const mass=n+1,streams=[n,1],available=reverse?sum(streams.slice(0,2-purge)):mass;
    return compare('Matière disponible',available,'>=',mass,streams);
  },
  90: function toolAlignment(reverse,turned,n){
    const nozzles=[n,-n],outlet=[0,n];
    return measure('Orientation de l’outil',nozzles[turned],outlet[1-reverse]-outlet[reverse]);
  },
  91: function preparationRight(second,holder,n){
    const schedule=[[n-1,holder],[n,second]];
    return measure('Interventions préparatoires',schedule.filter(([t,id])=>id===second&&t<n).length,1,schedule);
  },
  92: function freeOpening(second,forced,n){
    const moves=range(n),safe=second&&forced?moves.slice(0,1):moves;
    return compare('Possibilités de départ',safe.length,'>',1,safe);
  },
  93: function opponentForecast(second,open,n){
    const intentions=[n,n+1],access=[1,open];
    const exposed=intentions.map((v,i)=>access[1-i]?v:null);
    return measure('Prochaine action connue',exposed[1-second],intentions[1-second],exposed);
  },
  94: function threatCover(second,double,n){
    const dangers=double?[n,n+1]:[n+second],response=[[n,n+1],[n+1]];
    return measure('Menaces sans parade',dangers.filter(x=>!response[second].includes(x)),[],response);
  },
  95: function criticalArrival(second,near,n){
    const origins=[-n-1,n+1];origins[near]=near?n:-n;
    const arrivals=origins.map(Math.abs);
    return compare('Temps pour occuper la position',arrivals[second],'<',arrivals[1-second],origins);
  },
  96: function winningWindow(second,ready,n){
    const costs=[n+1,n+1];costs[ready]--;
    return compare('Date de clôture',costs[second],'<',n+1,costs);
  },
  97: function lastResource(second,exclusive,n){
    const rights=exclusive?[[0,n]]:[[0,n],[1,n]];
    return compare('Accès au dernier moyen',[second,n],'∈',rights);
  },
  98: function patientOpponent(second,wait,n){
    const responses=[{act:'intervenir',reward:n}];
    if(wait&&1-second===0)responses.push({act:'attendre',reward:0});
    return compare('Bénéfice garanti',Math.min(...responses.map(t=>t.reward)),'>',0,responses);
  },
  99: function doubleThreat(second,extra,n){
    const order=[second];
    if(second&&extra)order.push(1);
    order.push(1-second);
    const prefix=order.slice(0,order.indexOf(0)).map((_,i)=>n+i);
    return compare('Gestes du second avant réponse',prefix.length,'>=',2,order);
  },
  100: function collectiveCredit(second,shared,n){
    const shares=shared?[n,n]:[n,0];
    return compare('Crédit de l’initiateur',shares[second],'>',0,shares);
  },
};
