import {range,sum,unique,turns,measure,compare,unambiguous,manhattan,add,groupBy,
  route,neighbors,closure,run} from './core.mjs';
import {jointRequest} from './settlement.mjs';

export function firstCredits(previous,arrivals){
  const credits=new Set(previous),count=credits.size;
  for(const id of arrivals)credits.add(id);
  return {total:credits.size,added:credits.size-count,identities:[...credits]};
}
export const conditionality={
  1: function independentLocks(key,open,n){
    const locks=new Set([0,n]);
    if(key)locks.delete(0);
    if(open)locks.delete(n);
    return measure('Verrous encore actifs',[...locks],[]);
  },
  2: function beneficiaryWaiver(done,exempt,n){
    const qualified=done?[n]:[],dispensations=exempt?[n]:[];
    return compare('Bénéficiaire autorisé',n,'∈',unique(qualified.concat(dispensations)));
  },
  3: function precautionOverload(done,concurrent,n){
    const precautions=[done?n:0,concurrent?n:0];
    return measure('Couverture de la fonction',sum(precautions),n,precautions);
  },
  4: function activeVeto(done,veto,n){
    const proposals=done?[n]:[],refused=veto?[n]:[];
    return compare('Demande recevable',n,'∈',proposals.filter(t=>!refused.includes(t)),refused);
  },
  5: function restrictedRequest(a,b,n,settings){
    const t=jointRequest(a,b,settings);
    if(t.access===false)return;
    return measure('Ordre réalisable sous les contraintes',t.value,1,
      {départ:t.opening,demandes:t.needed,ordreInverse:t.swapped});
  },
  6: function accelerationOnly(done,late,n){
    const activation=done?1:n,control=late?n:1;
    return compare('Date de la réponse',activation,'<=',control);
  },
  7: function capturedRight(done,third,n,{independentAccess=false}={}){
    const tokens=done?[n]:[],line=third?[1,0]:[0];
    const allocation=line.map(id=>[id,tokens.shift()??null]);
    const options=independentAccess?allocation.concat([[0,n]]):allocation;
    return compare('Attribution au demandeur',[0,n],'∈',options,{allocation,independentAccess});
  },
  8: function effortSubstitution(ready,more,n){
    const need=2*n-ready*n,allowed=n+more*n;
    return compare('Effort après préparation',need,'<=',allowed);
  },
  9: function exclusivePreparations(ready,skip,n){
    const acts=[ready?[0]:[],skip?[]:[n]].flat();
    return measure('Préparations actives',acts.length,1,acts);
  },
  10: function thirdPartySignature(ready,attested,n){
    const signatures=attested?[[1,n]]:[],records=ready?[n]:[];
    const checked=records.filter(x=>signatures.some(([id,v])=>id!==0&&v===x));
    return compare('Dossier avec attestation indépendante',n,'∈',checked,signatures);
  },
  11: function nearbyProperty(here,near,n){
    const occurrences=[...here?[0]:[],near?n:n+1];
    return compare('Distance à la propriété',Math.min(...occurrences),'<=' ,n,occurrences);
  },
  12: function regionalBan(here,banned,n){
    const grants=here?[n]:[],closed=banned?[1]:[];
    return compare('Site autorisé dans la région',n,'∈',grants.filter(x=>!closed.includes(Math.floor(x/n))),closed);
  },
  13: function allRegions(here,others,n){
    const locations=others?range(n).slice(1).map(x=>x*n):[];
    if(here)locations.push(0);
    return measure('Régions couvertes',unique(locations.map(x=>Math.floor(x/n))).length,n,locations);
  },
  14: function localExemption(here,restricted,n){
    const denied=restricted?range(n):[],exceptions=here?[0]:[];
    return measure('Site encore interdit',denied.filter(x=>!exceptions.includes(x)).includes(0),false,{denied,exceptions});
  },
  15: function distantMatch(here,there,n){
    const occupancy=new Set([...(here?[0]:[]),...(there?[n]:[])]);
    return measure('Propriété locale',occupancy.has(0),occupancy.has(n),[...occupancy]);
  },
  16: function localContrast(here,near,n){
    const neighbors=range(n).map(()=>near);
    return measure('Voisins identiques au site',neighbors.filter(x=>x===here).length,0,neighbors);
  },
  17: function connectedProperty(here,joined,n){
    const edges=range(n).map(i=>[i,i+1]).slice(joined?0:1);
    const component=closure([0],x=>neighbors(edges,x)),sites=here?[0,n]:[n];
    return compare('Occurrences dans la composante',sites.filter(t=>component.includes(t)).length,'>',0,component);
  },
  18: function exclusiveLocation(here,another,n){
    const sites=range(n).filter(i=>i===0?here:i===1&&another);
    return measure('Détenteurs de la zone',sites,[0]);
  },
  19: function carriedExemption(here,closed,n){
    const links=closed?[]:[[0,n]],sites=closure(here?[0]:[],x=>neighbors(links,x));
    return compare('Destinataire extérieur',n,'∈',sites,links);
  },
  20: function localSurcharge(here,levy,n){
    const claims=here?[0]:[],taxed=levy?range(n):[],fees=claims.filter(x=>taxed.includes(x)).length;
    return compare('Coût du passage taxé',n+fees,'<=',n,{claims,taxed});
  },
  21: function visitedAndReachable(event,reach,n){
    const history=event?[n]:[],paths=reach?[[0,n]]:[];
    return compare('Site visité encore accessible',n,'∈',history.filter(x=>route(paths,0,x)),paths);
  },
  22: function canceledRecord(event,undo,n){
    const ledger=event?[n]:[];
    if(undo)ledger.pop();
    return compare('Événement non annulé',n,'∈',ledger);
  },
  23: function renewedStart(event,spent,n){
    const tickets=[n];if(spent)tickets.shift();if(event)tickets.push(n+1);
    return compare('Départs disponibles',tickets.length,'>',0,tickets);
  },
  24: function closingHistory(event,closed,n){
    const events=event?[[n,'ouvrir']]:[];
    if(closed)events.push([n+1,'fermer']);
    return measure('Dernière transition de la fenêtre',events.at(-1)?.[1]??null,'ouvrir',events);
  },
  25: function individualHistory(event,sameActor,n){
    const log=event?[[0,n]]:[],current=sameActor?0:1;
    return compare('Expérience du demandeur',n,'∈',neighbors(log,current),log);
  },
  26: function repairDebt(event,fix,n){
    const due=event?n:0,paid=fix?Math.min(n,due):0;
    return measure('Dette résiduelle',due-paid,0,{due,paid});
  },
  27: function conflictingHistory(event,second,n){
    const active=[...event?[0]:[],...second?[n]:[]],incompatible=[[0,n]];
    return measure('Paires incompatibles dans le journal',incompatible.filter(t=>t.every(v=>active.includes(v))),[],active);
  },
  28: function familiarity(event,needs,n){
    const exposures=event?[n-1]:[],threshold=needs?1:0;
    return compare('Contacts antérieurs à la présentation',exposures.filter(x=>x<n).length,'>=',threshold);
  },
  29: function peerMemory(event,relay,n){
    const notes=event?[n]:[],inbox=relay?notes.slice():[];
    return compare('Information chez le nouveau participant',n,'∈',inbox,notes);
  },
  30: function observedDisappearance(event,clear,n){
    const readings=[[],event?[n]:[],event&&!clear?[n]:[]];
    const changes=readings.map(x=>x.includes(n));
    return measure('Apparition suivie d’un retrait',changes,[false,true,false],readings);
  },
  31: function targetGrant(other,shared,n){
    const targets=[n,n+1],holders=targets.slice(0,1+shared);
    return compare('Identité habilitée',targets[other],'∈',holders);
  },
  32: function nearestChoice(other,second,n){
    const positions=turns([[0,n],[1,n]],second),distance=positions.map(p=>manhattan(p,[0,0]));
    return measure('Distance à la cible retenue',distance[other],Math.min(...distance),positions);
  },
  33: function receiverSlots(other,available,n){
    const occupancy=[n,n];occupancy[available]--;
    return compare('Places restant à la réception',n-occupancy[other],'>',0,occupancy);
  },
  34: function reusableTarget(other,again,n){
    const before=[[0,n],[0,n+1]],after=before.slice(0,1);
    const schedule=again?[before,after]:[before];
    return measure('Usages sans accès',schedule.filter(g=>!route(g,0,n+other)).length,0,schedule);
  },
  35: function receiverMotion(other,still,n){
    const atSend=[0,n],atArrival=[0,n+1-still];
    return measure('Position à la remise',atArrival[other],atSend[other],{atSend,atArrival});
  },
  36: function admissionRank(other,higher,n){
    const minimum=[n,n+higher],rank=n;
    return compare('Rang du porteur',rank,'>=',minimum[other],minimum);
  },
  37: function readyRecipient(other,prepared,n){
    const readiness=[0,0];readiness[prepared]=n;
    return compare('Préparation de la cible',readiness[other],'>=',n,readiness);
  },
  38: function exclusiveMark(other,marked,n){
    const targets=[n,n+1],mark=marked?n:null;
    return compare('Désignation conforme',targets[other],'∈',targets.filter(t=>mark===null||t===mark),{mark});
  },
  39: function sourceRecipientConflict(other,self,n){
    const source=self?n+1:0,recipient=n+other;
    return compare('Cible distincte de la source',recipient,'≠',source);
  },
  40: function priorEngagement(other,busy,n){
    const obligations=busy?[[n,0]]:[];
    return measure('Engagements encore actifs',neighbors(obligations,n+other),[],obligations);
  },
  41: function requiredConsultation(visible,consult,n){
    const contents=visible?[n]:[],events=consult?contents.map(x=>['lu',x]):[];
    return compare('Consultation du contenu',['lu',n],'∈',events);
  },
  42: function rememberedAnswer(visible,stored,n){
    const memory=stored?[n]:[],reading=visible?[n]:[];
    return compare('Réponse connue',n,'∈',unique(memory.concat(reading)),{memory,reading});
  },
  43: function proxyReading(visible,proxy,n){
    const messages=proxy?[[1,0,n]]:[],perceived=visible?[n]:[];
    const received=messages.filter(([i,j])=>i===1&&j===0).map(t=>t[2]);
    return compare('Renseignement disponible',n,'∈',perceived.concat(received),messages);
  },
  44: function disclosureRisk(visible,react,n){
    const links=[[0,1],[1,n]];
    if(visible&&react)links.pop();
    return measure('But encore accessible après dévoilement',!!route(links,0,n),true,links);
  },
  45: function concurrentVisibility(visible,second,n){
    const first=visible?[n]:[],other=second?[n]:[n-1];
    return compare('Instants de visibilité commune',first.filter(x=>other.includes(x)).length,'>',0,{first,other});
  },
  46: function expiredClue(visible,fresh,n){
    const evidence=visible?[{date:fresh?n:n-1}]:[];
    return measure('Indications périmées utilisées',evidence.filter(t=>t.date<n).length,0,evidence);
  },
  47: function knownConvention(visible,known,n){
    const keys=known?[[n,0]]:[],message=visible?n:null;
    return measure('Interprétation du symbole',unambiguous(keys,message),0,{message,keys});
  },
  48: function confidentialAccess(visible,competitor,n){
    const viewers=visible?range(1+competitor):[];
    return measure('Autres lecteurs du contenu',viewers.filter(id=>id!==0),[],{content:n,viewers});
  },
  49: function precommitment(visible,after,n){
    const revelation=visible?n:null,registered=after?n+1:n-1;
    const exposure=revelation!==null&&registered>=revelation;
    return measure('Résultat connu avant engagement',exposure,false,{revelation,registered});
  },
  50: function sufficientInformation(visible,doubt,n){
    const theories=[{clue:0,act:n},{clue:1,act:n+doubt}];
    const remaining=theories.filter(t=>!visible||t.clue===0);
    return measure('Gestes commandés par les hypothèses restantes',unique(remaining.map(t=>t.act)).length,1,remaining);
  },
  51: function genuineEntry(changed,detect,n){
    const trace=changed?[n-1,n]:[n,n];
    const entries=detect?trace.filter((x,i)=>i>0&&trace[i-1]<n&&x>=n):[];
    return measure('Franchissements reconnus',entries,[n],trace);
  },
  52: function changeOfHolder(changed,newcomer,n){
    const previous=changed?null:n,occupant=n+newcomer;
    return compare('Titulaire à créditer',occupant,'≠',previous??'vide');
  },
  53: function notifiedTransition(changed,notice,n){
    const values=[changed?n-1:n,n],messages=notice&&values[0]!==values[1]?[values[1]]:[];
    return compare('Nouvel état signalé',n,'∈',messages,values);
  },
  54: function armedAtEntry(changed,armed,n){
    const entries=changed?[n]:[],activation=armed?n-1:n+1;
    return compare('Entrées postérieures à l’armement',entries.filter(t=>t>activation).length,'>',0,{entries,activation});
  },
  55: function periodicInspection(changed,schedule,n){
    const triggers=changed?[n]:[],polls=schedule?[n+1]:[];
    return compare('Contrôles durant l’essai',unique(triggers.concat(polls)).length,'>',0,{triggers,polls});
  },
  56: function risingThreshold(changed,low,n){
    const before=changed?n+(low?-1:1):n,delta=n-before;
    return compare('Pente au franchissement',delta,'>',0,{before,after:n});
  },
  57: function stableTransition(changed,steady,n){
    const values=[changed?0:n,n,steady?n:0];
    const newStable=values[0]!==n&&values.slice(1).every(t=>t===n);
    return measure('Nouvelle valeur stable',newStable,true,values);
  },
  58: function comparisonBaseline(changed,clear,n){
    const before=changed?0:n,reference=clear?n:before;
    return compare('Valeur distincte de la référence disponible',n,'≠',reference,{before});
  },
  59: function firstArrivalCredit(changed,previous,n){
    const credits=firstCredits(previous?[n]:[],changed?[n]:[]);
    return measure('Nombre de nouveaux crédits',credits.added,1,credits.identities);
  },
  60: function deadlineEntry(changed,open,n){
    const dates=changed?[n]:[],end=n+open;
    return compare('Arrivées avant la fermeture',dates.filter(t=>t<end).length,'>',0,{dates,end});
  },
  61: function exceptionOverride(exception,forbid,n){
    const rejected=forbid?[n]:[],overrides=exception?[n]:[];
    return measure('Refus restants',rejected.filter(t=>!overrides.includes(t)),[],{rejected,overrides});
  },
  62: function qualifiedVeto(exception,within,n){
    const scope=within?range(n+1):range(n),objections=exception?[n]:[];
    return measure('Refus dans le domaine de validité',objections.filter(x=>scope.includes(x)),[],scope);
  },
  63: function ruleRecency(exception,last,n){
    const dates=exception?[n,n+1]:[n];
    return measure('Date de la règle appliquée',last?Math.max(...dates):Math.min(...dates),n,dates);
  },
  64: function nearbyAuthority(exception,second,n){
    const distance=turns([n,n+1],second).slice(0,1+exception);
    return measure('Autorité la plus proche',distance.indexOf(Math.min(...distance)),0,distance);
  },
  65: function exceptionToken(exception,unused,n){
    const entitlement=exception?[n]:[];if(!unused)entitlement.pop();
    return compare('Autorisation non consommée',n,'∈',entitlement);
  },
  66: function nestedExemption(exception,restore,n){
    const exceptions=exception?[n]:[],protectedArea=restore?range(n+1):[];
    return measure('Dérogations restant applicables',exceptions.filter(x=>!protectedArea.includes(x)),[],protectedArea);
  },
  67: function narrowerRule(exception,precise,n){
    const general=range(n),special=general.slice(0,n-precise),rules=exception?[general,special]:[general];
    return measure('Taille du domaine décisionnaire',Math.min(...rules.map(t=>t.length)),general.length,rules);
  },
  68: function affordableException(exception,dear,n){
    const prices=[n+dear];if(exception)prices.push(n-1);
    return compare('Tarif le plus bas',Math.min(...prices),'<=',n,prices);
  },
  69: function frozenVerdict(exception,fixed,n){
    const updates=exception?[n+1]:[],verdict=fixed?n:updates.at(-1)??n;
    return measure('Verdict après réception des mises à jour',verdict,n,updates);
  },
  70: function roleExemption(exception,specific,n){
    const exceptions=exception?[n+1]:[],role=n+specific;
    return measure('Rôle sorti du régime ordinaire',exceptions.includes(role),false,{role,exceptions});
  },
  71: function uninterruptedSupply(hold,stored,n){
    const supply=range(n).map(t=>t===0||hold?1:0);
    const flow=run(stored?n-1:0,supply,(stock,v)=>stock+v-1);
    return compare('Réserve minimale pendant le service',Math.min(...flow.states),'>=',0,flow.states);
  },
  72: function sampledCondition(hold,inspect,n){
    const times=inspect?[0,n]:[0],fail=times.filter(t=>!hold&&t>0);
    return measure('Interrogations sans réponse',fail,[],times);
  },
  73: function renewableMandate(hold,renew,n){
    const certificates=[[0,renew?1:n]];if(hold&&renew)certificates.push([1,n]);
    const missed=range(n).filter(t=>!certificates.some(([a,b])=>t>=a&&t<b));
    return measure('Périodes sans mandat',missed,[],certificates);
  },
  74: function excessiveHold(hold,safety,n){
    const duration=hold?n:1,limit=safety?n-1:n;
    return compare('Durée continue du maintien',duration,'<=',limit);
  },
  75: function releaseTrigger(hold,unarmed,n){
    const pulse=range(n).map(t=>t===0||!!hold);
    const falling=pulse.filter((x,i)=>i>0&&pulse[i-1]&&!x);
    return measure('Impulsions sur relâchement armé',unarmed?0:falling.length,1,pulse);
  },
  76: function contestedHold(hold,needed,n){
    const release=hold?n:1,requests=needed?[n-1]:[];
    return measure('Demandes bloquées par le maintien',requests.filter(t=>t<release),[],{requests,release});
  },
  77: function guardianHandoff(hold,relief,n){
    const guard=range(n).map(t=>hold||t===0?'titulaire':relief?'relève':null);
    return measure('Périodes sans surveillance',guard.filter(x=>x===null).length,0,guard);
  },
  78: function finalPresence(hold,last,n){
    const check=last?n:0,active=hold?range(n+1):[0];
    return compare('Date du contrôle obligatoire',check,'∈',active);
  },
  79: function motionInertia(hold,inertia,n){
    const state=run(0,range(n),(v,t)=>t===0||hold?n:Math.max(0,v-(inertia?1:n)));
    return compare('Vitesse résiduelle en fin de trajet',state.last,'>',0,state.states);
  },
  80: function finalCatchup(hold,fix,n){
    const made=hold?n:1,complement=fix?Math.max(0,n-made):0;
    return measure('Travail complet après rattrapage',made+complement,n,{made,complement});
  },
  81: function certifiedStop(stop,final,n){
    const milestones=[n];if(final)milestones.push(n+1);
    const claimed=stop?[n+1]:[];
    return measure('Conclusions sans validation',claimed.filter(x=>!milestones.includes(x)),[],milestones);
  },
  82: function informativeStop(stop,repeated,n){
    const known=[n],refusal=repeated?n:n+1;
    if(!stop)known.push(refusal);
    return compare('Information intégrée avant l’arrêt',refusal,'∈',known);
  },
  83: function exitReserve(stop,tight,n){
    const reserve=tight?n:n+1,used=stop?0:1;
    return compare('Réserve laissée pour le retour',reserve-used,'>=',n,{reserve,used});
  },
  84: function actionAgreement(stop,agree,n){
    const actions=[n,agree?n:n+1],distinguishable=stop?[0,0]:[0,1];
    const groups=groupBy(actions.map((a,i)=>[a,distinguishable[i]]),t=>t[1]);
    const unresolved=Array.from(groups.values()).filter(g=>unique(g.map(t=>t[0])).length>1);
    return measure('Groupes exigeant encore un test',unresolved.length,0,actions);
  },
  85: function fragileOutcome(stop,withdraw,n){
    const future=withdraw?-n:1,final=n+(stop?0:future);
    return compare('Crédit à la clôture',final,'>=',n,{future});
  },
  86: function justifiedPruning(stop,exhausted,n){
    const remaining=exhausted?[n+1,n+2]:[n,n+2],abandoned=stop?remaining:[];
    return measure('Branches sacrifiées encore abordables',abandoned.filter(x=>x<=n),[],remaining);
  },
  87: function timelyRelease(stop,waiting,n){
    const freeAt=stop?n:n+1,due=waiting?n:n+1;
    return compare('Date de libération du moyen',freeAt,'<=',due);
  },
  88: function productiveLoop(stop,stale,n){
    const previous=stale?n:n-1,increment=n-previous;
    const forecast=stop?n:n+increment;
    return compare('Progrès conservé',forecast,'>=',n+increment,{previous,increment});
  },
  89: function correctionWindow(stop,offered,n){
    const fixes=offered?[n]:[],remaining=stop?[]:fixes.slice();
    return measure('Corrections utiles perdues',fixes.filter(t=>!remaining.includes(t)),[],fixes);
  },
  90: function postOccupancy(stop,remain,n){
    const position=stop?n:n+1,allowed=remain?[n]:[n,n+1];
    return compare('Position à la clôture',position,'∈',allowed);
  },
  91: function irreversibleRisk(certain,fatal,n){
    const possible=certain?['succès']:['succès','échec'],recovery=fatal?[]:[['échec',n]];
    return measure('Issues sans voie de récupération',possible.filter(t=>t!=='succès'&&!neighbors(recovery,t).length),[],recovery);
  },
  92: function consequentialRival(certain,diff,n){
    const choices=[n,n+diff].slice(0,certain?1:2);
    return measure('Décisions compatibles distinctes',unique(choices).length,1,choices);
  },
  93: function measurementExpense(certain,paid,n){
    const cost=certain&&paid?1:0,remains=n-cost;
    return compare('Moyens après observation',remains,'>=',n,{cost});
  },
  94: function localCheck(certain,novel,n){
    const history=novel?[0]:[0,n];if(certain)history.push(n);
    return compare('Situation vérifiée',n,'∈',history);
  },
  95: function relevantWitness(certain,similar,n){
    const witness=certain?[[n,similar?1:0]]:[];
    return compare('Mesure dans le contexte requis',[n,1],'∈',witness);
  },
  96: function revisionGrounds(certain,conflict,n){
    const evidence=certain?[n+conflict]:[],expected=n;
    return compare('Réfutations indépendantes',evidence.filter(x=>x!==expected).length,'>',0,evidence);
  },
  97: function evidenceOrProbe(certain,spent,n){
    const routes=[];if(certain)routes.push([0,n]);if(!spent)routes.push([0,1],[1,n]);
    return measure('Doute encore résoluble',!!route(routes,0,n),true,routes);
  },
  98: function reconcileReadings(certain,challenge,n){
    const claims=challenge?[n,n+1]:[n],reference=certain?[n]:[];
    const retained=claims.filter(c=>!reference.length||reference.includes(c));
    return measure('Lectures distinctes encore recevables',unique(retained).length,1,{claims,reference});
  },
  99: function robustAction(certain,disjoint,n){
    const scenarios=[[0,n],disjoint?[1]:[1,n]].slice(0,certain?1:2);
    return compare('Gestes sûrs communs',scenarios[0].filter(x=>scenarios.every(row=>row.includes(x))).length,'>',0,scenarios);
  },
  100: function evidenceDeadline(certain,late,n){
    const at=certain?n+late:0,actTime=1;
    return compare('Date d’exécution',at+actTime,'<=',n+1,{at,actTime});
  },
};
