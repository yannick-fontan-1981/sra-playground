// Read-only examiner. This inventory never enters the reader's module
// graph, options, memory or iterator. It contains no command payload.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum,game} from './harness.mjs';
import {verdict} from './historical-verdict.mjs';
import {lexicon} from './historical-report.mjs';
import {openCode,registry} from './discovery-roster.mjs';

const source=["U722b-intact","U769a-sources","U769b-authority","U789b-matched","U789d-components","U789f-roles","U789h-links","U790b-conditions","U790d-live","U828-integrated"];
const base='docs/unified/evidence/';
const collect=key=>read(base+key+'.json.gz');
const groups=xs=>Object.fromEntries([...Map.groupBy(xs,t=>t)].map(([k,v])=>[k,v.length]));
const attributed=r=>r.relation??r.host;
const count=(xs,f)=>xs.filter(f).length;

// U789 and U790 studied the ability of H to benefit from an earlier
// observer. Recheck them as controls for *direction* of transmission.
function relay(){
  const sets=source.slice(3,9).map(key=>{
    const {index,items,report}=collect(key);
    assert.equal(items.length,index.plan.length);
    for(const [i,t]of items.entries()){
      assert.deepEqual(t.origin,openCode(t.result.code));
      assert.equal(t.source,index.source);
      assert.equal(t.seal,digest(t.result));
      assert.equal(t.seal,index.receipts[i]);
    }
    return {key,report,items:items.map(t=>({code:t.origin.code,arm:t.arm,won:t.result.won}))};
  });
  const [retained,components,roles,conditions,notes,receiver]=sets;
  const {code,interaction}=receiver.report;
  const levels=(study,arm)=>study.items.find(t=>t.code===code&&t.arm===arm).won;
  assert.deepEqual(notes.report.eligible,[code]);
  assert.equal(retained.items.length,8);
  assert.equal(components.items.length,10);
  assert.equal(roles.items.length,9);
  assert.equal(conditions.items.length,8);
  assert.equal(conditions.report.interactions.witnessed,interaction);
  assert.equal(levels(receiver,'joint')-levels(receiver,'material')-
    levels(receiver,'passage')+levels(receiver,'silent'),interaction);
  return {direction:'K-to-H',code,interaction,
    kept:levels(retained,'keep'),erased:levels(retained,'erase'),
    stages:sets.map(({key,items})=>({key,count:items.length,opposite:items.filter(t=>t.code===code)}))};
}

const status=(p,level)=>{
  if(!p)return 'no-intervention';
  if(p.remaining)return 'retained-elsewhere';
  if(!p.lost)return 'no-score-loss';
  if(!p.motion)return 'unlocalized';
  if(p.motion.level===level)return 'first-divergence';
  return p.motion.level<level?'different-prefix':'common-prefix';
};
function levelDescription(r,facts,level,withdrawals,current,old){
  const first=r.steps.findIndex(t=>t.level===level);
  const last=first+r.cost[level-1];
  assert(first>=0&&last<=r.steps.length);
  assert.equal(count(r.steps,t=>t.level===level),last-first);
  const series=facts.slice(first,last);
  assert.equal(series.at(-1).outcome,'credit');
  assert.equal(count(series,t=>t.outcome==='credit'),1);
  const columns=groups(series.map(attributed));
  const modes=[];
  for(const [role,n]of Object.entries(columns)){
    const p=withdrawals.find(t=>t.relation===role);
    const i=series.findIndex(t=>attributed(t)===role);
    modes.push({role,n,at:i+1,attribution:status(p,level),firstGap:p?.motion?.level??null,
      loss:p?.lost??null,remaining:p?.remaining??null});
  }
  const claims=series.flatMap(t=>t.claims??[]);
  const k=level<=current.won?'credit':level===current.won+1?
    current.steps.length>(current.credits.at(-1)??0)?'attempt':'no-action':'not-reached';
  return {level,h:{steps:series.length,modes,outcomes:groups(series.map(t=>t.outcome)),
    tests:claims.length,confirmed:count(claims,t=>t.matched===true),
    refuted:count(claims,t=>t.matched===false)},
    k10:old.won>=level,k,issued:k==='credit'?current.credits[level-1]-(current.credits[level-2]??0):
      k==='attempt'?current.steps.length-(current.credits.at(-1)??0):0};
}


const starts=(r,i)=>i===0?r.opening:r.steps[i-1].after;
const action=t=>t?[t.action,t.point?.x??null,t.point?.y??null]:null;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function prefix(h,facts,k){
  let i=0,different=null;
  for(;i<h.steps.length;i++){
    const e=k.events[i],s=k.steps[i],teacher=h.steps[i];
    if(!e)break;
    assert.equal(starts(h,i),starts(k,i));
    const p=e.proof;
    const learner=p.requests.map(t=>[t.rel??null,t.effect??null]);
    if(!different&&!learner.some(([x])=>x===facts[i].relation))
      different={at:i+1,level:teacher.level,h:attributed(facts[i]),k:learner};
    if(!eq(action(s),action(teacher)))break;
    assert.equal(s.after,teacher.after);
    assert.equal(s.level,teacher.level);
  }
  if(i===h.steps.length)assert.equal(i,k.steps.length);
  const differentChoice=i<h.steps.length?{at:i+1,level:h.steps[i].level,
    stopped:!k.steps[i],offered:k.events[i]?.proof.candidates.some(t=>{
      const c=t.first;
      return eq(action(h.steps[i]),[c.d,c.p?.[0]??null,c.p?.[1]??null]);
    })??null}:null;
  // The vocabularies are different. A different noun is not evidence
  // of an intellectual omission, nor is a coinciding command agreement.
  return {common:i,differentVocabulary:different,choice:differentChoice};
}

function reportLevel(z,h,k,ledger,budgets,shared){
  const start=h.steps.findIndex(t=>t.level===z.level);
  const stop=start+z.h.steps;
  const seq=ledger.slice(start,stop);
  const first=k.credits[z.level-2]??0;
  assert.equal(starts(h,start).length,64);
  const seen=z.k!=='not-reached';
  const snapshot=seen?starts(k,first):null;
  const room=budgets[z.level-1];
  assert(room>=z.h.steps&&room>=z.issued);
  if(seen)assert.equal(k.events[first].proof.remaining,room);
  const changes=[];
  for(const [i,t]of seq.entries()){
    const role=attributed(t);
    if(!i||attributed(seq[i-1])!==role)changes.push([i+1,role]);
  }
  const intended=seq.flatMap(t=>t.claims.filter(a=>a.intended));
  const useful=intended.filter(v=>v.matched===true);
  const result=seq.map((t,i)=>({t,b:h.steps[start+i]}));
  const main={conditions:groups(seq.map(t=>t.condition??'unavailable')),
    choices:sum(seq,t=>t.choices??0),shifts:changes,targets:groups(intended.map(t=>t.relation)),
    hits:useful.length,miss:count(intended,t=>t.matched===false),unseen:count(intended,t=>t.matched==null),
    competing:count(seq,t=>t.claims.some(c=>c.intended&&c.matched)&&t.claims.some(c=>!c.intended&&c.matched===false)),
    silent:count(result,t=>!t.b.changed),terminalUnmeasured:seq.at(-1).claims.filter(a=>a.actual==null).length};
  const slice=seen?k.events.slice(first,first+z.issued):[];
  const charge={};
  for(const e of slice)for(const [name,v]of Object.entries(e.review.cost.spent))charge[name]=(charge[name]??0)+v;
  const observed={...z.h,...main,balances:[room,room-z.h.steps],from:start+1,until:stop};
  const attempts={steps:z.issued,start:seen?first+1:null,spent:charge,remaining:seen?room-z.issued:null,
    needs:groups(slice.flatMap(e=>e.proof.requests.map(t=>t.effect)))};
  return {...z,entry:{h:starts(h,start),k:snapshot,room,same:snapshot==null?null:snapshot===starts(h,start)},
    h:observed,pupil:attempts,comparable:start<=shared.common&&seen,
    trigger:z.k==='credit'?'no-resolution-deficit':seen?'first-impasse':'unseen-after-earlier-stop'};
}

function blockage(k){
  if(k.finished)return null;
  const end=k.events.at(-1).proof;
  const since=k.credits.at(-1)??0;
  const frames=k.events.slice(since,-1);
  const obs=frames.map(e=>e.review.reads.find(t=>t.relation==='response')).filter(Boolean);
  const changes=obs.map(t=>t.actual?.outcome??t.status);
  const last=obs.at(-1);
  const issue=last?.revision?.population?.stop??last?.stop??end.lack;
  const axis=end.lack==='capacity'?'cost':
    end.lack==='no-reachable-difference'?'preconditions':
    issue==='identity-not-recovered'?'representation':
    issue==='unexpected-displacement'?'revision':
    issue==='no-remote-effect'?'memory':
    changes.every(v=>v==='stationary')?'means':'reading';
  return {reason:end.lack,issue,axis,changes,steps:k.steps.length-since,rest:end.remaining,
    requests:end.requests.map(t=>t.effect),seen:end.inputs,expenditure:end.cost.spent};
}
function learnerRecords(baseName){
  const batch=collect(baseName);
  const rows=batch.items.filter(t=>t.arm==='model');
  assert.equal(rows.length,40);
  return rows.map(item=>{
    const {result:r,origin}=item;
    assert.equal(item.seal,digest(r));
    assert.equal(r.seal,digest(r.events));
    assert.equal(r.hash,digest(r.steps));
    assert.deepEqual(openCode(r.code),origin);
    const credits=r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);
    assert.equal(credits.length,r.won);
    return {...r,credits};
  });
}

export function inventory(){
  const relayStudy=relay();
  const {refs,pairs,info}=verdict();
  const declared=collect(source[1]);
  const previous=collect(source.at(-1));
  const {H,K,F}=previous.matrix;
  const pupils=learnerRecords('U848b-native');
  const all=[];
  for(const {code,population,fold,levels}of registry){
    const unit=game.get(code);
    const h=refs.get(code).r;
    const ledger=declared.rows.find(t=>t.code===code);
    const k=pupils.find(t=>t.code===code);
    const old=K.list.find(t=>t.code===code);
    const original=H.list.find(t=>t.code===code);
    const relief=F.list.find(t=>t.code===code);
    assert.equal(ledger.steps,h.hash);
    assert.equal(original.raw,h.hash);
    assert.equal(original.opening,k.opening);
    assert.equal(original.seed,k.seed);
    assert.equal(h.levels,levels);
    assert.equal(h.won,levels);
    assert.equal(relief.fromH+relief.fromK,levels);
    const controls=pairs.filter(p=>p.code===code);
    const shared=prefix(h,ledger.events,k);
    const stop=blockage(k);
    const stage=[];
    for(let level=1;level<=levels;level++){
      const z=levelDescription(h,ledger.events,level,controls,k,old);
      stage.push(reportLevel(z,h,k,ledger.events,unit.budgets,shared));
    }
    const family=/^SS\d\d$/.test(code)?'Sinking Star':
      ['LS19','LS20'].includes(code)?'LS19/20':code;
    const links=controls.map(t=>({role:t.relation,retained:t.remaining,loss:t.lost,
      at:t.role?.at??null,act:t.motion?.at??null,level:t.motion?.level??null,
      balance:t.steps-t.reference}));
    all.push({code,population,group:unit.group,official:unit.group==='official',fold,family,
      exposure:'development-native',levels,shared,stop,links,stage,
      k:{won:k.won,steps:k.steps.length,previous:old.won,seal:k.seal},
      h:{won:h.won,steps:h.steps.length,seal:ledger.decisions},
      relay:{model:relief.fromK,teacher:relief.fromH}});
  }
  const profiles=all.flatMap(g=>g.stage.map(s=>({...s,code:g.code})));
  const total={games:all.length,official:count(all,t=>t.official),lines:profiles.length,
    observations:sum(profiles,t=>t.h.steps),prospects:sum(profiles,t=>t.h.tests),
    complete:count(all,t=>t.k.won===t.levels),uncredited:count(all,t=>!t.k.won),
    current:groups(profiles.map(t=>t.k)),missing:groups(all.flatMap(t=>t.stop?[t.stop.axis]:[])),
    issued:sum(profiles,t=>t.issued),old:count(profiles,t=>t.k10),
    fromK:sum(all,t=>t.relay.model),fromH:sum(all,t=>t.relay.teacher)};
  assert.deepEqual([total.games,total.official,total.lines,total.observations,total.complete,total.uncredited,
    total.current.credit,total.issued,total.old,total.fromK,total.fromH],[40,5,270,7078,15,16,118,4078,109,104,166]);
  const offers=all.filter(t=>!t.k.won&&t.stop.reason==='no-anchored-operator'&&t.stop.steps===2&&
    t.stop.changes.length===2&&t.stop.changes.every(v=>v==='stationary')&&t.stage[0].h.modes.length===1&&
    t.stage[0].h.modes.some(p=>p.attribution==='first-divergence'&&p.loss===t.levels)).map(t=>t.code);
  assert.deepEqual(offers,['CATR','DAME','STCK']);
  const byRole=[...new Set(profiles.flatMap(t=>t.h.modes.map(v=>v.role)))].sort().map(role=>{
    const linked=profiles.filter(t=>t.h.modes.some(v=>v.role===role));
    const missing=linked.filter(t=>t.k!=='credit');
    const tests=all.flatMap(t=>t.links.filter(v=>v.role===role));
    return {role,uses:sum(linked,t=>t.h.modes.find(v=>v.role===role).n),
      levels:linked.length,missing:missing.length,games:[...new Set(missing.map(t=>t.code))],
      first:count(missing,t=>t.trigger==='first-impasse'),
      losses:count(tests,t=>!t.retained&&t.loss>0),replaced:count(tests,t=>t.retained>0),
      tested:tests.length,quicker:count(tests,t=>!t.retained&&!t.loss&&t.balance<0)};
  });
  assert.equal(sum(byRole,t=>t.uses),7078);
  return {version:1,source:[...source,'U848b-native'],total,offers,relayStudy,byRole,all,
    withdrawals:{tested:info.comparisons,lost:info.loss,affected:info.affected,faster:info.smaller}};
}

const support={
  credit:'franchi',attempt:'tenté','no-action':'vu sans émission','not-reached':'non atteint'
};
const state={
  'no-intervention':'non testé','retained-elsewhere':'encore actif',
  'no-score-loss':'autre voie','first-divergence':'écart ici',
  'different-prefix':'écart antérieur','common-prefix':'écart ultérieur',
  unlocalized:'indéterminé'
};
const localized={
  cost:'Coût. Distinguer la recherche épuisée d’une hypothèse jamais produite.',
  preconditions:'Préconditions. Chercher quelle transformation rendrait un autre contact pertinent.',
  reading:'Lecture. Comparer un changement immédiat ailleurs au silence et au retard.',
  memory:'Mémoire. Retirer le rappel des classes de commande et de réception au prochain crédit.',
  means:'Moyen. Chercher un destinataire ou une opération dont le retour sépare deux hypothèses.',
  revision:'Révision. Réévaluer la correspondance après le déplacement inattendu.',
  representation:'Représentation. Distinguer changement de porteur et perte de la fonction.'
};
const label=mode=>lexicon[mode]?.[0]??'annulation';
const target=(a,n)=>'| '+a.join(' | ')+' |'+(n?'\n|'+a.map(()=>'---|').join(''):'');
const group=t=>t.official?'officiel local':'Yannick';
function worksheet(data){
  const {total,all,byRole}=data;
  const off=all.filter(t=>t.official);
  const custom=all.filter(t=>!t.official);
  const lines=[
    '# HK0 · Registre des 270 niveaux au repère U848b','',
    '[Index](U850-distillation.md) · [Détail et références par niveau](evidence/U850b-inventory.json.gz) · [Calcul](../../scripts/unified/teacher-inventory.mjs) · [Fiches](distillation/registre.md) · [Attributions de H](U769-attribution.md)','',
    'H termine ces 40 jeux et 270 niveaux en 7 078 commandes. K, avant tout enseignement du présent chantier, franchit 118 niveaux en 4 078 commandes. Sur 152 niveaux manquants, 127 ne lui sont encore jamais apparus. Sur les 25 autres, 24 ont vu au moins une commande. Le dernier, deuxième niveau de SS09, se trouve à l’entrée du calcul sans émission. Ce sont les premières impasses à expliquer.','',
    target(['Développement','Jeux finis','Niveaux K','Tentés sans crédit','Vus sans émission','Non atteints','Gestes K','Gestes H'],true)];
  for(const cohort of [off,custom,all]){
    const levels=cohort.flatMap(t=>t.stage);
    const m=groups(levels.map(t=>t.k));
    lines.push(target([cohort===all?'Ensemble':group(cohort[0]),count(cohort,t=>t.levels===t.k.won)+'/'+cohort.length,
      (m.credit??0)+'/'+levels.length,m.attempt??0,m['no-action']??0,m['not-reached']??0,
      sum(cohort,t=>t.k.steps),sum(cohort,t=>t.h.steps)]));
  }
  lines.push('','Les familles sont des précautions de développement. Les dix Sinking Star sont regroupés et LS19 reste voisin de LS20. Le numéro de groupe documentaire est conservé pour signaler d’autres proximités possibles. Les cinq jeux officiels locaux ne constituent pas une évaluation officielle. Tous les exemples sont exposés. Aucun dossier de jury.','',
    '## Occasions regroupées par relation de H','',
    'Les usages comptent les gestes. Un même niveau mobilise parfois plusieurs relations. Les colonnes de retrait comptent des interventions par partie, avec une seule intervention sur une relation à la fois. Une dépendance établie dans H ne contraint pas K à reprendre sa méthode. Un retrait encore actif indique que la nomination étudiée est restée disponible ailleurs.','',
    target(['Relation de H','Gestes','Niveaux','Manquants à K','Premières impasses','Retraits','Avec perte','Encore actif','Plus courts à score égal','Contrôle de portée proposé'],true));
  for(const t of byRole.toSorted((a,b)=>b.first-a.first||b.missing-a.missing)){
    lines.push(target([label(t.role)+' ('+t.role+')',t.uses,t.levels,t.missing,t.first,t.tested,t.losses,t.replaced,t.quicker,
      lexicon[t.role]?.[2]??'Tester la conservation des connaissances après annulation exacte.']));
  }
  lines.push('','## Première rupture et continuité','',
    'Chaque partie commence à la première image. Le nombre de gestes en commun est arrêté dès le premier geste différent ou l’abstention. L’offre indique seulement si K proposait alors le geste de H. Un nom de relation différent peut décrire une autre manière valable de résoudre la situation. Les tests proposés sont des diagnostics de développement. La cause d’une impasse reste à prouver par intervention.','',
    target(['Partie','Origine','Lignée et groupe','K10','K actuel','Gestes communs','Geste H proposé par K au premier écart','Essai prioritaire'],true));
  for(const t of all){
    const changed=t.shared.choice;
    const issue=t.stop;
    const mode=!changed?'mêmes gestes':changed.offered==null?'inconnu':changed.offered?'oui':'non';
    const due=issue?'L'+(t.k.won+1)+' · '+issue.issue+' · '+localized[issue.axis]:'Conserver les crédits et comparer le coût.';
    lines.push(target(['['+t.code+'](#'+t.code.toLowerCase()+')',t.population+' · '+group(t),t.family+' · '+t.fold,t.k.previous,
      t.k.won+'/'+t.levels,t.shared.common,mode,due]));
  }

  lines.push('','## Détail exhaustif','',
    'L’entrée est le solde initial de gestes. Chaque intervalle H pointe sur les décisions et retours du dossier U769a, numérotés depuis 1. Les relations sont suivies de leur nombre d’emplois et du statut de leur retrait dans H. « Écart ici » localise la première commande différente lors de ce retrait. Le niveau du premier écart ne désigne pas forcément celui de la perte. Les trois comptes d’intentions mesurent les prévisions principales confirmées, réfutées et sans lecture. Un crédit sans image ne confirme aucune valeur cachée.','',
    'Le fichier de preuve fournit les empreintes de chaque observation d’entrée, le solde, les nombres de gestes par intervalle, les changements de rôle et les refus ou démentis mesurables. Une absence de changement est ambiguë. Les représentations internes, le coût de calcul par geste de H et les projets non exposés dans les reçus sont inconnus. Le fichier conserve séparément le premier écart de vocabulaire et le premier écart de commande. Un écart de trajectoire interdit les comparaisons locales qui suivraient. Les lignes ultérieures sont des totaux par niveau.','',
    'La colonne suivante renvoie au premier niveau rendu accessible par K ou au verrou antérieur. Les tests de la table des mécanismes s’appliquent aux relations de chaque ligne. Les leçons de ce recensement restent des hypothèses de développeur V0. Le parent de travail est la relation générique, les descendants à tester sont ses autres occurrences, et le contrôle de conservation reprend les lignes déjà franchies. Le premier enseignement sera enregistré à part pour distinguer une proposition d’un emploi effectif.');
  for(const t of all){
    lines.push('','### '+t.code,'',
      target(['Niveau','Entrée','Gestes H','Relation employée et statut du retrait','Prévisions + / − / ?','K','Gestes K','Suite pour K'],true));
    for(const z of t.stage){
      const {h}=z;
      const modes=h.modes.map(v=>label(v.role)+' ×'+v.n+' ('+state[v.attribution]+')').join(' · ');
      const next=z.k==='credit'?z.level<t.levels?'L'+(z.level+1):'fin':z.k==='not-reached'?'verrou L'+(t.k.won+1):localized[t.stop.axis].split('.')[0];
      lines.push(target([z.level,z.entry.room,h.from+'–'+h.until,modes,[h.hits,h.miss,h.unseen].join(' / '),
        support[z.k],z.k==='not-reached'?'—':z.issued,next]));
    }
  }
  return lines.join('\n')+'\n';
}

export const asset='docs/unified/evidence/U850b-inventory.json.gz';
export const document='docs/unified/U850-inventaire.md';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=inventory(),text=worksheet(data);
  if(process.argv[2]==='--write'){
    save(asset,data);
    writeFileSync(document,text,{flag:'wx'});
  }
  assert.deepEqual(read(asset),data);
  assert.equal(readFileSync(document,'utf8').replaceAll('\r\n','\n'),text);
  console.log(data.total,digest(data));
}
