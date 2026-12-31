// Regenerate the current, human-facing section of the single briefing.
// Only completed aggregate trials are read. No rows from the masked
// population enter a training index or a progress report.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {read} from './harness.mjs';
import {verify} from './meaning-transfer.mjs';
import {review} from './admission-comparison.mjs';

const root='docs/unified/';
const record=name=>read(root+'evidence/'+name);
const b='<!-- unified-progress -->',end='<!-- /unified-progress -->';
const number=n=>new Intl.NumberFormat('fr-FR').format(n);
const signed=v=>v>0?'+'+number(v):number(v);
export function aggregate(v,anchor){
  const {baseline:c,qualification:q,totals:t,cost}=v;
  assert.equal(c.key,'U447z');
  assert.equal(c.base,anchor.footprint);
  assert.equal(c.baseSteps,anchor.trajectory);
  assert.equal(v.examined,138);
  assert.equal(t.games,v.examined);assert.equal(t.levels,931);
  assert.equal(t.won,anchor.totals.won+c.gains-c.losses);
  assert.equal(t.finished,anchor.totals.finished+c.additions.length-c.lost);
  assert.equal(c.better+c.worse+c.unchanged,v.examined);
  assert.equal(v.code.literalMatches.length,0);
  assert(v.replay.length&&v.replay.every(t=>/^[a-f0-9]{64}$/.test(t)));
  for(const n of [t.gestures,cost.cpuUs,cost.undo,cost.reset])assert(Number.isSafeInteger(n)&&n>=0);
  assert(q.eligible.length<=c.additions.length);
  return {finished:t.finished,won:t.won,steps:t.gestures,cpu:cost.cpuUs/1e6,undo:cost.undo,reset:cost.reset,
    games:[c.additions.length,c.lost],levels:[c.gains,c.losses],eligible:q.eligible.length,accepted:q.accepted};
}
export function mobilization(v){
  const {status:s,responses:d,qualities:q,paired:p}=v.acquisition;
  const c=v.questionControl;
  assert.equal(v.source,c.source);assert.equal(c.examined,v.examined);
  assert.equal(v.examined,p.paired);assert.equal(p.paired,p.same+p.diverged);
  assert.equal(p.diverged,p.directGains+p.directLosses+p.passedBoth+p.failedBoth);
  assert.equal(p.steps,v.totals.gestures-c.totals.gestures);
  assert.equal(v.totals.won-c.totals.won,p.gains-p.losses);
  assert.equal(v.totals.finished-c.totals.finished,p.gamesGained-p.gamesLost);
  assert.equal(c.code.literalMatches.length,0);
  assert(c.replay.length&&c.replay.every(t=>/^[a-f0-9]{64}$/.test(t)));
  assert.equal(s.commands,v.totals.gestures);
  assert.equal(s.consulted+s.untested,s.commands);
  assert.equal(s.asked,d.sparse+d.alias+d.unexplained+d.limited+s.models);
  assert.equal(s.models,d.deferred+d.veto+d.passive+d.aligned+d.changed);
  assert.equal(s.changed,d.changed);
  assert.equal(s.asked+d['no-contrast']+d.absent,s.consulted);
  const correct=q.truePositive+q.trueNegative;
  assert.equal(correct,v.effectQuestions.accurate);assert.equal(q.total,v.effectQuestions.measured);
  assert(correct<=q.total&&q.total<=s.models&&v.acquisition.referenceChecked);
  return {trials:s.consulted,absent:d.absent,unasked:d['no-contrast'],asked:s.asked,
    sparse:d.sparse,ambiguous:d.alias,unexplained:d.unexplained,limited:d.limited,
    models:s.models,deferred:d.deferred,veto:d.veto,aligned:d.aligned,changed:d.changed,
    measured:q.total,correct,last:q.last,majority:q.majority,
    divergent:p.diverged,gained:p.gains,lost:p.losses,additional:p.additionalGames,steps:p.steps};
}

export function denialGain(v){
  const p=v.denialPair,c=v.denialControl;
  assert.equal(c.source,v.source);
  assert.deepEqual(c.code,v.code);
  assert.equal(c.examined,v.examined);
  assert.equal(c.policy,v.policy+'withoutusedenials');
  assert.equal(c.totals.games,v.totals.games);
  assert.equal(c.totals.levels,v.totals.levels);
  assert.equal(c.totals.won+p.gains-p.losses,v.totals.won);
  assert.equal(c.totals.finished+p.gamesWon-p.gamesLost,v.totals.finished);
  assert.equal(c.examined,p.paired);assert.equal(p.paired,p.same+p.diverged);
  assert.equal(p.diverged,p.immediate+p.delayed+p.unattributed);
  assert(c.replay.length&&c.replay.every(t=>/^[a-f0-9]{64}$/.test(t)));
  const saved=p.saved-p.spent;
  if(p.diverged===p.unaffected)assert.equal(c.totals.gestures-v.totals.gestures,saved);
  return {saved,diverged:p.diverged,paired:p.paired,immediate:p.immediate,
    gains:p.gains,losses:p.losses,invoked:v.denials.invoked,cpu:(v.cost.cpuUs/c.cost.cpuUs-1)*100};
}

export function localAcquisition(){
  const withdrawal=record('U606b-nominations.json.gz');
  const choice=record('U608k-isolated.json.gz');
  const [bare,questions,incidental,deliberate]=choice.summaries;
  assert.equal(withdrawal.part,'development');
  const codes=withdrawal.records.filter(t=>t.owner==='relative');
  assert.deepEqual(choice.roster,codes.map(t=>t.code).sort());
  assert.deepEqual(choice.summaries.map(t=>t.name),['unlearned','questions','passiveLearning','activeLearning']);
  for(const t of choice.summaries){
    assert.deepEqual(t.records.map(x=>x.code),choice.roster);
    assert.equal(t.won,t.records.reduce((n,r)=>n+r.proof.won,0));
    assert.equal(t.moves,t.records.reduce((n,r)=>n+r.proof.count,0));
  }
  return {...withdrawal.summary,sample:codes.length,possible:codes.reduce((s,t)=>s+t.levels,0),
    scores:[bare.won,questions.won,incidental.won,deliberate.won],asked:deliberate.won,
    retained:incidental.won,interaction:deliberate.won-incidental.won-questions.won+bare.won};
}

export function conditionEvidence(){
  const a=record('U613a-boundary.json.gz');
  const b=record('U613b-boundary.json.gz');
  const steps=b.records.flatMap(r=>r.trace);
  const missing=steps.filter(t=>!t.match);
  const reached=missing.filter(t=>t.extended?.reply?.matching);
  const alternatives=Math.max(...reached.map(t=>t.extended.distinct));
  for(const t of steps)delete t.extended;
  assert.deepEqual(a,b);
  const initial=record('U613d-isolated.json.gz');
  const next=record('U614b-isolated.json.gz');
  const results=[...initial.summaries,...next.summaries];
  const index=Object.fromEntries(results.map(t=>[t.name,t]));
  for(const t of results){
    assert.deepEqual(t.records.map(r=>r.code),initial.roster);
    assert.equal(t.won,t.records.reduce((n,r)=>n+r.proof.won,0));
    assert.equal(t.moves,t.records.reduce((n,r)=>n+r.proof.count,0));
  }
  const {base,change,renew,urgent,joint,ordinary}=index;
  assert.deepEqual(joint.records.map(r=>r.hash),ordinary.records.map(r=>r.hash));
  const skipped=joint.records.reduce((n,t)=>n+t.stats.imagined,0);
  const relays=record('U612h-public.json.gz');
  const [takeover,silent]=relays.withheld.summaries;
  const [full,control]=relays.full.summaries;
  assert.deepEqual(full.records.map(t=>t.hash),control.records.map(t=>t.hash));
  return {predicted:reached.length,missing:missing.length,alternatives,skipped,
    baseline:base.won,change:change.won,renew:renew.won,early:urgent.won,
    recovered:ordinary.won,completed:ordinary.finished,gestures:ordinary.moves,
    levels:takeover.levels,without:silent.won,with:takeover.won,
    same:full.won,unchanged:full.gestures,learned:full.totals.contributed,used:full.totals.used};
}

export function roleEngagement(v){
  const t=v.coupled;
  if(!t||!Number.isSafeInteger(t.needed))return;
  for(const k of ['opportunities','covered','needed','unavailable','offered','used','approved','contributed','foreign','goal','onPlan'])
    assert(Number.isSafeInteger(t[k])&&t[k]>=0);
  assert.equal(t.opportunities,t.covered+t.needed);
  const silent=t.needed-t.unavailable-t.offered;
  assert(silent>=0&&t.used<=t.offered&&t.approved<=t.used&&t.contributed<=t.foreign&&t.onPlan<=t.goal);
  return {covered:t.covered,asked:t.needed,absent:t.unavailable,silent,
    declined:t.offered-t.used,used:t.used,confirmed:t.approved,taught:t.contributed,ended:t.onPlan};
}

export function milestones(){
  const f=mobilization(record('U596z-verdict.json'));
  const [p,a]=record('U599p-development.json.gz').summaries;
  assert.equal(p.won,a.won);assert.equal(p.finished,a.finished);
  assert.equal(p.finished,p.results.length);assert.equal(p.finished,a.results.length);
  const changed=a.results.filter(t=>p.results.find(o=>o.code===t.code).hash!==t.hash);
  assert.equal(changed.length,a.changes.length);
  const saved=p.gestures-a.gestures;
  assert.equal(a.changes.reduce((s,t)=>s-t.cost,0),saved);
  const {changed:d,unchanged:h}=record('U601b-revision.json.gz').summary;
  return {f,conditions:conditionEvidence(),acquisition:localAcquisition(),denial:denialGain(record('U607z-verdict.json')),saved,total:p.finished,changes:changed.length,changed:d,unchanged:h};
}

// Keep substitution, transmission to another episode and wins on
// the sealed panel separate, even when their numerator is identical.
export function contactEvidence(){
  const source=record('U625a-contacts.json.gz').arms;
  const target=source[2].rows.find(r=>r.finished);
  assert(target);
  const transfer=source.map(t=>{
    const row=t.rows.find(x=>x.code===target.code);
    return {name:t.name,gestures:row.steps.length,won:row.won,
      recognized:row.decisions.filter(q=>q.before.candidate.proof.recall?.accepted).length};
  });
  const a=record('U625c-projections.json.gz');
  const changed=a.records.filter(x=>x.firstChange);
  assert.equal(new Set(changed.map(t=>t.code)).size,1);
  assert(changed.every(t=>t.code===target.code));
  const group=a.records.filter(t=>t.code===target.code);
  const stats=k=>({won:group.filter(q=>q[k].proof.state==='WIN').length,
    gestures:group.reduce((s,t)=>s+t[k].count,0)});
  const repeated=record('U624f-advice.json.gz').runs.map(t=>{
    const r=t.records.find(t=>t.code===target.code);
    return {won:r.won,selected:r.counts.selected,gestures:r.gestures};
  });
  const goals=record('U630f-advice.json.gz').runs.map(t=>{
    const r=t.records.find(t=>t.code===target.code);
    return {won:r.won,selected:r.counts.selected,gestures:r.gestures};
  });
  const complete=record('U630h-advice.json.gz');
  assert.equal(complete.pairs[0].changes.length,0);
  const matched=complete.runs.at(-1);
  const comparison=record('U632a-courses.json.gz').total;
  const joint=record('U623j-advice.json.gz').runs;
  const [basis,observer,reader,experiment]=joint;
  assert.equal(observer.won,basis.won);
  assert.deepEqual(observer.records.map(x=>x.hash),reader.records.map(x=>x.hash));
  const publicCount=reader.counts;
  assert.equal(publicCount.consulted,publicCount.withheld+publicCount.same+publicCount.protected+publicCount.offered);
  return {code:target.code,levels:target.levels,transfer,repeated,goals,comparison,intact:{games:matched.records.length,steps:matched.gestures},prior:stats('before'),
    adapted:stats('after'),views:group.length,remaining:a.records.length-group.length,
    publicCount,loss:basis.won-experiment.won,changed:experiment.counts.selected};
}
export function surfaceEvidence(){
  const goals=record('U635b-surfaces.json.gz'),contrast=record('U636b-surfaces.json.gz');
  const native=record('U637c-surfaces.json.gz'),before=record('U636d-surfaces.json.gz');
  const after=record('U637d-surfaces.json.gz');
  assert.deepEqual(before.records.map(t=>[t.code,t.view]),after.records.map(t=>[t.code,t.view]));
  assert.equal(contrast.records.length,1);
  const code=contrast.records[0].code;
  const rows=after.records.filter(t=>t.code===code);
  const recovered=g=>g.records.filter(t=>t.code===code&&t.active.won>=contrast.totals.active.won).length;
  assert.equal(goals.records.every(t=>t.active.hash===t.fixed.hash),true);
  return 'Sur les '+native.records.length+' jeux de développement, le lecteur de surfaces isolé franchit '+
    native.totals.active.won+' niveaux sur '+native.totals.active.levels+'. Les deux buts concurrents en donnent '+
    goals.totals.active.won+' avec ou sans révision. Sur '+code+', le changement de repère et de déplacement donne '+
    contrast.totals.unlinked.won+' niveau, la liaison aux préalables porte le total à '+contrast.totals.active.won+
    '. La correction du centre et des rôles reproduit ce résultat sur '+recovered(after)+' transformations sur '+
    rows.length+' contre '+recovered(before)+' auparavant. Ces trois jeux avaient déjà été résolus par le pilote complet.';
}
export function surfaceUse(t){
  if(!t)return;
  assert.equal(t.absent+t.proposed,t.considered);
  assert.equal(t.consultation,t.agree+t.protected+t.withheld+t.accepted);
  assert(t.issued<=t.accepted&&t.consultation<=t.proposed);
  assert(t.own<=t.credited&&t.credited<=t.forecast);
  return 'Le lecteur de surfaces a formulé '+number(t.proposed)+' propositions. Sur '+
    number(t.consultation)+' comparaisons, '+number(t.agree)+' accords, '+number(t.protected)+
    ' choix protégés, '+number(t.withheld)+' sans autorisation et '+number(t.accepted)+
    ' remplacements acceptés. '+number(t.issued)+' gestes exécutés sur cette base. Sur '+
    number(t.forecast)+' fins de niveau prévues, '+number(t.credited)+' constatées dont '+
    number(t.own)+' sur un geste choisi par ce lecteur. Ces observations ne suffisent pas à lui attribuer une victoire.';
}

export function contactUse(t,inheritance){
  if(!t)return;
  assert.equal(t.absent+t.proposed,t.considered);
  assert.equal(t.same+t.withheld+t.protected+t.offered,t.consulted);
  assert.equal(t.issued+t.restored,t.selected);
  assert(t.selected<=t.offered&&t.consulted<=t.proposed);
  const skipped=t.proposed-t.consulted;
  const r=inheritance;
  if(r)assert(r.recognized<=r.requested&&r.changedScale<=r.recognized&&
    r.selected<=r.published&&r.published<=r.recognized&&r.forecastCredit<=r.repeatCredit);
  const memory=r?' La mémoire a enregistré '+number(r.stored)+' relations. Sur '+number(r.requested)+
    ' tentatives, '+number(r.recognized)+' correspondances, dont '+number(r.changedScale)+
    ' à une autre échelle. Le premier geste proposé a été retenu par cet arbitrage '+number(r.selected)+
    ' fois et joué '+number(r.effective)+' fois tous lecteurs confondus. Les suites reconnues ont abouti à '+
    number(r.forecastCredit)+' crédits prévus.':'';
  return 'Sur '+number(t.considered)+' lectures, '+number(t.absent)+' sans proposition et '+
    number(t.proposed)+' propositions, dont '+number(skipped)+' hors arbitrage. Parmi les propositions examinées, '+
    number(t.same)+' accords, '+number(t.withheld)+' hors autorisation, '+number(t.protected)+
    ' écartées pour protéger le choix en cours et '+number(t.offered)+' admises. '+
    number(t.selected)+' ont été retenues, dont '+number(t.restored)+' retours. '+
    'Sur '+number(t.issued)+' déplacements exécutés, '+number(t.matched)+' effets prévus et constatés et '+
    number(t.failed)+' prévisions démenties. '+
    number(t.complete)+' crédits correspondent à la fin prévue d’un plan choisi par ce lecteur.'+memory;
}

export function development(){
  const publications=[
    ['U654','warranted','induced','Enquête ciblée'],
    ['U655','actors','warranted','Appuis simultanés'],
    ['U656','extent','actors','Portée déduite'],
    ['U657','retained','extent','Obstacles liés'],
    ['U658','banking','retained','Appuis consommés'],
    ['U659','rebound','banking','Rôles et accès révisés'],
    ['U661','revisedOrder','rebound','Superpositions et transmission'],
    ['U662','projectedSigns','revisedOrder','Objets et projections'],
    ['U663','otherMeans','projectedSigns','Moyens concurrents et distances'],
    ['U664','jointRanking','otherMeans','Classement et simultanéité'],
    ['U668','population','jointRanking','Révision du sol'],
    ['U669','collectiveSpan','population','Enquête immédiate écartée'],
    ['U670','regionPlan','population','Région d’arrivée après épuisement du premier essai'],
    ['U672','possibleStudy','regionPlan','Préparation d’une mesure et révision partielle'],
    ['U673','projectedRole','possibleStudy','Participant et image projetée'],
    ['U674','relocate','projectedRole','Déplacement d’un appui déjà installé'],
    ['U677','stock','relocate','Préserver le choix d’utilisation des moyens'],
    ['U679','transferable','stock','Origine d’un objet et conditions de réception'],
    ['U681','immediateAnalogy','stock','Emprunt d’une loi et anticipation de la mesure'],
    ['U682','linkedContact','stock','Réaffectation des contacts et des récepteurs masqués'],
    ['U686','relayStores','linkedContact','Réapprovisionnement et portée du contact']
  ];
  const lines=[];
  for(const [id,arm,ref,label]of publications){
    if(!existsSync(root+'evidence/'+id+'b-projects.json.gz'))break;
    const take=key=>{
      const x=record(id+key+'-projects.json.gz');
      const row=x.arms[arm];
      const comparison=x.pairs.find(p=>p.a===ref&&p.b===arm);
      const m=row.metrics;
      assert.equal(m.actions,row.records.reduce((n,t)=>n+t.proof.count,0));
      assert.equal(m.won,row.records.reduce((n,t)=>n+t.won,0));
      assert.equal(x.arms[ref].metrics.won+comparison.gained-comparison.lost,m.won);
      assert.equal(m.levels,key==='b'?80:800);
      const changes=comparison.differences.filter(t=>t.delta);
      return {source:x.sources[arm],actions:m.actions,won:m.won,levels:m.levels,finished:m.finished,
        max:m.maxBranches,developed:m.expanded,transitions:m.transitions,cpu:m.cpuUs/1e6,
        gained:comparison.gained,lost:comparison.lost,changes:changes.map(t=>[t.code,t.delta]),
        ...(key==='b'&&{scores:row.records.map(t=>[t.code,t.won])})};
    };
    const native=take('b'),views=existsSync(root+'evidence/'+id+'d-projects.json.gz')?take('d'):undefined;
    if(views)assert.equal(views.source,native.source);
    lines.push({id,label,native,views});
  }
  const pilots=['k','l'].map(key=>{
    const run=record('U644'+key+'-model.json.gz').runs[0];
    assert(run.policy.startsWith('counted-factoredmodelgrounds'));
    assert.equal(run.levels,80);
    return {won:run.won,commands:run.gestures};
  });
  const checks=[];
  for(const [id,name,mode]of [
    ['U667w','modelmeanswithoutnominationrelative','privation'],
    ['U667x','modelmeans','intact'],
    ['U671s','modelregionboundwithoutnominationrelative','privation'],
    ['U671t','modelregionbound','intact'],
    ['U676k','modelaligned','intact, préfixe confirmé'],
    ['U676k','modelalignedfresh','intact, entrée vérifiée'],
    ['U676k','modelalignedmatchedfresh','retrait du contrôle de trajet'],
    ['U680w','modelprovisionwithoutnominationrelative','privation'],
    ['U683n','modeljointcreditwithoutnominationrelative','privation'],
    ['U683o','modeljointcredit','intact'],
    ['U680x','modelprovision','intact']
  ]){
    const path=id+'-model.json.gz';
    if(!existsSync(root+'evidence/'+path))continue;
    const run=record(path).runs.find(r=>r.policy==='counted-factored'+name);
    assert.equal(run.levels,80);
    checks.push({id,mode,won:run.won,commands:run.gestures});
  }
  return {lines,pilots,checks};
}

export function developmentStatus({lines,pilots,checks=[]}){
  const last=lines.at(-1),first=lines[0];
  // Some trials were rejected. The next trial can inherit an older reference.
  const base=new Map(first.native.scores);
  const end=new Map(last.native.scores);
  assert.equal(base.size,10);
  assert.equal(end.size,10);
  const changes=[];
  for(const [name,v]of end){
    assert(base.has(name));
    const delta=v-base.get(name);
    if(delta)changes.push(name+(delta>0?' +':' ')+delta);
  }
  const intro='Le lecteur isolé passe de '+first.native.won+' à '+last.native.won+
    ' niveaux sur 80 entre '+first.id+' et '+last.id+'. '+last.native.finished+
    ' jeux terminés sur les dix départs ouverts.'+(changes.length?' Écarts entre ces deux mesures sur les mêmes départs ouverts, '+changes.join(', ')+'.':'');
  const controls='Sur ces dix jeux, les contrôles U644 du pilote partagé donnent '+pilots[1].won+
    '/80 en privation et '+pilots[0].won+'/80 avec le pilote intact.'+
    (checks.length?' Mesures ultérieures du pilote sur les mêmes départs. '+
      checks.map(r=>r.id+' ('+r.mode+') donne '+r.won+'/80 en '+number(r.commands)+' gestes.').join(' '):'')+
    ' Chaque essai est comparé à sa propre référence. U669 et U670 repartent tous deux de U668. Une présentation transformée reste une variante du même jeu.';
  const rows=lines.map(({id,label,native:n,views:v})=>'| ['+id+'](evidence/'+id+'b-projects.json.gz) · '+label+
    ' | '+n.won+'/80 | '+n.gained+' / '+n.lost+' | '+number(n.actions)+' | '+number(n.developed)+
    ' | '+(v?'['+v.won+'/800](evidence/'+id+'d-projects.json.gz)':'À vérifier')+' |');
  return {intro,controls,rows};
}

export function render(tags){
  assert(tags.length>0&&new Set(tags).size===tags.length);
  for(const t of tags)assert(/^U\d+[a-z]+$/.test(t));
  const anchor=record('U447z-verdict.json');
  const rows=tags.map(tag=>({tag,...aggregate(record(tag+'-verdict.json'),anchor)}));
  const last=rows.at(-1);
  const v=record(last.tag+'-verdict.json');
  const use=roleEngagement(v),advice=contactUse(v.contactAdvice,v.contactInheritance),contacts=contactEvidence();
  const forecasts=record('U616b-forecasts.json.gz').results.beyond.mixed;
  const lineage=record('U576a-lineage.json.gz');
  const {base,extensions}=lineage;
  const tests=record('U448e-questions.json.gz');
  assert.equal(tests.cards,base.M.links+extensions.M.links);
  assert.equal(tests.cards,base.P.links+extensions.P.links);
  const saved=record('U574c-reserved.json.gz').summary;
  const opened=record('U575g-comparison.json.gz').runs.active.find(x=>x.code==='M0R0').run;
  const control=record('U571a-native.json.gz').rows.find(x=>x.code==='M0R0').run;
  const transport=record('U587z-comparison.json');
  const unaltered=record('U594u-native.json.gz');
  review(unaltered);
  const p=record('U592p-effects.json');
  const paid=mode=>p.totals.find(x=>x.mode===mode).paid;
  const diff=paid('anonymousIndependent')-paid('anonymousExclusive');
  const challenge=record('U593j-paired.json.gz');
  verify(challenge);
  const paired=challenge.results.totals.filter(t=>t.key==='retained');
  const measured=k=>[...new Set(challenge.results.totals.filter(t=>t.key===k).map(t=>t.won))].join(' puis ');
  const {f,denial,conditions:c,acquisition:g,saved:reduction,total,changes,changed,unchanged}=milestones();
  const recent=v.modelAdvice?developmentStatus(development()):null;
  const out=[
    b,
    '<a id="avancement"></a>',
    '## Avancement du chantier par archétypes',
    '',
    '**Dernière évaluation vérifiée '+last.tag+'** · '+last.finished+'/138 jeux, '+last.won+'/931 niveaux, '+
      number(last.steps)+' commandes dont '+last.undo+' annulations et '+last.reset+' réinitialisations. '+
      (last.levels[1]||last.games[1]?'Édition écartée en raison des régressions. ':'')+
      'Nouvelles réussites éligibles sur cette édition, **'+last.eligible+'/10**. La référence autonome reste [U447z](evidence/U447z-verdict.json).',
    '',
    ...recent?['**Génération autonome des possibilités.** '+recent.intro,'',
      '| Lecteur isolé | Niveaux natifs | Gains / pertes | Gestes | Développements | Transformations |',
      '|---|---:|---:|---:|---:|---:|',...recent.rows,'',recent.controls,'',
      'Sur les '+number(v.modelAdvice.observations)+' occasions du dernier essai masqué, '+
      number(v.modelAdvice.absent)+' sans lecture du modèle, '+number(v.modelAdvice.limited)+
      ' limitées par les ressources, '+number(v.modelAdvice.offers)+' propositions et '+
      number(v.modelAdvice.displaced)+' remplacements de décision. Les gains du panel sont mesurés séparément.','']:[],
    '| Lot | Preuve acquise | Question encore ouverte |',
    '|---|---|---|',
    '| [1. Modèles et principes](#filiation-u576) | '+tests.cards+' modèles et '+tests.cards+' principes recensés, '+Object.keys(tests.angles).length+' questions. Sur les '+base.M.links+' couples historiques, les fonctions de '+base.M.observedElsewhere+' modèles et '+base.P.observedElsewhere+' principes sont aussi appelées ailleurs dans le groupe étudié. | Pour '+base.dedicatedAtSourceAndElsewhere+' des '+base.dedicated+' couples à fonctions distinctes et propres, les deux sont appelées sur le jeu source et ensemble dans un autre. Quelle décision dépend des deux ? |',
    '| [2. Sous-objectif et reprise](#comparaison-u575) | M0R0, diagnostic ouvert, finit '+opened.won+'/6 en '+opened.count+' gestes au lieu de '+control.count+'. Sur le panel, la reprise économise '+number(-transport.effects.gestures.resumption)+' gestes. | Sur '+g.sample+' admissions déjà réussies, le [raisonnement isolé](#reprise-u614) progresse de '+c.baseline+' à '+c.recovered+' niveaux sur '+c.levels+', dont '+c.completed+' jeux complets. Le transfert indépendant reste à établir. |',
    '| [3. Anticipation](#controle-u574) | '+saved.active.solved+'/'+saved.active.situations+' situations construites réservées réussies, '+saved.noRead.solved+' sans lecture, '+saved.immediate.solved+' en imposant une utilité immédiate. | '+saved.active.open+' situations restent ouvertes. Sur gestes imposés, '+c.predicted+' des '+c.missing+' effets manquants figurent [parmi les prévisions](#consequence-u613), parfois avec '+c.alternatives+' possibilités. Sur '+number(forecasts.events)+' [retours publics](#effets-u616), '+number(forecasts.hits)+' prévisions justes au-delà de la case visée sur '+number(forecasts.read)+' émises contre '+number(forecasts.last)+' en répétant le dernier effet. |',
    '| [4. Enquête et décision](#affectations-u592) | À noms masqués pour un seul raisonnement, les affectations compatibles économisent '+diff+' gestes sur deux admissions. | Sur chacune des deux [palettes modifiées](#comparaison-u593), partir à la recherche de la cause donne '+measured('retained')+' niveaux sur 12, contre '+measured('retainedWait')+' en attendant un exemple. Dans [l’enquête sur les conditions](#experience-u613), reprendre après une découverte donne '+c.renew+' niveaux contre '+c.change+' sans reprise et '+c.early+' en enquêtant trop tôt. |',
    '| [5. Révision des méthodes](#signes-u593) | Sur les deux jeux transformés, garder les mesures vérifiées après retour exact rétablit '+(paired[0].won-challenge.results.totals.find(t=>t.key==='joint').won)+' niveaux sur la première palette. | Sur les '+total+' [jeux déjà réussis](#developpement-u599), une révision locale modifie '+changes+' trajectoires et économise '+reduction+' gestes. [U607z](#evaluation-u607) économise '+denial.saved+' gestes en changeant '+denial.diverged+' parcours sur '+denial.paired+', avec '+denial.gains+' niveau gagné et '+denial.losses+' perdu. La variation de temps CPU observée sur une paire ne suffit pas à conclure sur la vitesse. |',
    '| [6. Extension et coopération](#retrait-u606) | Si le proposant dominant ne peut plus choisir, '+g.finished+' jeux sur '+g.total+' restent terminés, avec '+g.won+'/'+g.levels+' niveaux. | Sur '+g.sample+' de ces jeux, la [suppléance à la demande](#sollicitation-u612) donne '+c.with+' niveaux sur '+c.levels+' contre '+c.without+' sans elle. Avec tous les raisonnements, les '+number(c.unchanged)+' commandes des '+g.total+' jeux sont inchangées malgré '+c.learned+' réductions des hypothèses en observant les autres. Le [banc de lecture continue](#continu-u617) reproduit les '+number(c.gestures)+' gestes du lecteur isolé. |',
    '',
    '**Transfert dans un même jeu.** Sur '+contacts.code+', le [lecteur isolé](#analogie-u625) finit les '+contacts.levels+' niveaux en '+contacts.transfer[2].gestures+' gestes au lieu de '+contacts.transfer[0].gestures+'. Sous transformation il termine '+contacts.adapted.won+'/'+contacts.views+' variantes au lieu de '+contacts.prior.won+'. Les '+contacts.remaining+' autres parcours restent identiques.',
    '',
    '**Remplacer une proposition.** Dans le [diagnostic de substitution](#resultat-u624), le retrait du proposant dominant laisse '+contacts.repeated[0].won+'/'+contacts.levels+' niveaux sur '+contacts.code+'. Corriger le veto en rétablit '+contacts.repeated[1].won+'. Autoriser aussi la poursuite des effets vérifiés en conserve '+contacts.repeated[3].won+'. La [comparaison des destinations](#appui-u630) en rétablit '+contacts.goals[2].won+' en '+contacts.goals[2].gestures+' gestes, ou '+contacts.goals[3].gestures+' sans exiger de crédit antérieur. Le pilote complet conserve ses '+number(contacts.intact.steps)+' commandes sur les '+contacts.intact.games+' jeux ouverts.',
    '',
    '**Comparer deux projets.** Sur les [dix départs de développement](#suites-u632), '+contacts.comparison.certified.conflicts+' désaccords entre lecteurs. Les trois arbitrages donnent chacun '+contacts.comparison.certified.won+' niveaux sur 80. Suivre l’annonce d’achèvement plutôt que l’enquête à '+contacts.comparison.declared.offered+' reprises économise '+(contacts.comparison.certified.steps-contacts.comparison.declared.steps)+' gestes sans gain de niveau.',
    '',
    '**[Interprétation des destinations](#centre-u637).** '+surfaceEvidence(),
    '',
    ...v.surfaceAdvice?['**Destinations de surface sur '+last.tag+'.** '+surfaceUse(v.surfaceAdvice),'']:[],
    ...advice?['**Arbitrage du lecteur de contact sur '+last.tag+'.** '+advice,'']:[],
    ...use?['**Appels à la modélisation des rôles sur '+last.tag+'.** '+number(use.covered)+' occasions étaient déjà couvertes. Sur '+number(use.asked)+' demandes, '+number(use.absent)+' sans modèle applicable, '+number(use.silent)+' avec modèle mais sans proposition, '+number(use.declined)+' propositions écartées et '+number(use.used)+' gestes retenus. '+number(use.confirmed)+' de ces gestes ont reçu le retour non terminal attendu. '+number(use.taught)+' observations de gestes tiers ont réduit les hypothèses. Ces nombres portent sur des appels, plusieurs peuvent concerner un même obstacle.','']:[],
    '**Reconnaître un manque et agir.** Sur [U596z](#evaluation-u596), le lecteur est disponible pour '+number(f.trials)+' commandes ordinaires. Il n’ouvre pas d’enquête dans '+number(f.unasked)+' cas. Il interroge un effet dans '+number(f.asked)+' cas et formule '+number(f.models)+' prévisions. Avec '+f.correct+' effets corrects sur '+f.measured+', il dépasse la dernière réponse ('+f.last+') et la majorité ('+f.majority+'). '+f.deferred+' propositions sont différées, '+f.veto+' sont écartées et '+f.aligned+' coïncident avec le geste prévu. La permission d’intervenir coûte '+f.steps+' gestes sur l’ensemble.',
    '',
    '**Utilité pour la suite.** Sur les [20 jeux de vérification](#utilite-u601), après un démenti, le retrait du geste préserve la réussite de '+changed.omitWin+' suites sur '+changed.omit+' si l’observation change et de '+unchanged.omitWin+' sur '+unchanged.omit+' si elle reste identique. Une observation inchangée peut masquer une préparation. Ces jeux sont exclus du transfert indépendant.',
    '',
    '| Essai masqué | Jeux | Niveaux | Gains / pertes de jeux | Gains / pertes de niveaux | Gestes | CPU observé en s | Nouvelles réussites éligibles |',
    '|---|---:|---:|---:|---:|---:|---:|---:|'];
  for(const t of rows)out.push('| ['+t.tag+'](evidence/'+t.tag+'-verdict.json) | '+t.finished+' | '+t.won+' | '+t.games.join(' / ')+' | '+t.levels.join(' / ')+' | '+number(t.steps)+' | '+number(t.cpu)+' | '+t.eligible+' |');
  out.push('','Les écarts sont calculés face à U447z, sans cumuler plusieurs fois le même jeu. Les diagnostics ouverts et les transformations de jeux connus sont exclus de l’objectif de dix réussites indépendantes. Les temps CPU isolés restent sensibles à la charge. Les taux historiques qui suivent ont chacun leur propre périmètre.','',end);
  return out.join('\n');
}
export function insert(text,value){
  const a=text.indexOf(b),z=text.indexOf(end);
  if(a===-1&&z===-1){
    const location=text.indexOf('[Priorité U427');
    assert(location>0);
    return text.slice(0,location)+value+'\n\n'+text.slice(location);
  }
  assert(a>=0&&z>a&&a===text.lastIndexOf(b)&&z===text.lastIndexOf(end));
  return text.slice(0,a)+value+text.slice(z+end.length);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const path=root+'README.md',text=readFileSync(path,'utf8').replaceAll('\r\n','\n');
  const [mode,...tags]=process.argv.slice(2);
  const value=render(tags);
  if(mode==='--write')writeFileSync(path,insert(text,value));
  else if(mode==='--check')assert.equal(insert(text,value)===text,true);
  else throw Error('Use --check or --write followed by the approved verdict tags');
  console.log(value.split('\n')[4]);
}
