// Historical evidence adapters for the OFFLINE report. Deliberately retain
// incompatible targets and protocols. No weighting across these tests.
import assert from 'node:assert/strict';
import {evidence,read,digest,sum} from './harness.mjs';
const get=(k,ext='.json.gz')=>read(evidence+k+ext);
const ratio=(a,b)=>{assert(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>=0&&a<=b&&b>0);return a+'/'+b};
const count=(rows,f)=>rows.filter(f).length;
export function measures(projections){
 const cases=new Map();
 function add(code,id,kind,observation,detail,source){
   assert(!cases.has(code));
   cases.set(code,{id,kind,observation,detail,source});
 }
 {
   const k='U148d-profile',t=get(k),a=t.observed,b=t.counterfactual;
   const revised=get('U148f-profile').fresh;
   add('DIM6',k,'profil relatif',
     'Contact sur le chemin '+ratio(a.cascade,a.probes)+', hors chemin '+ratio(b.cascade,b.probes)+
     ', dont '+(b.probes-b.interpreted)+' sans lecture.',{a,b,revised},t.source);
 }
 for(const t of get('U148g-controls').results){
   const n=sum(t.levels,q=>q.rows.length),pairs=t.levels.flatMap(q=>q.orderPairs);
   const best=sum(t.levels,q=>Math.max(...Object.values(q.scores)));
   add(t.code,'U148g-controls','ajustement rétrospectif',
     'Meilleure loi après observation '+ratio(best,sum(t.levels,q=>q.scorable))+' sur '+n+
     ' interventions. Ordres concordants '+ratio(count(pairs,q=>q.same),pairs.length)+'.',{n,best},t.source);
 }
 {
   const k='U148j-transport',t=get(k);
   const simulated=sum(t.levels,l=>l.sample.states),actual=sum(t.levels,l=>l.interventions.length);
   add(t.code,k,'viabilité','États simulés '+simulated+', interventions natives ciblées '+actual+'.',
     {simulated,actual},t.source);
 }
 for(const t of get('U148k-relations').tests){
   const extra=sum(t.rows,q=>q.other.length);
   add(t.code,'U148k-relations','relations concurrentes',
     'Décisions comparées '+t.rows.length+', autres interventions '+extra+'.',{extra},t.source);
 }
 {
   const k='U148l-bindings',t=get(k),extra=t.levels.flatMap(l=>l.extra);
   const n=sum(extra,q=>q.available),r=sum(extra,q=>q.correct),naive=sum(extra,q=>q.naiveCorrect);
   add(t.code,k,'indices répétés','Indices visibles '+ratio(r,n)+', lecture sans consommation '+
     ratio(naive,sum(extra,q=>q.naiveAvailable))+'.',{erasures:sum(t.levels,l=>l.erasures.length)},t.source);
 }
 {
   const k='U148m-contests',t=get(k),extra=t.rows.flatMap(q=>q.questions);
   const forced=count(extra,q=>q.follow?.forced);
   add(t.code,k,'réponses possibles','Issues forcées selon le modèle '+ratio(forced,extra.length)+'.',
     {forced},t.source);
 }
 {
   const k='U149b-series',t=get(k),rows=t.rows.filter(q=>q.applied!==null);
   const n=sum(rows,q=>q.queries.length);
   add(t.code,k,'ordres possibles',n+' interrogations sur '+rows.length+' décisions suivies d’une action.',
     {n},t.source);
 }
 {
   const k='U149c-horizons',t=get(k),branches=t.anchors.flatMap(q=>q.tree);
   const n=count(branches,q=>q.expected&&q.actual&&digest(q.expected)===digest(q.actual));
   add(t.code,k,'horizons bornés','Vecteurs concordants '+ratio(n,branches.length)+
     ' sur les arbres explorés.',{effects:sum(branches,q=>q.effective)},t.source);
 }
 {
   const k='U149d-endurance',t=get(k),trials=t.questions.flatMap(q=>q.trials);
   add(t.code,k,'épuisement','Épuisements observés '+ratio(count(trials,q=>q.result==='depleted'),trials.length)+
     ' dans les essais de direction.',{levels:t.questions.map(q=>q.level)},t.source);
 }
 for(const t of get('U150a-assessment','.json').rows){
   const a=sum(t.levels,q=>q.checks.credit.yes),b=sum(t.levels,q=>q.checks.credit.no);
   add(t.code,'U150a-assessment','effet terminal','Crédit ou absence de crédit '+ratio(a,a+b)+
     ' sur les interventions.',t.totals);
 }
 for(const t of get('U151c-coupling').records){
   add(t.code,'U151c-coupling','liaison',
     'Crédit ou absence '+ratio(...t.stats.credit)+', positions '+ratio(...t.stats.pose)+'.',t.stats,t.source);
 }
 {
   const k='U152a-network',t=get(k),c=t.comparisons[0];
   add('LOGI',k,'inférence sur le réseau','Configurations intégralement prévues '+
     ratio(c.score.all,c.score.forecasts)+' puis '+ratio(c.after.all,c.after.forecasts)+
     ' hors des '+c.extra+' expériences ciblées.',{initial:c.score,heldOut:c.after},t.source);
 }
 {
   const k='U153b-confirmed',t=get(k);
   for(const a of t.summary){
     const v=t.tests.at(-1).rows.find(q=>q.code===a.code);
     add(a.code,k,'continuité du flux','Branches '+ratio(a.correct,a.branches)+', propositions du pilote '+
       ratio(v.confirmed,v.proposed)+'.',a);
   }
 }
 {
   const k='U154c-progress',t=get(k).records.at(-1);
   add(t.code,k,'progression','Propositions concordantes '+ratio(t.stats.fit,t.stats.proposed)+
     ', réfutées '+t.stats.refuted+'.',t.stats);
 }
 for(const t of get('U155f-selected').arms.at(-1).rows){
   add(t.code,'U155f-selected','changement discriminant','Propositions confirmées '+
     ratio(t.stats.confirmed,t.stats.proposed)+', souvenirs du même univers retrouvés '+t.stats.retrieved+'.',t.stats);
 }
 for(const tag of projections){
   const k=tag+'-projection',{records,proof}=get(k);
   assert.equal(digest(records),proof);
   for(const t of records){
     const {factual:a,branches:b}=t.stats;
     assert.equal(t.proof,digest({levels:t.levels,rows:t.rows}));
     if(t.stats.contributions){
       const v=t.stats;
       for(const h of [a,b]){
         assert.equal(h.match+h.error+h.unreadable,h.total);
         assert(h.correctWins<=h.observedWins&&h.correctWins<=h.expectedWins&&h.correctWins<=h.match);
         assert(h.correctIdle<=h.idle&&h.idle<=h.total);
       }
       const detail='États ou crédits conformes '+ratio(a.match,a.total)+' sur la trajectoire, '+
         ratio(b.match,b.total)+' sur les autres commandes représentées. Parmi les alternatives, '+
         b.idle+' réglages identiques, '+b.error+' erreurs et '+b.unreadable+' lectures impossibles.';
       add(t.code,k,'contributions combinées',detail,v,t.source);
       continue;
     }
     if(t.stats.predictions){
       const v=t.stats;
       for(const h of [a,b])assert.equal(h.match+h.error+h.uncertain+h.unreadable,h.total);
       const branches='Alternatives '+ratio(b.match,b.total)+', incertaines '+b.uncertain+
         ', erreurs '+b.error+', illisibles '+b.unreadable+'. ';
       if(v.partitions){
         add(t.code,k,'intervention et cadrage',branches+'Partition à réponse positive unique '+
           ratio(v.singlePositive,v.partitions)+'.',v,t.source);
       }else{
         add(t.code,k,'engagement différé',branches+'Suites entièrement prévues '+
           ratio(v.fullyPredicted,v.continuations)+', dont '+v.outcomes.filter(x=>x==='credit').length+
           ' avec crédit observé.',v,t.source);
       }
       continue;
     }
     add(t.code,k,'simulation à préfixe fixé','Transitions et crédits '+ratio(a.matched+a.credited,a.total)+
       ', alternatives projetées concordantes '+ratio(b.matched,b.total)+
       ', stationnaires sans transition '+(b.still??0)+', défaites '+(b.loss??0)+'.',t.stats,t.source);
   }
 }
 return cases;
}
