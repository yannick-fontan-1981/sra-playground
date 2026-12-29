import {range,sum,unique,sorted,mod,turns,cap,measure,compare,components,
  add,frequencies,groupBy,neighbors,pairs,run} from './core.mjs';

const members=(many,n)=>range(many?n:1);
const shares=(distribute,n)=>range(n).map(i=>distribute?2:i===0?2*n:0);
const stock=(duplicate,n)=>range(n).concat(duplicate?[0]:[]);

const voters=(wider,n)=>range(n*(1+wider)).map(i=>Number(i<n));
export function distinguishCopies(kinds){
  return {copies:kinds.length,kinds:unique(kinds).length};
}
export const quantification={
  // Boundary conditions around activation and release.
  1: function openingContribution(hit,prior,n){
    const tokens=range(n-1+hit);
    return compare('Compte crédité',prior+tokens.length,'>=',n,{prior,tokens});
  },
  2: function strictBound(hit,margin,n){
    const ledger=[n-1,hit,margin];
    return compare('Solde final',sum(ledger),'>',n,ledger);
  },
  3: function discharge(hit,charged,n){
    const end=n-1+hit,series=charged?[n+1,n,end]:range(end+1);
    const enabled=series.reduce((on,v)=>on?v>=n-1:v>=n,false);
    return measure('État du relais à seuils distincts',enabled,true,series);
  },
  4: function exactBalance(hit,hidden,n){
    const tokens=[n-1+hit,hidden];
    return measure('Total incluant le lot caché',sum(tokens),n,tokens);
  },
  5: function auditedTotal(hit,confirm,n){
    const quantities=range(n-1+hit),verified=confirm?quantities.slice():[];
    return compare('Apports attestés',verified.length,'>=',n,quantities);
  },
  6: function netEntitlement(hit,debt,n){
    const operations=[n-1+hit,0-debt];
    return compare('Solde après apurement',sum(operations),'>=',n,operations);
  },
  7: function tierQuota(hit,discount,n){
    const rules=[{minimum:n},{minimum:n-1}];
    return compare('Quantité de la classe',n-1+hit,'>=',rules[discount].minimum);
  },
  8: function tracedLast(hit,known,n){
    const receipts=range(n-1+hit).map(i=>i<n-1||known?i:null);
    return compare('Apports traçables',receipts.filter(t=>t!=null).length,'>=',n,receipts);
  },
  9: function supplement(hit,automatic,n){
    const stock=n-1+hit,backup=[0,1][automatic],used=Math.min(n-stock,backup);
    return compare('Stock complété',stock+used,'>=',n,{stock,used});
  },
  10: function inspectionCharge(hit,price,n){
    const balance=n-1+hit;
    const history=run(balance,[price],(x,c)=>x>=c?x-c:null);
    return compare('Disponible après le contrôle',history.last,'>=',n,history.states);
  },
  11: function unanimity(many,dissent,n){
    const ballots=members(many,n).map(i=>i!==1||!dissent);
    return measure('Oppositions parmi les admis',ballots.filter(t=>!t).length,0,ballots);
  },
  12: function redundantProof(many,separate,n){
    const events=members(many,n).map(i=>separate?i:0);
    return compare('Sources indépendantes',unique(events).length,'>=',2,events);
  },
  13: function spokesperson(many,chosen,n){
    const eligible=members(many,n).filter(i=>!chosen||i===0);
    return measure('Représentants admissibles',eligible.length,1,eligible);
  },
  14: function coverageRadius(many,extended,n){
    const territories=members(many,n).flatMap(i=>[i*2,i*2+1]);
    const requested=range(extended?2*n:2);
    return measure('Secteurs non couverts',requested.filter(k=>!territories.includes(k)),[],territories);
  },
  15: function indivisibleSupply(many,scarce,n){
    const demand=members(many,n),supply=range(scarce?1:n);
    return measure('Personnes servies',demand.slice(0,supply.length),demand,supply);
  },
  16: function jointQualifications(many,mixed,n){
    const skills=members(many,n).map(i=>mixed?i%2:0);
    return measure('Aptitudes requises présentes',sorted(unique(skills)),[0,1],skills);
  },
  17: function substituteAvailability(many,absent,n){
    const present=members(many,n).filter(i=>!absent||i!==0);
    return compare('Effectif disponible',present.length,'>',0,present);
  },
  18: function compatibleOrders(many,conflict,n){
    const proposals=members(many,n).map(i=>conflict&&i%2?-1:1);
    return measure('Sens différents à satisfaire',unique(proposals).length,1,proposals);
  },
  19: function countersignature(many,peer,n){
    const witnesses=members(many,n).filter(i=>!peer||i!==0);
    return compare('Signataires habilités',witnesses.length,'>=',1,witnesses);
  },
  20: function spacing(many,crowded,n){
    const slots=members(many,n).map(i=>i*(crowded?1:3));
    const collisions=pairs(slots).filter(([x,y])=>Math.abs(x-y)<2);
    return measure('Chevauchements',collisions.length,0,slots);
  },
  21: function personalFloor(distribute,fraction,n){
    const deposits=shares(distribute,n);
    return compare('Plus grande part',Math.max(...deposits),'>=',fraction?sum(deposits)/n:sum(deposits),deposits);
  },
  22: function everyPerson(distribute,personal,n){
    const deposits=shares(distribute,n),covered=deposits.filter(Boolean);
    return compare('Bénéficiaires servis',covered.length,'>=',personal?n:1,deposits);
  },
  23: function receivingLimit(distribute,capped,n){
    const deposits=shares(distribute,n),allowed=capped?2:2*n;
    const received=deposits.map(v=>Math.min(v,allowed));
    return measure('Montant effectivement reçu',sum(received),sum(deposits),received);
  },
  24: function individualFees(distribute,charge,n){
    const deposits=shares(distribute,n),budget=sum(deposits)+1;
    const fees=deposits.filter(Boolean).length*charge;
    return compare('Budget net de frais',budget-fees,'>=',sum(deposits),{budget,fees});
  },
  25: function weightedMajority(distribute,byPerson,n){
    const deposits=shares(distribute,n),votes=byPerson?deposits.map(x=>Number(x>0)):deposits;
    return compare('Suffrages utiles',sum(votes),'>',(byPerson?n:sum(deposits))/2,votes);
  },
  26: function recoverOverflow(distribute,returnExcess,n){
    const deposits=shares(distribute,n),accepted=deposits.map(x=>Math.min(x,2));
    let returned=returnExcess?sum(deposits)-sum(accepted):0;
    for(const [i,v]of accepted.entries()){
      const k=Math.min(returned,2-v);
      returned-=k;accepted[i]+=k;
    }
    return measure('Quantité finale affectée',sum(accepted),sum(deposits),accepted);
  },
  27: function equalShares(distribute,equal,n){
    const deposits=shares(distribute,n);
    return compare('Écart entre les parts',Math.max(...deposits)-Math.min(...deposits),'<=',equal?0:2*n,deposits);
  },
  28: function participantConnectivity(distribute,connected,n){
    const deposits=shares(distribute,n),indices=range(n).filter(i=>deposits[i]);
    const groups=components(indices,(a,b)=>connected&&Math.abs(a-b)===1);
    return measure('Composantes actives',groups.length,1,groups);
  },
  29: function largestLoss(distribute,remove,n){
    const deposits=shares(distribute,n);
    return compare('Part disponible après retrait',sum(deposits)-remove*Math.max(...deposits),'>',0,deposits);
  },
  30: function unequalEfficiency(distribute,loss,n){
    const deposits=shares(distribute,n);
    const usable=deposits.map((x,i)=>i&&loss?x/2:x);
    return compare('Rendement net',sum(usable),'>=',sum(deposits),usable);
  },
  31: function copies(duplicate,more,n){
    const record=stock(duplicate,n);
    const units=distinguishCopies(record);
    return compare('Unités physiques disponibles',units.copies,'>=',units.kinds+more,record);
  },
  32: function duplicatePolicy(duplicate,enforce,n){
    const list=stock(duplicate,n);
    return compare('Plus grande répétition',Math.max(...frequencies(list).values()),'<=',enforce?1:list.length,list);
  },
  33: function exclusivePairing(duplicate,double,n){
    const inventory=stock(duplicate,n),requests=stock(double,n);
    const missed=requests.filter(x=>{
      const k=inventory.indexOf(x);
      if(k<0)return true;
      inventory.splice(k,1);return false;
    });
    return measure('Demandes non appariées',missed,[],requests);
  },
  34: function contiguousCopies(duplicate,adjacent,n){
    const items=stock(duplicate,n);
    if(adjacent)items.sort((x,y)=>x-y);
    const groups=items.filter((x,i)=>x!==items[i-1]);
    return measure('Inscriptions conservées après fusion',groups.length,items.length,items);
  },
  35: function corroborationCount(duplicate,confirm,n){
    const reporters=stock(duplicate,n).flatMap((x,i)=>x===0?[i]:[]);
    return compare('Sources distinctes du fait',unique(reporters).length,'>=',1+confirm,reporters);
  },
  36: function spareCopy(duplicate,consumed,n){
    const after=stock(duplicate,n).slice(consumed);
    return compare('Exemplaire demandé',0,'∈',after);
  },
  37: function attribution(duplicate,anonymous,n){
    const labels=stock(duplicate,n).map((v,i)=>anonymous?v:i);
    return measure('Étiquettes distinctes',unique(labels).length,labels.length,labels);
  },
  38: function alternatingContributions(duplicate,alternate,n){
    const copies=stock(duplicate,n).filter(x=>!x).map((_,i)=>alternate&&i%2?-1:1);
    return compare('Crédit signé du type demandé',sum(copies),'>=',1,copies);
  },
  39: function lostWitness(duplicate,missing,n){
    const records=stock(duplicate,n);
    const retained=records.filter((_,i)=>!missing||i!==0);
    return compare('Attestations du type recherché',frequencies(retained).get(0)??0,'>',0,retained);
  },
  40: function limitedRegistration(duplicate,single,n){
    const available=single?1:2;
    const counts=[...frequencies(stock(duplicate,n)).values()];
    return measure('Enregistrements sans place',sum(counts.map(x=>Math.max(0,x-available))),0,counts);
  },
  // Keep the numerator fixed while changing the reference population.
  41: function majorityQuota(wider,ratio,n){
    const members=voters(wider,n),tally=sum(members);
    return compare('Votes positifs',tally,'>=',ratio?Math.floor(members.length/2)+1:n,members);
  },
  42: function eligibleVotes(wider,exclude,n){
    const retained=voters(wider,n).filter(x=>x||!exclude);
    return compare('Part des voix retenues',sum(retained)/retained.length,'>',.5,retained);
  },
  43: function regionalMinimum(wider,local,n){
    const votes=voters(wider,n);
    const groups=local?[...groupBy(votes,x=>x).values()]:[votes];
    const ratios=groups.map(g=>sum(g)/g.length);
    return compare('Proportion régionale minimale',Math.min(...ratios),'>=',.5,ratios);
  },
  44: function quotaRounding(wider,round,n){
    const votes=voters(wider,n),exact=sum(votes)/votes.length;
    return compare('Proportion retenue',round?Math.ceil(exact):exact,'>=',1,{exact});
  },
  45: function referencePopulation(wider,frozen,n){
    const opening=voters(0,n),current=voters(wider,n);
    const base=frozen?opening:current;
    return compare('Majorité sur population de référence',sum(current)/base.length,'>',.5,base.length);
  },
  46: function quorum(wider,minimal,n){
    const votes=voters(wider,n);
    return compare('Nombre d’inscriptions',votes.length,'>=',minimal?n+1:1,votes);
  },
  47: function capacityVotes(wider,weighed,n){
    const votes=voters(wider,n),available=votes.map(x=>weighed?x:1);
    return compare('Part de la capacité mobilisée',sum(votes)/sum(available),'>',.5,available);
  },
  48: function inverseVotes(wider,weak,n){
    const votes=voters(wider,n),weights=votes.map(x=>weak&&!x ? .25 : 1);
    const yes=sum(weights.filter((_,i)=>votes[i]));
    return compare('Poids des votes favorables',yes,'>',sum(weights)/2,weights);
  },
  49: function errorRate(wider,strict,n){
    const votes=voters(wider,n);
    return compare('Part des refus',votes.filter(v=>!v).length/votes.length,'<=',strict ? .25 : .5,votes);
  },
  50: function minority(wider,needed,n){
    const votes=voters(wider,n);
    return compare('Nombre de voix contraires',votes.length-sum(votes),'>=',needed,votes);
  },
  51: function optionalLast(all,optional,n){
    const roles=range(n-optional),done=range(n-1+all);
    return measure('Obligations non remplies',roles.filter(i=>!done.includes(i)),[],done);
  },
  52: function evidenceDepth(all,two,n){
    const proof=range(n).map(i=>i===n-1?all:2);
    return compare('Plus petit nombre de preuves',Math.min(...proof),'>=',1+two,proof);
  },
  53: function influenceCoverage(all,distance,n){
    const covered=range(n-1+all),reached=unique(covered.flatMap(i=>distance?[i,i+1]:[i]));
    return measure('Obligations hors de portée',range(n).filter(i=>!reached.includes(i)),[],reached);
  },
  54: function closingBatch(all,close,n){
    const pending=range(n-1+all),accepted=close?pending.slice():[];
    return measure('Obligations enregistrées à la clôture',accepted.length,n,pending);
  },
  55: function openingExemption(all,exempt,n){
    const visits=range(n).slice(1-all),required=range(n).slice(exempt);
    return measure('Points encore dus',required.filter(v=>!visits.includes(v)),[],visits);
  },
  56: function inducedDebt(all,debt,n){
    const remaining=new Set(range(n));
    for(const i of range(n-1+all)){
      remaining.delete(i);
      if(i===n-1&&debt)remaining.add(n);
    }
    return measure('Dette restant au terme du parcours',[...remaining],[]);
  },
  57: function staleCoverage(all,lag,n){
    const dates=range(n-1+all).map(i=>i+1);
    return measure('Contributions visibles avant échéance',dates.filter(t=>t+lag<=n).length,n,dates);
  },
  58: function coverageClass(all,classes,n){
    const type=i=>classes?i%(n-1):i,done=range(n-1+all).map(type);
    return measure('Classes manquantes',range(n).map(type).filter(k=>!done.includes(k)),[],done);
  },
  59: function orderedCoverage(all,swap,n){
    const sequence=range(n);
    if(swap)[sequence[0],sequence[1]]=[sequence[1],sequence[0]];
    return measure('Préfixe réalisé',sequence.slice(0,n-1+all),range(n));
  },
  60: function concurrentCredit(all,expire,n){
    const stamps=range(n-1+all),life=n-expire;
    const live=stamps.filter(t=>t+life>n-1);
    return measure('Crédits encore actifs',live.length,n,{stamps,life});
  },
  61: function startCharge(reuse,extra,n){
    const costs=[n,reuse?0:1];
    return compare('Prix variable et ouverture',sum(costs),'<=',n+extra,costs);
  },
  62: function restedCapacity(reuse,recover,n){
    const after=n-(reuse?n:0),ready=Math.min(n,after+recover*n);
    return compare('Capacité de travail à la reprise',ready,'>=',n,{after});
  },
  63: function diminishingYield(reuse,full,n){
    const yieldNow=Math.floor(n/(1+reuse));
    return compare('Rendement du moyen',yieldNow,'>=',full?n:1,n);
  },
  64: function repeatToll(reuse,toll,n){
    const prices=range(1+reuse).map(i=>n+i*toll);
    return compare('Factures cumulées',sum(prices),'<=',2*n,prices);
  },
  65: function loyalty(reuse,threshold,n){
    const history=range(n-2+threshold),usage=history.length+1+reuse;
    return compare('Nombre d’emplois comptabilisés',usage,'>=',n+1,history);
  },
  66: function reorientation(reuse,opposite,n){
    const facing=opposite?-1:1,previous=reuse?[1]:[];
    const turns=previous.filter(t=>t!==facing).length;
    return compare('Prix après orientation',n+turns,'<=',n,previous);
  },
  67: function maintenance(reuse,mandatory,n){
    const serviced=range(reuse).map(()=>mandatory?n:0);
    return compare('Service et entretien',n+sum(serviced),'<=',n,serviced);
  },
  68: function tariffBand(reuse,cross,n){
    const span=n+1,start=cross?n:n-1,reading=start+reuse;
    return compare('Tarif de la tranche',1+Math.floor(reading/span),'<=',1,{span,reading});
  },
  69: function rememberedSetting(reuse,retain,n){
    const cache=retain&&reuse?new Set([n]):new Set();
    const remaining=cache.has(n)?1:n;
    return compare('Préparation résiduelle',remaining,'<',n,[...cache]);
  },
  70: function localExtraction(reuse,sameSite,n){
    const site=sameSite?0:1,inventory=[n,n];
    if(reuse)inventory[0]--;
    return compare('Réserve du site demandé',inventory[site],'>=',n,inventory);
  },
  71: function exclusivePartners(several,collision,n){
    const demands=members(several,n).map(i=>collision&&i===1?0:i);
    return measure('Affectations distinctes',unique(demands).length,demands.length,demands);
  },
  72: function alternativePairs(several,constrained,n){
    const options=members(several,n).map(k=>turns(range(n),k));
    const valid=options.filter(ids=>!constrained||ids[0]!==0);
    return compare('Permutations satisfaisant les clauses',valid.length,'>',0,valid);
  },
  73: function preferenceTie(several,tie,n){
    const scores=members(several,n).map(i=>tie?n:n-i);
    return measure('Candidats au maximum',scores.filter(x=>x===Math.max(...scores)).length,1,scores);
  },
  74: function varietyQuota(several,variety,n){
    const sources=members(several,n).map(i=>i%2);
    return compare('Familles représentées',unique(sources).length,'>=',1+variety,sources);
  },
  75: function probeBudget(several,tight,n){
    const hypotheses=members(several,n);
    return compare('Tentatives nécessaires dans le pire cas',hypotheses.length,'<=',tight?1:n,hypotheses);
  },
  76: function crossingEdges(several,enforce,n){
    const mapping=members(several,n).reverse();
    const crossings=pairs(range(mapping.length)).filter(([i,j])=>mapping[i]>mapping[j]);
    return measure('Croisements proscrits',enforce?crossings.length:0,0,mapping);
  },
  77: function edgeFamily(several,perClass,n){
    const labels=members(several,n).map(()=>0);
    const counts=frequencies(labels);
    return compare('Liaisons dans la famille la plus utilisée',Math.max(...counts.values()),'<=',perClass?1:n,labels);
  },
  78: function replacementEdges(several,lose,n){
    const links=members(several,n).map(i=>[0,i+1]);
    return compare('Destinataires accessibles après retrait',neighbors(links.slice(lose),0).length,'>',0,links);
  },
  79: function reciprocalEdges(several,group,n){
    const edges=several?[[0,n],[n,0]]:[[0,n]];
    const keys=edges.map(p=>(group?sorted(p):p).join());
    return compare('Liaisons indépendantes',unique(keys).length,'>=',2,keys);
  },
  80: function firstCommitment(several,irrevocable,n){
    const requests=several?[[0,n],[0]]:[[0]];
    const tries=irrevocable?requests[0].slice(0,1):requests[0];
    const viable=tries.filter(x=>requests.slice(1).every(r=>r.some(y=>y!==x)));
    return compare('Premières décisions compatibles',viable.length,'>',0,requests);
  },
  81: function oddResidue(odd,spare,n){
    const indices=range(2*n+odd),pairs=Math.floor(indices.length/2);
    return compare('Éléments sans partenaire',indices.length-2*pairs,'<=',spare,pairs);
  },
  82: function turnParity(odd,wantSecond,n){
    const next=range(2*n+odd).reduce(k=>1-k,0);
    return measure('Titulaire du prochain tour',next,wantSecond,2*n+odd);
  },
  83: function combinedRemainders(odd,more,n){
    const quantities=[2*n+odd,2*(n-1)+more];
    return measure('Reste du total modulo deux',sum(quantities)%2,0,quantities);
  },
  84: function toggleCount(odd,opening,n){
    const flags=run(opening,range(2*n+odd),v=>1-v);
    return measure('État final de la bascule',flags.last,1,flags.states);
  },
  85: function walkParity(odd,back,n){
    const journey=range(2*n+odd).concat(range(2*n+back));
    return measure('Parité du trajet complet',journey.length%2,1,journey.length);
  },
  86: function equalHalves(odd,rollover,n){
    const units=2*n+odd,each=Math.floor(units/2);
    return compare('Reste à reporter',units-each*2,'<=',rollover,{units,each});
  },
  87: function multicycle(odd,phase,n){
    const clock=2*n+2,advance=2*n+odd,start=2-phase;
    return measure('Phase de réception',mod(start+advance,clock),0,{clock,start,advance});
  },
  88: function occupiedSlots(odd,filled,n){
    const occupied=range(2*n+odd);
    if(filled)occupied.push(-1);
    return measure('Reste des occupations',unique(occupied).length%2,0,occupied);
  },
  89: function zeroBoundary(odd,empty,n){
    const lower=empty?0:2*n,items=range(lower+odd);
    return measure('Taille de l’ensemble déclencheur',items.length,0,items);
  },
  90: function occultedParity(odd,hidden,n){
    const visible=range(2*n+odd),latent=hidden?[visible.length]:[];
    return measure('Parité réelle',visible.concat(latent).length%2,1,{visible:visible.length,hidden:latent.length});
  },
  91: function overflowStorage(full,backup,n){
    const current=n-1+full,limits=[n,backup];
    let available=1;
    const deposits=limits.map((cap,i)=>{
      const qty=Math.min(available,cap-(i?0:current));available-=qty;return qty;
    });
    return measure('Quantité sauvegardée',sum(deposits),1,deposits);
  },
  92: function upstreamBlock(full,urgent,n){
    const balance=n-1+full,wait=urgent?0:1;
    const events=range(wait+1).map(t=>balance-t);
    return compare('Plus petite occupation avant échéance',Math.min(...events),'<',n,events);
  },
  93: function protectedEviction(full,protect,n){
    const queue=range(n-1+full),protectedIds=protect?queue.slice(0,1):[];
    const stored=queue.concat(n).slice(-n);
    return measure('Éléments protégés perdus',protectedIds.filter(t=>!stored.includes(t)),[],stored);
  },
  94: function categoryCapacity(full,separate,n){
    const stores=[range(n-1+full),[]];
    return compare('Stock de la catégorie',stores[separate].length,'<',n,stores);
  },
  95: function mergeStorage(full,compress,n){
    const existing=range(n-1+full);
    return compare('Unités après fusion',unique([...existing,compress?0:n]).length,'<=',n,existing);
  },
  96: function additionalSupport(full,support,n){
    const units=range(n-1+full),bases=range(n+support);
    return compare('Besoin après admission',units.length+1,'<=',bases.length,bases);
  },
  97: function drainFirst(full,drain,n){
    const amounts=run(n-1+full,[0-drain,1],(v,change)=>v+change);
    return compare('Valeur au moment du dépôt',amounts.last,'<=',n,amounts.states);
  },
  98: function fullSignal(full,verified,n){
    const held=range(n-1+full);
    const signals=verified?[held.length]:[];
    return compare('Signal de pleine charge',n,'∈',signals,held);
  },
  99: function cyclicWrite(full,wrap,n){
    const next=n-1+full,address=wrap?next%n:next;
    return compare('Adresse du prochain écrit',address,'∈',range(n),next);
  },
  100: function acceptedDebit(full,net,n){
    const held=n-1+full,offered=1,after=Math.min(n,held+offered);
    return compare('Débit de la livraison',net?after-held:offered,'<=',0,{offered,held,after});
  },
};
