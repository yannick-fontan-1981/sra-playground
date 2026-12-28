// These counts describe the original U209n success cohort and its frozen
// U210c review. Never use level victories as evidence of incorporation.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {archive} from './teaching-sources.mjs';
import {loadBook,compare} from './teaching-cycle.mjs';
import {inspect} from './success-handovers.mjs';
import {review as cycles,scopeEvidence} from './success-cycles.mjs';

import {reviewOrders} from './success-orders.mjs';
import {inspectPrograms,forecasts} from './success-programs.mjs';
import {inspectComponents} from './success-components.mjs';
import {suffixes} from './success-suffixes.mjs';
import {observations} from './success-surveys.mjs';
import {repairs} from './success-repairs.mjs';
import {links as transmissionChecks} from './success-conduits.mjs';
import {dialChecks} from './success-dials.mjs';
import {groupEvidence} from './success-groups.mjs';
import {activeInputs} from './success-inputs.mjs';
import {jointEvidence,interventionEvidence} from './success-exchanges.mjs';
import {supplies} from './success-supplies.mjs';
import {substitutionEvidence} from './success-reassignments.mjs';
import {drawingEvidence} from './success-inscriptions.mjs';
import {memoryEvidence,recallPairs} from './success-recall.mjs';
import {contrasts as roleContrasts} from './transfer-recall.mjs';
import {enduranceEvidence} from './success-endurance.mjs';
import {paths as witnessCases,gaps as timeCases} from './transfer-endurance.mjs';
import {recoveryEvidence} from './success-restores.mjs';
import {alternateSupports} from './transfer-restores.mjs';
import {connectorEvidence} from './success-connectors.mjs';
import {auditReuse,auditPrice} from './transfer-connectors.mjs';
import {routeEvidence,channelEvidence} from './success-designations.mjs';
import {auditModes} from './transfer-designations.mjs';
import {configurationEvidence} from './success-configurations.mjs';
import {auditConfigurations} from './transfer-configurations.mjs';
import {detourEvidence} from './success-detours.mjs';
import {auditDetours} from './transfer-detours.mjs';
import {reentryEvidence} from './success-reentries.mjs';
import {auditReentries} from './transfer-reentries.mjs';
import {resumptionEvidence} from './success-resumption.mjs';
import {scopeResumption} from './transfer-resumption.mjs';
import {acquisitionEvidence} from './success-acquisitions.mjs';
import {auditSharing} from './transfer-acquisitions.mjs';
import {scheduleEvidence} from './success-schedules.mjs';
import {auditSchedules} from './transfer-schedules.mjs';
import {channelEvidence as allChannelEvidence} from './success-channels.mjs';
import {scopeTrials} from './transfer-channels.mjs';
import {detailEvidence} from './success-details.mjs';
import {detailTrials} from './transfer-details.mjs';
import {replyEvidence} from './success-replies.mjs';
import {branchTrials} from './transfer-replies.mjs';
import {timingEvidence} from './success-timing.mjs';
import {timingTrials} from './transfer-timing.mjs';
import {focusEvidence} from './success-selection.mjs';
import {testSelections} from './transfer-selection.mjs';
import {allocationsEvidence} from './success-relays.mjs';
import {relayTrials} from './transfer-relays.mjs';
import {siteEvidence} from './success-sites.mjs';
import {siteTrials} from './transfer-sites.mjs';
import {faceEvidence} from './success-faces.mjs';
import {alternateSpaces,screenTrials} from './transfer-faces.mjs';
import {supportEvidence} from './success-supports.mjs';
import {supportTrials} from './transfer-supports.mjs';
import {optionEvidence} from './success-series.mjs';
import {siteSeries,equivalentRules} from './transfer-series.mjs';
import {trendsEvidence} from './success-trends.mjs';
import {holdingTrials,flowTrials} from './transfer-trends.mjs';
import {crossingEvidence} from './success-crossings.mjs';
import {crossingTrials} from './transfer-crossings.mjs';
import {registerEvidence} from './success-registers.mjs';
import {timingTrials as registerTiming} from './transfer-registers.mjs';
import {layerEvidence as registerLayers} from './success-layers.mjs';
import {layerTrials as otherLayers} from './transfer-layers.mjs';
import {landingEvidence as supportLandings} from './success-landings.mjs';
import {supportTrials as backwardTrials} from './transfer-landings.mjs';
import {timingEvidence as terminalChecks} from './success-termini.mjs';
import {deadlineTrials as otherTermini} from './transfer-termini.mjs';
const rate=(a,b)=>b?Number((100*a/b).toFixed(2)):null;
const base='docs/unified/distillation/';
const proof=n=>read(evidence+n+'.json');
const guidedOrCourse=(entry,record)=>{
  const code=entry.code,g=record.session;
  if(g){
    assert.equal(g.decisions,record.actions);assert.equal(g.credits.length,record.levels);
    assert.equal(g.credits.at(-1),g.decisions);
    return {format:'guided',decisions:g.decisions,levels:g.credits.length,oracle:g.consultations,
      distinctions:g.rules.length,proof:g.proof};
  }
  const path=archive+'decisions/'+code+'.json.gz';
  if(!existsSync(path))return {decisions:0,levels:0,oracle:0,distinctions:0};
  const {head,summary,events}=read(path),book=loadBook(code);
  assert.equal(head.code,code);assert.equal(head.script,digest(book));
  assert.equal(head.origin,record.path);assert.equal(book.path,record.path);
  assert.equal(summary.decisions,record.actions);assert.equal(events.length,record.actions);
  assert.equal(summary.levels,record.levels);
  let prior=digest(head),index=0,count=0;
  for(const [j,line] of book.levels.entries()){
    const tokens=line.program.split(/\s+/);
    for(const [k,key]of tokens.entries()){
      const row=events[index++];
      for(const field of ['proposal','reading','revision','acceptance','observation','assessment']){
        const {proof,...body}=row[field];
        assert.equal(proof,digest([prior,body]),code+' '+index+' '+field);
        prior=proof;
      }
      const {proposal:p,revision:v,acceptance:a,reading:b,observation:o,assessment:r}=row;
      // Early landing records call the physical projection "step". The
      // signed acceptance always carries the ordinal independently.
      assert.deepEqual([p.level,p.index],[j+1,index]);
      if(Number.isInteger(p.step))assert.equal(p.step,k+1);
      assert.deepEqual([a.token,a.at,a.action],[key,[j+1,k+1],p.action]);
      assert.equal(v.rule,digest(book.rules[p.role]));assert.equal(a.delegation,'Codex');
      const tests=v.proposals??p.proposals;
      assert.equal(v.forecast,digest(tests));
      const scores=compare(tests,o.returns);
      for(const [status,id]of [['supported','retained'],['refuted','revise'],['open','pending']])
        assert.deepEqual(scores.filter(t=>t.status===status).map(t=>t.id),r[id]);
      assert.equal(a.scope.includes('reading'),b.available);
      count+=Number(b.available);
      assert.equal(o.credit,k===tokens.length-1);
    }
  }
  assert.equal(events.length,index);assert.equal(events.at(-1).observation.state,'WIN');
  assert.equal(prior,summary.proof);assert.equal(count,summary.consultations);
  return {format:'symbolic',decisions:events.length,levels:book.levels.length,oracle:count,
    distinctions:summary.rules,proof:prior};
};

// Each promotion below names the content that was missing, a corresponding
// executable operation and a witness on the authorized runs. No bonus for
// usage frequency, code coverage, tests in isolation or a new edition name.
export function revisions(){
  const updates=[];
  function record(code,index,part,files,reason,observed){
    for(const file of files)assert(existsSync('src/gsa/factors/'+file+'.mjs'));
    const ref=code+'/'+index+'/'+part;
    assert(!updates.some(t=>t.ref===ref));updates.push({code,index,part,ref,files,reason,observed});
  }
  const trials=proof('U211b-passages').rows.filter(t=>t.code==='CAVA');
  assert.equal(trials.length,3);
  assert(trials.every(t=>t.counts['required in model']>0&&t.counts.avoidable>0));
  const branches=trials.flatMap(t=>t.physical);
  assert(branches.some(t=>t.roles.includes('redirect')&&t.credit&&!t.within));
  record('CAVA',4,'principle',['exclusions','transport','spatial'],
    'Le plan qui exclut la transformation est calculé et distingué du plan réalisable dans le budget. La nécessité reste relative au modèle et à la borne de recherche.',
    {source:'U211b-passages',tests:branches.length,within:branches.filter(t=>t.within).length});
  const checks=proof('U211e-paired').results.filter(t=>t.code==='PORT');
  assert.equal(checks.length,3);
  assert(checks.every(t=>t.active.pairings.revised>0));
  record('PORT',3,'model',['versions','pair-history'],
    'Une modification conserve son prédécesseur, son contexte observable et la référence du geste. La reprise effective d’une ancienne version reste distincte.',
    {source:'U211e-paired',changes:checks.map(t=>t.active.pairings.revised)});
  for(const [c,index]of [['LS19',6],['LS20',8]]){
    const path='U211c/views/U211f-'+c;
    const {trials,decisions,row}=read(evidence+path+'.json.gz');
    const a=decisions.flatMap(t=>t.modeling?.question?.calculation?.facets?.requirement??[])
      .filter(t=>!t.visible);
    assert(a.length&&a.every(t=>t.evidence?.first&&t.evidence.last&&t.evidence.value===t.value));
    assert.equal(trials.length,a.length);
    assert(trials.every(t=>t.prior&&t.exact&&t.seen&&t.found.includes(t.want)&&
      t.restored===(t.i?row.steps[t.i-1].after:row.opening)));
    record(c,index,'model',['versions','references-history','visible-windows','return-paths'],
      'Les attentes hors champ du pilote portent la dernière observation et la provenance. Un retour exécuté vérifie position et contenu. L’usage systématique du détour dans l’arbitrage reste à éprouver.',
      {source:path,masked:a.length,checked:trials.length});
  }
  const data=read(evidence+'U211i-paired.json.gz');
  const trials2=inspect(data,read(evidence+'U211i-transfers.json.gz'));
  assert(trials2.filter(t=>t.shortened>0).length>=2);
  const source=trials2.find(t=>t.code==='SS07');
  assert(source.shortened&&source.needed&&source.complete===source.tests);
  record('SS07',1,'principle',['handovers','relational-motion','image-tests'],
    'Le calcul teste dépôt, dégagement et position de réception. Il vérifie la postcondition avant substitution et produit des économies dans plusieurs univers. Deux variantes sont réfutées sur les autres parcours.',
    {source:'U211i-transfers',trials:trials2});
  const gaps=proof('U211p-paired');
  assert.equal(gaps.tests,gaps.finishes);
  const cases=gaps.results.filter(t=>t.code==='GRAV');
  assert.equal(cases.length,3);
  assert(cases.every(t=>!t.same&&!t.prior.gaps&&t.steps[0]===t.steps[1]&&
    t.active.gaps.every(s=>s.verified&&s.proven)&&
    t.active.gaps.some(s=>s.kind==='enabled'&&s.changed&&s.possible<s.before)));
  assert(gaps.results.filter(t=>t.code==='AS66').every(t=>t.active.gaps.some(v=>v.proven&&!v.changed)));
  record('GRAV',4,'principle',['interruption','field-study','search'],
    'Le pilote borne la plus longue suspension continue du mode et des placements. Il change effectivement de trajectoire à coût égal. La minimalité est relative au modèle et au budget du suffixe.',
    {source:'U211p-paired',cases:cases.map(t=>({view:t.view,proof:t.active.gaps}))});
  const paired=read(evidence+'U211q-paired.json.gz');
  const scopes=scopeEvidence(paired);
  const probes=scopes.filter(t=>t.code==='DNOI');
  assert.equal(probes.length,3);
  assert(probes.every(t=>t.trials>0&&t.choice>0&&t.multiple>0&&t.matched>0&&!t.refuted));
  record('DNOI',1,'principle',['scope-study','conditional-effects','insets'],
    'Le pilote sélectionne une intervention distinctive, suspend la séquence longue et exige des preuves sur plusieurs sites avant de l’étendre. Les branches d’apprentissage restent locales au parcours.',
    {source:'U211q-paired',probes});
  const loops=cycles(paired,read(evidence+'U211q-cycles.json.gz'));
  assert(loops.length>1&&loops.some(t=>t.code==='SYME'));
  assert(loops.every(t=>t.tests>0&&!t.one&&t.two===t.tests&&t.same===t.tests&&t.restored===t.tests));
  record('SYME',3,'principle',['scope-study','insets'],
    'La comparaison interne simule le suffixe après zéro, une et deux répétitions selon deux hypothèses. Les expériences natives séparées départagent les effets sur la validation et sur le retour visible.',
    {source:'U211q-cycles',loops});
  const commands=read(evidence+'U211r-paired.json.gz');
  const orders=reviewOrders(commands,read(evidence+'U211r-orders.json.gz'));
  const changes=inspectPrograms(commands,read(evidence+'U211r-programs.json.gz'));
  const priorPlans=forecasts(read(evidence+'U211s-paired.json.gz'),changes);
  assert(orders.every(t=>t.errors===0&&t.commute===t.effective));
  const cancel=orders.find(t=>t.code==='CATR');
  assert(cancel.observed>0&&cancel.observed===cancel.cancelled&&cancel.unchanged===cancel.effective);
  record('CATR',2,'principle',['superposition','controlled-pairs'],
    'Le pilote propose un autre réglage qui isole une contribution. Les essais séparés et conjoints dans les deux ordres confirment les compensations projetées.',
    {source:'U211r-orders',cancel});
  const receiver=orders.find(t=>t.code==='PIPE');
  const {channels}=receiver;
  assert(channels.matched===channels.tested&&channels.different&&channels.inPlace&&channels.second);
  assert(receiver.equalDespiteFocus===receiver.effective);
  record('PIPE',1,'principle',['propagation','controlled-pairs'],
    'Le test de substitution distingue la commande positionnelle de la commande sur sélection. La fermeture et la sélection sont comparées séparément. Le critère a des confirmations et des contre-exemples en rejeu.',
    {source:'U211r-orders',channels,distinctFocus:receiver.equalDespiteFocus});
  const ports=commands.find(t=>t.row.code==='PIPE'&&t.row.view==='native'&&!t.row.policy.includes('without'));
  const budgets=ports.decisions.map(t=>t.modeling.question.course.contrast);
  for(const {budget:b,proof:q}of budgets){
    assert(b.connectionForcesTree&&b.surplus===0);
    for(const t of [q.base,q.left,q.right,q.joint,q.reverse])if(t)
      assert.equal(t[1]+2*t[3],b.surplus+2*(t[2]-1));
  }
  const verification=priorPlans.find(t=>t.code==='PIPE');
  assert(verification.checked&&!verification.errors);
  record('PIPE',2,'principle',['junctions','propagation','plan-tests'],
    'Le bilan des demi-arêtes borne les conditions distinguables. Pour ce stock la connexité impose les autres critères. Les retraits et inversions testent cette prédiction conjointe sans inventer trois validations indépendantes.',
    {source:'U211r-programs',budgets:budgets.length,verification});
  const components=inspectComponents(read(evidence+'U211t-paired.json.gz'),read(evidence+'U211t-programs.json.gz'));
  const {signals,panels,phrases}=components;
  assert.equal(panels.length,3);
  assert(panels.every(t=>t.readings>0&&t.two>0&&t.exceptions===2*t.two&&t.rivals>0));
  record('CATL',3,'principle',['requirements','cases','examples'],
    'Le pilote recherche des couples d’exemples qui inversent exactement une condition à la fois dans la règle proposée. Les réponses à deux cas de double échec départagent l’équivalence et la conjonction dans les trois vues.',
    {source:'U211t-paired',panels});
  assert(signals.orders&&signals.robust&&signals.modeled>0&&signals.missing>0);
  assert.equal(signals.physical,signals.unknown+signals.supported);
  assert.equal(signals.withdrawals,signals.locallyNecessary);
  assert(phrases.tested.some(t=>t.reverse===false)&&phrases.supported>0&&phrases.errors===0);
  record('LOGI',2,'principle',['sequence-conditions','plan-tests','network','symbols-in-use'],
    'La préparation fait l’objet de retraits et de permutations. La rétrospection distingue état final et chemin exécutable. Elle suspend une conclusion sur les préfixes indéterminés. Le rejeu complet des combinaisons et un second univers sensible à l’ordre servent de témoins.',
    {source:'U211t-programs',signals,phrases});
  {
    const {stock:materials,queues:orders,sources:interventions}=suffixes();
    assert(materials.selections&&materials.substituted>0&&materials.withdrawals);
    assert.equal(materials.substituted,materials.confirmed);
    record('CRAF',2,'principle',['reservations','material-study','material-flow'],
      'Supprimer une sélection laisse le dépôt inactif. Une réservation remplacée rejoint au contraire le même bilan et la même suite. Le retrait de chaque fabrication complète révèle le premier besoin non financé de la suite fixée.',
      {source:'U211u-materials',materials,interventions});
    assert(orders.rejoined&&orders.winningSwaps&&orders.caution&&orders.identical);
    assert(orders.losses>0&&orders.valid>0&&orders.removed>0);
    record('RECR',2,'principle',['residuals','ordered-resources','ordered-exchange'],
      'L’analyse complète des suites de décisions sépare équivalence de crédit et équivalence des effets finaux. Les substitutions et permutations rejouées discriminent divergences temporaires, convergence précoce et échecs.',
      {source:'U211u-orders',orders,interventions});
    assert(orders.after.every((v,j)=>v>=orders.before[j])&&orders.after.some((v,j)=>v>orders.before[j]));
    record('RECR',3,'model',['residuals','ordered-resources','ordered-exchange'],
      'Le quota reste distinct de la contribution du rôle à la réduction. Le choix à coût égal optimise la réserve finale. Les mesures sur les deux jeux de films et les suppressions confirment la différence.',
      {source:'U211u-paired',orders,interventions});
  }
  {
    const {summary,arms,measurement}=observations();
    const recovered=repairs();
    assert(summary.withdrawn&&summary.withdrawn===summary.success&&summary.reversed>0);
    assert(arms.every(t=>t.both.moves<t.inquiryproof.moves));
    record('GRIL',1,'principle',['glyph-sight','partial-figures','decision-tree','observation-cost'],
      'Une preuve de forme et une réponse enregistrée sont distinctes. Les suppressions unitaires de toutes les sondes avec réponses fixées gardent le crédit. Le retrait des sélections et des entrées fait échouer la saisie.',
      {source:'U211v-surveys',summary,measurement});
    assert(summary.rejected===recovered.early+recovered.late&&summary.repaired===recovered.early);
    assert(recovered.late>0&&recovered.early>0);
    record('GRIL',2,'principle',['partial-figures','observation-cost'],
      'Le pilote prévoit les substitutions par destinataire, leur correction et les exclusions de combinaisons. Une substitution erronée se corrige immédiatement avant la dernière réponse. Quand le refus rétablit l’origine, il faut réinscrire les réponses dont les preuves restent valides.',
      {source:'U211w-repairs',recovered});
    assert(summary.restored>summary.useful&&summary.useful>0&&summary.repeated===0&&summary.full===0);
    assert(recovered.reset>0&&recovered.saved>0);
    for(const dimension of ['model','principle'])record('GRIL',3,dimension,['partial-figures','observation-cost','diagnosis','inferences'],
      'Le bilan de chaque observation distingue les exclusions immédiates, les exclusions encore indispensables, les cycles et les engagements effacés. L’essai de retour isole le coût du déplacement et celui des observations répétées. La connaissance est conservée après remise à zéro exacte si le support et le catalogue concordent. Le gain de réutilisation est mesuré sur les seules réponses visuelles.',
      {source:'U211v-surveys',summary,recovered,measurement});
  }
  {
    const {prices,receivers,selective,tests,omissions,proof}=transmissionChecks();
    assert(tests.length>1&&selective>0&&receivers>selective&&tests.every(t=>t.lost.length));
    record('HOLE',3,'principle',['topology','interventions','temporary-links'],
      'La portée et les bénéficiaires sont projetés séparément. Chaque relais discriminant a été modifié seul avant la même action. La mesure relie la perte de chaque groupe prévu à la modification de son intermédiaire.',
      {source:'U211x-effects',tests,receivers,selective,proof});
    assert(prices.some(([direct,prior,candidate])=>candidate<prior&&prior<direct));
    assert(omissions.length>1&&omissions.every(t=>t.repairs.length&&t.missing.length));
    for(const dimension of ['model','principle'])record('HOLE',5,dimension,['topology','interventions','temporary-links'],
      'Le moteur représente plusieurs préparations temporaires avec leur retour obligatoire. Leur coût complet est comparé à la voie directe. Les suppressions unitaires et les suites intégrales ont été rejouées. Une hypothèse encore indécise ne supplante pas la décision éprouvée.',
      {source:'U211x-effects',prices,omissions,proof});
  }
  {
    const {source,results,proof:witness}=dialChecks();
    const transfer=read(evidence+'U211z-paired.json.gz').filter(t=>!t.row.policy.includes('without'));
    const claims=transfer.flatMap(t=>t.decisions.flatMap(d=>d.modeling?.question?.hypotheses??[]))
      .filter(t=>t.relation==='completeValue').map(t=>t.basis);
    const repeats=claims.filter(t=>t.periods?.some(p=>p.period>1&&p.shorter?.removed>0)).length;
    assert(repeats&&claims.some(t=>t.tour)&&claims.some(t=>t.price));
    assert(results.length>1&&results.every(t=>t.accepted===3&&t.rejected===3&&t.affordable>=2));
    assert(results.some(t=>t.short.removed>0)&&results.some(t=>t.phase?.some(v=>v>0)));
    record('TR87',2,'principle',['operators','cyclic-controls','reconstruction','synthesis'],
      'Le moteur sépare les transitions exercées des inverses conjecturés et chiffre les visites. Les omissions de tours complets et le retrait supplémentaire d’une mutation ont été mesurés sur chaque niveau avec le même suffixe.',
      {source,witness,repeats,controls:results.map(t=>[t.period,t.accepted,t.affordable,t.rejected])});
  }
  {
  const witness=groupEvidence();
  record('HANO',3,'model',['subdivision','commitments','allocation'],
    'Les changements observés identifient un groupe, ses membres, ses rôles temporaires et la diminution de taille. Après crédit le schéma se détache des adresses et des identités initiales.',
    {source:witness.induced,calls:witness.calls});
  record('HANO',3,'principle',['subdivision','commitments','allocation','search'],
    'Le programme appris est instancié sur des ressources différentes. Chaque étape est revalidée avec le budget et les contraintes courantes. Les obligations indépendantes ou à choix multiples relèvent de la recherche conjointe.',
    {source:witness.arbitration,priced:witness.priced,external:witness.external,stats:witness.stats});
  }
  {
  const {chain,measurements}=activeInputs('U212f');
  const words=read(evidence+'U212f-words.json');
  assert(Object.values(words.groups).every(g=>g.exact.at(-1)===g.n));
  assert(words.groups.batch.exclusive>0);
  record('GLOB',3,'model',['marked-graphs','index-actions','induced-effects','prescribed'],
    'Les états aux frontières du mot sont séparés des segments internes, des effets de voisinage, des impulsions inhibées et des positions stationnaires. La trace réfutée réduit les attributions de rôles possibles.',
    {source:chain,samples:measurements.map(t=>t.jobs.filter(j=>!j.confirmed).map(j=>[j.prior,j.remaining]))});
  record('GLOB',3,'principle',['inverse-images','induced-effects','prescribed','courses'],
    'Les préimages des transitions stabilisées donnent les départs admissibles. Le crédit est testé au terme et la position de départ est révisée après un écart. Une comparaison exhaustive mesure les effets des deux retraits.',
    {source:chain,experiments:words.proof,batch:words.groups.batch});
  }
  {
  const trigger=activeInputs('U212h');
  const channel=trigger.measurements.map(t=>t.jobs.filter(v=>v.gate==='shared').length);
  assert(channel.every(n=>n>0));
  record('GLOB',1,'principle',['prescribed','courses','equivalent-inputs','evidence'],
    'Le choix actif d’un autre contrôle suit une première activation attestée. Les contrôles acquièrent séparément leur crédibilité dans le contexte préparé. Les essais appariés externes portent sur des origines distinctes et sur le lancement sans préparation.',
    {source:trigger.chain,channel,controls:trigger.controls,proof:trigger.proof});
  const a=jointEvidence('U212h'),b=jointEvidence('U212i'),c=jointEvidence('U212j');
  const tr=interventionEvidence();
  const {statistics:s}=tr;
  const applied=t=>t.scores.filter(x=>!x.cut);
  const claim={witness:tr.witness,tests:s};
  assert(applied(a).length===3&&applied(a).every(v=>v.won===8&&v.compared>0));
  assert(s.ignore.won<s.ignore.count&&['compensate','undo','reset'].every(t=>s[t].won===s[t].count));
  record('LP85',1,'principle',['allocation','collective-goals','agent'],
    'Le modèle acquis suit l’expérience même si le geste est annulé. À connaissances constantes le moteur chiffre la suite depuis le résultat, le prédécesseur et l’ouverture, compte le coût du retour et vérifie sa provenance. Une recherche inachevée ne tranche pas.',
    {source:a.proof,prices:applied(a).map(t=>[t.price,t.compared]),...claim});
  assert(applied(b).every(v=>v.required&&v.storage&&v.independent&&v.dependent&&v.decisive));
  assert(s.withoutStorage.count>0&&!s.withoutStorage.won);
  record('LP85',3,'model',['collective-goals','allocation'],
    'Le modèle distingue le support d’une opération et les occupants mentalement suivis. Les intervalles d’immobilité sont reliés aux actions d’entrée et sortie avec comparaison par retrait.',
    {source:b.proof,observations:applied(b).map(t=>t.storage),trials:s.withoutStorage});
  record('LP85',3,'principle',['inverse-images','collective-goals','allocation','search'],
    'L’orbite des déplacements synchrones exclut certaines destinations conjointes. Le coût inverse pour deux membres tient compte des asymétries nécessaires et oriente effectivement les développements.',
    {source:b.proof,gaps:applied(b).map(t=>[t.required,t.decisive]),...claim});
  assert(s.swap.won>0&&s.swap.won<s.swap.count);
  assert(applied(c).every(t=>t.reused>0));
  record('LP85',4,'model',['inverse-images','collective-goals','allocation'],
    'Les antécédents de chaque rôle, jusque dans la dernière action commune, tiennent compte des objets interchangeables. Une image cumulée ne peut confondre deux destinations.',
    {source:c.proof,calls:applied(c).map(t=>t.procedures)});
  record('LP85',4,'principle',['collective-goals','inverse-images','allocation'],
    'Le calcul inverse estime les exigences simultanées et compare la commutation de deux préparations localement ou sur la transformation entière. Le moteur réutilise le calcul sous les mêmes lois et objectifs.',
    {source:c.proof,exchanges:applied(c).map(t=>[t.independent,t.dependent,t.reused]),...claim});
  }
  {
  const p=supplies();
  assert.deepEqual(p.uses,[0,123,0,123,0,123]);
  assert.equal(p.recoveries.length,3);
  assert(p.recoveries.every(([,n,win])=>win&&n<=p.costs.exchange));
  assert(p.costs.direct<p.costs.exchange&&p.removed.length&&p.stale.length);
  record('SB26',3,'principle',['residual-stock','commitments'],
    'La révision reconstruit une affectation selon les adresses constatées, repère les lectures périmées et propose une construction depuis le stock initial. Les réparations sont exécutées au milieu de trois perturbations, avec contrôle du raccourci par suppression brute, adresse périmée et annulation.',p);
  }
  {
  const p=substitutionEvidence();
  assert.equal(p.runs,20);assert.equal(p.tests.length,5);
  assert(p.tests.some(t=>t.equivalent&&t.credit)&&p.tests.some(t=>!t.credit));
  assert(p.measures.every((v,i)=>v.won===6&&(!(i%2)||v.cheaper&&v.continued&&v.gestures<p.measures[i-1].gestures)));
  record('RSWP',5,'principle',['reassignments','setting-study','setting-pairs'],
    'À chaque tour prévu, le moteur compare les exécutants sur le lot seul puis avec renommage de toute la suite. Le stock et la population par lieu doivent rester équivalents à chaque date. Les prix initiaux viennent des réglages visibles. Les clics inchangés peuvent commander des services locaux différents.',p);
  }
  {
  const p=drawingEvidence();
  const active=p.summaries.filter(v=>!v.off);
  const trials=active.filter(v=>v.kind==='U212n');
  assert.equal(p.full,216);assert.equal(p.missing,60);
  assert(active.length===6&&active.every(v=>v.contrast===15&&v.won===6));
  record('SC25',1,'principle',['input-orders','plan-tests','reassignments','writing'],
    'Le pilote déplace les occurrences au sein d’une recette déjà reçue et suit la révision. Le contrôle physique indépendant permute toutes les occurrences de chacune des 18 saisies et retire séparément chaque position. La portée est locale.',{...p,summaries:active.slice(0,3)});
  assert(trials.every(t=>t.generated&&t.gains.some(([count])=>count===1)&&t.forecasts));
  assert(p.pairs.filter(([,a,b,x,y])=>a<b&&!x&&y).length===3);
  const witness={source:p.source,proof:p.proof,trials,comparisons:p.pairs};
  record('SC25',3,'model',['budget-observer','allowance','supplies','diagram-effects'],
    'Une source révélée près du lieu d’une intervention reste distincte de l’ouverture. Une variation de la jauge consécutive à son inclusion dans la nouvelle empreinte qualifie son usage. Les gains sans contact identifiable restent sans auteur.',witness);
  record('SC25',3,'principle',['budget-observer','diagram-plan','route-finance','search'],
    'La projection porte sur chaque préfixe, avec capacité, frais avant contact et épuisement des sources. Les routes qui atteignent la même pose avec des avoirs différents sont comparables. Les hausses plafonnées ne donnent qu’un minimum, les budgets projetés restent des estimations.',witness);
  }
  {
  const m=memoryEvidence(),pairs=recallPairs(),lab=roleContrasts();
  assert(pairs.length===6&&pairs.every((p,i)=>p.won===6&&!p.contrasts&&(i%2?p.matched>0:!p.uses)));
  assert(lab.agreed===lab.trials&&!lab.without&&lab.ambiguous===lab.trials&&lab.contradictory===lab.trials);
  const q={source:m.source,proof:m.proof,pairs,lab};
  record('MEMO',1,'model',['symbols-in-use','reentry','counterparts'],
    'La collection immédiate, les objets épargnés et le dernier choix sont trois hypothèses concurrentes, avec une exception de démarrage sur singleton. L’accord sur les 54 rappels ne les identifie pas toutes.',q);
  record('MEMO',1,'principle',['symbols-in-use','reentry','counterparts'],
    'Le calcul n’apprend une exclusion qu’en présence d’un contraste. Le transfert après une démonstration discriminante des deux règles opposées est testé sur de nouveaux objets synthétiques, ainsi que la suspension sur collision.',q);
  assert(m.turns.length===18&&m.turns.every(t=>t.newDelta===1)&&m.turns.some(t=>t.delta<0));
  record('MEMO',3,'model',['symbols-in-use','versions','reentry','quantity'],
    'Les versions distinguent les éléments visibles, la question antérieure, les ressources et le successeur. Dix-huit reculs restaurent les deux premiers mais pas le futur. La comparaison des ressources reste inconnue si la mesure est trop récente.',m);
  record('MEMO',3,'principle',['symbols-in-use','versions','reentry'],
    'La décision est prise de nouveau, avec chiffrage de la perte à regagner et contrôle de la reproductibilité de l’effet. Dix-huit reprises avancent par relecture contre une avec le clic périmé. Undo et reset sont contrôlés à part.',m);
  }
  {
  const p=enduranceEvidence(),paths=witnessCases(),gaps=timeCases();
  assert(p.pairs.length===6&&p.pairs.every((q,i)=>q.won===6&&(i%2?
    q.returns>0&&q.compared===q.compatible&&q.compared>0:!q.uses)));
  assert(paths.shorter>0&&paths.conflicts===paths.blocked&&p.lengths.length===6);
  record('FITE',2,'principle',['survival','witness-paths'],
    'Un itinéraire peut être recomposé par identité des états observés si ses transitions ne se contredisent pas. Les six ouvertures, 42 suites animées et clôtures sont revérifiées physiquement. Le contrôleur évalue les économies possibles sans employer les gestes du témoin.',{...p,paths});
  assert(p.spans>0&&p.still>0&&p.stationaryWins>0&&gaps.early>0&&gaps.naive>0&&gaps.unresolved>0);
  record('FITE',3,'principle',['survival','metered','decision-intervals'],
    'Projeter les gains et charges conjoints jusqu’au retour de la main. Mesurer le minimum et distinguer terminaison immédiate, nouvelle décision et observation tronquée. Les 32 projections compatibles par vue ne donnent pas de victoire supplémentaire.',{...p,gaps});
  }
  {
  const p=recoveryEvidence(),lab=alternateSupports();
  assert(p.physical===218&&p.undo===103&&p.reset===5&&!p.omitted);
  assert(p.pairs.filter(t=>t.accepted).length===2&&p.pairs.every(t=>t.won===6));
  assert(lab.length===4&&lab.every(t=>t.valid>0&&t.obstructed>t.rerouted&&t.rerouted>0));
  record('SKBN',2,'principle',['arrangements','companion','future-use','search'],
    'Réexaminer les rôles successifs des emplacements, le budget et chaque condition de la suite au retour. Les 103 annulations puis reprises et les cinq réinitialisations reproduisent la suite. Les 109 omissions échouent à suite fixe. Deux des trois retours autonomes permettent une réutilisation anticipée. Quatre relations de déplacement sont éprouvées sur des configurations distinctes.',{...p,lab});
  }
  {
  const p=connectorEvidence(),reuse=auditReuse(),prices=auditPrice();
  assert(p.pairs.length===6&&p.pairs.every((t,i)=>t.won===6&&(i%2?t.uses===85&&t.reuse.length===4:!t.uses)));
  assert(reuse.permuted&&reuse.rejected&&prices.unreachable&&prices.extra);
  record('COMB',2,'principle',['courses','continuations','traversals','visits'],
    'Une traversée dont chaque étape est acceptée est décomposée en blocs complets. Le moteur réaffecte les facteurs par cardinalité puis vérifie la chaîne depuis la nouvelle entrée. Sur quatre niveaux les blocs appris participent à la construction, dont un remappage sur les axes 1, 2 et 4.',{...p,reuse});
  assert(p.tests===94&&p.extra===77&&p.prices.length>1);
  record('COMB',3,'model',['courses','visit-costs','search','itinerary-feedback'],
    'Une couverture acquise persiste après changement de commande. Un témoin sans doublon certifie la borne. Après déviation, une recherche sur position et obligations restantes calcule les raccordements. Les 94 reprises sont vérifiées jusqu’au crédit et contre un budget réduit d’une unité, dont 53 nécessitent des revisites.',{...p,prices});
  }
  {
  const {channels,...q}=routeEvidence(),m=channelEvidence(),lab=auditModes();
  assert(m.distinct===18&&m.old===150&&m.controlled.every(t=>t.credits===6)&&lab.different);
  assert(channels.length===6&&channels.every((t,i)=>t.won===6&&t.options===(i%2?m.pairs:0)));
  record('ZIPP',1,'principle',['courses','path-options','continuations','visits'],
    'Comparer une entrée physique et une adresse dans la suite ordonnée. Les 314 comparaisons appariées incluent 18 divergences. Le planificateur recompile le parcours pour des directions seules et confirme aussi des gestes équivalents exécutés par un autre participant.',{...m,channels,lab});
  assert(q.pairs.length===6&&q.pairs.every((p,i)=>p.won===6&&p.backward===34&&p.options===(i%2?105:0)));
  assert(q.negative===29&&q.comparable===100&&q.contrasts===30&&lab.unreachable&&lab.multiple);
  record('AMZE',2,'principle',['path-options','courses','continuations','itinerary-feedback'],
    'Contraster les offres dont le nombre de sorties est identique et le prix de retour au but différent. Le test de chaque successeur est suivi de la meilleure continuation. Cent réserves identifiées et cinq incertaines sont séparées.',q);
  record('AMZE',4,'principle',['inverse-images','continuations','path-options','visits'],
    'La remontée depuis le but existait dans le constructeur de trajets. Son usage a été vérifié, son opérateur de coût partagé avec les autres préimages et les 105 coûts de continuation confrontés aux interventions. Les 16 384 distances synthétiques sont vérifiées indépendamment.',{...q,lab});
  }
  {
  const p=configurationEvidence(),a=auditConfigurations();
    assert.deepEqual(p.uses.map(t=>t.changed),[0,2,0,2,0,2]);
    assert.equal(p.controls.length,2);
    assert(p.controls.every(t=>t.checks===4&&t.shifts===1));
    assert(a.refutations&&a.ambiguities&&a.consensus);
    record('PORT',3,'principle',['versions','pair-history','spatial'],
      'Les configurations complètes restent réactivables après une autre association. Les transitions dépendent des indices visibles et de l’intervention. Une vue partielle autorise seulement une conséquence commune aux versions compatibles, avec précédent indépendant.',{...p,transfer:a});
  }
  {
  const [v,w]=detourEvidence(),trials=auditDetours(),r=reentryEvidence(),a=auditReentries();
    assert.equal(v.code,'LS19');
    assert(v.controls.confirmation===v.controls.tests&&v.controls.extended>0);
    assert(v.counts.filter(t=>t.n>0).every(t=>t.complete&&t.n===t.sources&&t.influenced));
    assert(w.controls.confirmation<w.controls.tests);
    assert(trials.lostAfterService>0&&trials.neededSupply>0);
    record('LS19',6,'principle',['accord','references-history','visible-windows'],
      'Les hypothèses partagent une seule projection du retour après intervention. Le coût supplémentaire influence leur arbitrage avant sélection. Le support et la propriété redeviennent lisibles au point prévu sur toutes les dérivations natives de cette série.',{...v,trials});
    assert.equal(r.directions,4);assert.equal(r.tests,8);assert.equal(r.confirmed,r.tests);
    assert(r.uses.filter(t=>t.initial).length===3&&a.ambiguous>0&&a.identified>0);
    record('LS19',4,'principle',['contact-phases','references-history','accord','opportunity'],
      'Le moteur teste sortie, rentrée, sortie et réapparition de la même marque. Un changement sur la rentrée seul laisse en concurrence les causes qu’il faudrait maintenir ou traverser pour les départager. L’état initial ne certifie aucun geste antérieur.',{...r,transfer:a});
  }
  {
  const p=resumptionEvidence(),a=scopeResumption();
    const q=p.report.find(t=>t.code==='LS20');
    assert(q.direct<q.tests&&q.direct+q.linked===q.tests&&q.shared===1);
    assert(p.comparison.every(t=>t.finished)&&a.rebound&&a.versions);
    record('LS20',8,'principle',['deferred','visible-windows','references-history','accord','carrier'],
      'Le coût du retour entre dans le choix. Le moteur conserve l’exigence et son origine au-delà d’un détour interrompu et reprend l’opération après révision. Deux prévisions initiales réfutées correspondent à une même reprise vérifiée par intervention.',{...p,transfer:a});
  }
  {
  const p=acquisitionEvidence(),a=auditSharing();
    const r=p.rehearsals.find(t=>t.code==='LS20').data[0];
    assert(!r.inverse&&!r.geometry&&r.independent&&a.revoked>0);
    assert(p.counters.filter(t=>t.probe&&t.kept).length===6);
    record('LS20',7,'principle',['acquisitions','accord','references-history','return-paths'],
      'La réaffectation distingue couverture, libération, épreuve du changement et maintien. Une nouvelle demande révoque la confirmation. La revisite après changement confirme le premier acquis sur deux parcours et le crédit global est vérifié séparément.',{...p,transfer:a});
  }
  {
    const p=scheduleEvidence(),a=auditSchedules();
    const q=p.physical.find(t=>t.code==='LS19').orders.find(t=>t.supported&&t.compared);
    assert(q?.complete&&q.paths.length>1&&q.paths.every(t=>t.accurate));
    assert(p.views.every(t=>t.finished)&&a.limited===a.samples&&a.revoked&&a.different&&a.ties);
    record('LS19',5,'principle',['accord','schedules','substitution','inverse-images','visible-windows'],
      'Comparer les ordres complets sous contrainte de réserve et de maintien. Les deux ordres ex æquo aboutissent aux coûts annoncés depuis le même état. Les erreurs sur un autre parcours restent comptées. L’optimalité est conditionnelle au modèle des transitions.',{...p,transfer:a});
  }
  {
    const p=allChannelEvidence(),a=scopeTrials();
    assert(p.matched===p.trials&&p.idle&&p.individual&&p.select&&p.decline&&a.collective&&a.local);
    assert(p.splits===p.probes&&p.latent&&a.unsplit&&a.delayed&&p.views.every(t=>t.finished));
    record('ONDE',2,'principle',['controlled-pairs','superposition','reference-frame'],
      'Comparer depuis un état commun les changements, invariants et gains de toutes les commandes identifiées. Les 154 prédictions sont éprouvées par restauration du même préfixe. Des commandes individuelles et collectives coexistent aussi dans des systèmes indépendants.',{...p,transfer:a});
    record('ONDE',5,'principle',['controlled-pairs','superposition','search'],
      'Quand la lecture locale reste égale, chercher une suite minimale de commandes communes qui sépare les deux états. 63 séparations vérifiées sur les deux branches, dont huit avec déplacement du motif. Une absence de témoin à horizon fini reste ouverte.',{...p,transfer:a});
  }
  {
    const p=detailEvidence(),a=detailTrials();
    assert(p.tests.every(t=>!t.counterexamples)&&p.tests.some(t=>t.isolated>1)&&p.tests.some(t=>!t.isolated));
    assert(p.views.every(t=>t.finished)&&a.critical&&a.unchanged&&a.ties&&a.absent);
    record('REWI',4,'principle',['counterparts','exemplars','symbols-in-use'],
      'Recalculer les correspondances après retrait de chaque composant. Préserver les égalités et nommer chaque concurrent nouvellement compatible. Les sept concurrents différant par un seul détail sont essayés séparément et refusés. Même calcul sur des comparaisons immédiates sans nouveau concurrent.',{...p,transfer:a});
  }
  {
    const p=replyEvidence(),a=branchTrials();
    assert(p.views.every(t=>t.finished)&&p.orders===24&&p.controls&&a.coupled&&a.interference&&a.refuted);
    assert(p.views.filter(t=>t.active).every(t=>t.forks>0&&t.forks===t.continued&&t.continued===t.reuse));
    record('CONN',1,'principle',['occupation','checkpoints','trellis','reassignments'],
      'Tester la validation de chaque groupe séparément, ses témoins et la condition globale. Les 24 permutations confirment les 96 états recomposés, les 24 interventions inactives laissent les témoins inchangés.',{...p,transfer:a});
    record('CONN',3,'principle',['occupation','checkpoints','contests'],
      'Reconstituer la pose puis la réaction sur le film. Une validation locale peut interrompre la paire. Chaque réponse déclenche sa suite seulement après vérification de l’état complet, des chemins et des accès.',{...p,transfer:a});
  }
  {
    const p=timingEvidence(),a=timingTrials();
    assert(p.alternatives.supported==='close'&&p.corrected&&p.early&&p.deferred.some(t=>t.reset));
    assert(p.known===p.matched&&p.views.every(t=>t.finished)&&a.laws===3&&a.recoveries);
    record('REGN',4,'principle',['checkpoints','horizon','rates','tides'],
      'Comparer le contrôle à chaque effet, en fin de tour ou à échéance globale. Les compensations rejettent le premier et les reprises avant le dernier tour rejettent le troisième. La trajectoire gagnante seule laisse deux possibilités. Le banc rejoue chaque choix depuis la même situation.',{...p,transfer:a});
  }
  {
    const p=focusEvidence(),a=testSelections();
    assert(p.total===p.preferred&&p.confirmed+p.hazards===p.total&&p.stops&&p.same===p.total);
    assert(p.views.every(t=>t.finished&&t.active===(t.confirmed>0))&&a.aliases&&a.unsafe&&a.inventories);
    record('DAME',3,'principle',['selection','contact-study'],
      'Comparer changement direct, libération explicite et retour sur la décision précédente. Exiger la conservation des ressources et le marquage discriminant. Ne pas répéter le choix si le retour le rétablit déjà.',{...p,transfer:a});
  }
  {
    const p=allocationsEvidence(),a=relayTrials();
    assert(p.exclusions&&p.atRisk&&p.winners&&p.matched&&a.opened&&a.rerouted&&a.partial);
    assert(p.views.every(t=>t.finished&&t.active===(t.actions===t.verified)));
    assert(p.views.filter(t=>t.active).every(t=>t.necessary&&t.flexible&&t.required&&t.alternate===p.exclusions));
    record('DAME',4,'principle',['closing-graph','inverse-images','relay-claims','line-contact'],
      'Remonter depuis toutes les populations admissibles vers les états possibles. Conserver la provenance individuelle, distinguer survivants nécessaires et catégorie nécessaire et tarifer les décisions en conséquence.',{...p,transfer:a});
    record('DAME',5,'principle',['closing-graph','exclusions','relay-claims'],
      'Interdire une attribution sur la continuation entière. Recalculer les ouvertures créées par son concurrent. Les alternatives annoncées sont gagnantes en rejeu et les nécessités restent relatives au modèle exhaustif.',{...p,transfer:a});
  }
  {
    const p=siteEvidence(),a=siteTrials();
    assert(p.results.every(t=>t.control&&t.resets===t.prior&&t.enter===t.changed&&t.through===t.unchanged&&t.exit===t.carried));
    assert(p.views.every(t=>t.finished&&t.active===!!t.last)&&p.results.some(t=>t.through)&&p.results.some(t=>t.later));
    assert(a.separated&&a.missing&&a.unknown&&a.permanent);
    record('DAME',7,'principle',['site-effects','contact-phases','contact-study','phase-board'],
      'Tester le changement au contact, le survol et le transport hors du support. La reprise automatique requiert une lecture stable du film. Les survols réels concernent un site occupé et le site libre est une épreuve indépendante.',{...p,transfer:a});
  }
  {
    const p=faceEvidence(),a=alternateSpaces(),b=screenTrials();
    assert(p.views.every(t=>t.finished&&t.active===(t.count>0)));
    assert(p.repeat.matched===p.checked&&p.orientations.matched+p.orientations.prior===p.orientations.attempted);
    assert(p.axes===p.checked&&p.covered===p.screens&&p.distinguishable&&p.restored&&p.other.empty===p.checked);
    assert(a.disappeared&&b.ambiguous&&b.changed&&b.unseen);
    record('ISOS',2,'principle',['lattice-faces','lattice-study','lattice-growth'],
      'Recalculer la face accessible au même point après chaque pose et éprouver chaque axe sur le même appui. Un contour mesuré sur les supports et la place disponible peuvent changer la réponse.',{...p,transfer:a});
    record('ISOS',5,'principle',['opaque-layers','lattice-faces','lattice-study'],
      'Conserver les unités à des profondeurs distinctes malgré une projection commune. Retirer le premier plan et comparer toute la scène. Séparer le retour d’une pose et le vidage général de la construction.',{...p,transfer:b});
  }
  {
    const p=supportEvidence(),a=supportTrials();
    assert(p.omitted===p.prevented&&p.different&&p.different===p.verified&&p.intermediate===p.matched);
    assert(p.calibrated===p.studied&&p.local<p.studied&&p.laws.length===1&&p.learned<p.roots);
    assert(p.latent.some(t=>t.unchanged&&t.first===t.blocked&&!t.won)&&a.substitution&&a.rebinding);
    assert(p.views.every(t=>t.finished&&t.active===(t.unobservable>0)));
    record('ISOS',6,'principle',['support-orders','closing-graph','lattice-supports','lattice-faces'],
      'Tester le retrait d’une prise même masquée et recalculer la cible effective du geste. Comparer les autres ordres et rattachements possibles dans le stock proposé. Une égalité de projection ne prouve pas une égalité de profondeur.',{...p,transfer:a});
  }
  {
    const p=optionEvidence(),a=siteSeries(),b=equivalentRules();
    assert(p.views.every(t=>t.finished&&t.active===!!t.experiment&&t.active===!!t.growth));
    assert(!p.extra&&p.equal&&p.selected===p.rows.length&&a.improved&&!a.lost&&a.unclear);
    assert(b.split===b.checked&&!b.failures&&b.pairs);
    record('SERI',2,'principle',['field-tests','phrases','missing'],
      'Prédire le lieu du prochain ajout à partir de la persistance et du changement de rangée. Essayer des variations de même quantité. Une phase de changement vue une seule fois sans reprise ne suffit pas.',{...p,transfer:a});
    record('SERI',8,'principle',['field-tests','opportunity','phrases'],
      'Isoler une entrée qui sépare une combinaison de deux motifs et une réponse périodique. Le choix du jeu valide leur sortie commune. La loi reste ouverte quand les entrées ne sont pas modifiables.',{...p,transfer:b});
  }
  {
    const p=trendsEvidence(),a=holdingTrials(),b=flowTrials();
    assert(p.views.every(t=>t.finished&&t.active===!!t.tests));
    assert(p.views.filter(t=>t.active).every(t=>t.conflict&&t.duplicates&&t.duration&&t.rate&&t.open));
    assert(p.rivals.length&&p.conflict.length&&a.runs===a.checked&&b.flows===b.constantSum&&b.isolated);
    record('SERI',9,'model',['trends','laws','phrases'],
      'Conserver des horloges distinctes pour les propriétés, avec une durée de maintien, une phase et une évolution entre groupes. Ne pas imposer le même rythme à la palette et à la forme.',{...p,transfer:a});
    record('SERI',9,'principle',['trends','missing','phrases'],
      'Évaluer les groupes observés, les phases incomplètes et les prévisions au changement de groupe. Regrouper les indices redondants, puis confronter leur réponse au crédit final. Une hypothèse locale est contredite.',{...p,transfer:a});
    record('SERI',10,'model',['trends','material-flow'],
      'Relier deux stocks par le total, le sens du flux, sa vitesse et la disponibilité de la source. Une production indépendante synchronisée reste compatible tant que la source ne peut pas être perturbée.',{...p,transfer:b});
    record('SERI',10,'principle',['trends','material-flow','phrases'],
      'Comparer à somme égale des débits ou distributions différents, puis isoler un stock dans une situation où le transfert serait impossible. Les cinq concurrents natifs échouent, la causalité est éprouvée séparément.',{...p,transfer:b});
  }
  {
    const p=crossingEvidence(),a=crossingTrials();
    assert(p.views.every(t=>t.finished&&t.active===!!t.trials.length));
    assert(p.views.filter(t=>t.active).every(t=>t.trials[0].live.join()==='pass'&&t.trials[0].checks));
    assert(p.alternatives.length>1&&a.nonidentifiable&&a.rejected===a.cases&&a.moving&&a.around);
    record('SERI',12,'principle',['crossing-laws','phrases','opportunity'],
      'Planifier une lecture discriminante à partir du contact et des deux positions antérieures. Conserver les identités et comparer traversée, rebond ou fusion fixe ou mobile. Une observation sans identité peut laisser deux lois indiscernables.',{...p,transfer:a});
  }
  {
    const p=registerEvidence(),a=registerTiming();
    assert(p.views.every(t=>t.finished&&t.active===!!t.blocks&&t.changes===t.observed));
    assert(p.views.filter(t=>t.active).every(t=>t.changes&&t.silent)&&p.held&&a.blocked&&a.changing);
    assert(!p.unconfirmed&&p.omissions>p.essential&&p.essential&&p.exchanges>p.displaced&&p.displaced&&a.tooSoon&&a.withHeld);
    record('STCK',3,'principle',['ordered-interventions','register-contrasts','actor-registers'],
      'Conserver les adresses séparées. Dater chaque effet distinguable et ne pas assimiler deux images identiques à deux effets. Évaluer séparément le temps consommé par retrait d’une occurrence à état extérieur égal.',{...p,transfer:a});
    record('STCK',4,'principle',['ordered-interventions','register-contrasts','programs'],
      'Croiser omissions et échanges à inventaire fixe. Mesurer déplacement, atteinte de la cible et crédit dans le même horizon, en tenant compte des ordres de réponse possibles.',{...p,transfer:a});
  }
  {
    const p=registerLayers(),a=otherLayers();
    assert(p.views.every(t=>t.finished&&t.active===!!t.anchors&&t.exact===t.margin+t.covered));
    assert(p.views.filter(t=>t.active).every(t=>t.margin&&t.covered&&t.distinct));
    assert(p.survival&&p.motion&&p.decisive&&p.open&&a.independent&&a.blocked);
    assert(a.occluded&&a.samples&&a.samples+a.occluded===a.missing&&a.missing===a.corrupt);
    record('STCK',7,'model',['opaque-layers','instructions','visible-reserves'],
      'Représenter la position d’appui, l’identité de la partie et sa visibilité. Une marge coupe le champ sans supprimer les parties attendues ni garantir leur présence.',{...p,transfer:a});
    record('STCK',7,'principle',['opaque-layers','visible-reserves','register-study'],
      'Annoncer les positions et propriétés qui devraient redevenir mesurables après un mouvement. Distinguer une réapparition après masque, une sortie de champ et un échantillon manquant.',{...p,transfer:a});
    record('STCK',9,'principle',['instructions','visible-reserves','register-study'],
      'Croiser la résistance au premier contact et la date de lecture du programme. Tester tous les ordres adverses avant de retenir une explication par la disparition, la résistance ou le mouvement.',{...p,transfer:a});
  }
  {
    const p=supportLandings(),a=backwardTrials();
    assert(p.views.every(t=>t.finished&&t.active===!!t.rows.length));
    assert(p.views.filter(t=>t.active).every(t=>t.rows.some(r=>r.contacts>=2&&r.credit)));
    assert(p.variants.length&&p.variants.every(t=>t.unchanged&&t.full));
    assert(a.lines&&a.simultaneous&&a.lines===a.noFloor&&a.turns&&a.turns===a.border);
    record('STCK',10,'principle',['backward-supports','closing-graph','programs'],
      'Construire le graphe des positions accessibles et remonter des états terminaux aux appuis de contact. Rechercher un nouvel appui après chaque transformation avant de répéter une opération.',{...p,transfer:a});
    record('STCK',11,'principle',['backward-supports','register-contrasts','register-study'],
      'Comparer la même opération sur la même cible en contrôlant position relative et support d’arrivée. Vérifier le devenir de la cible après une répétition sans reprise d’appui et tester le retrait de la propriété de terrain.',{...p,transfer:a});
  }
  {
    const p=terminalChecks(),a=otherTermini();
    assert(p.views.every(t=>t.finished&&t.active===!!t.blocks&&t.active===!!t.tails));
    assert(p.replies.length&&p.replies.every(t=>t.observed[0].credited&&!t.observed[1].credited));
    assert(p.credit.length&&a.obstructions&&a.obstructions===a.harmless&&a.matched===a.insufficient&&a.stock===a.early);
    record('STCK',12,'principle',['response-timing','register-contrasts','register-study'],
      'Maintenir le programme de l’autre corps et changer une seule translation. Observer l’occupation et la position de fin de tour dans les deux cas, puis prévoir et vérifier le tour suivant depuis chacune des observations.',{...p,transfer:a});
    record('STCK',14,'principle',['response-timing','ordered-interventions','register-study'],
      'Prolonger une situation satisfaisant déjà un objectif. Chercher deux suffixes de même coût qui divergent au dernier geste et comparer le crédit officiel des deux exécutions.',{...p,transfer:a});
  }
  return updates;
}

export function progress(){
  const first=proof('U209n-milestones'),original=proof('U210c-coverage');
  const adopted=read(base+'common-review.json');
  const changes=revisions(),closed=new Set();
  const rows=first.rows.filter(t=>t.levels===t.won).map(({code})=>{
    const originalRow=original.rows.find(t=>t.code===code);
    const c=originalRow.common;
    assert.equal(c.assessment,digest(adopted[code]));
    const record=originalRow.teacher??originalRow.graduate;
    const history=guidedOrCourse(originalRow,record);
    const {actions,levels}=record;
    const items=adopted[code].links.filter(t=>t.model!=='excluded');
    const pending=[],units=2*items.length;
    let models=0,principles=0;
    for(const t of items)for(const part of ['model','principle']){
      const ref=code+'/'+t.index+'/'+part;
      if(t[part]!=='full'){
        if(!changes.some(r=>r.ref===ref)){pending.push(ref);continue}
        closed.add(ref);
      }
      if(part==='model')models++;else principles++;
    }
    return {code,previousTeachers:!!originalRow.teacher,levels,actions,history,
      specific:rate(history.decisions,actions),units,initial:c.full,models,principles,
      common:rate(models+principles,units),pending};
  }).sort((x,y)=>x.code.localeCompare(y.code,'en'));
  assert.equal(closed.size,changes.length);
  const covered=sum(rows,t=>t.history.decisions),all=sum(rows,t=>t.actions);
  const units=sum(rows,t=>t.units),initial=sum(rows,t=>t.initial);
  const models=sum(rows,t=>t.models),principles=sum(rows,t=>t.principles);
  assert.equal(initial+changes.length,models+principles);
  const summary={cohort:first.manifest.source,finished:rows.length,
    complete:rows.filter(t=>t.history.decisions===t.actions).length,
    levels:sum(rows,t=>t.history.levels),allLevels:sum(rows,t=>t.levels),
    covered,all,specific:rate(covered,all),units,initial,models,principles,
    generalized:models+principles,common:rate(models+principles,units)};
  return {summary,changes,rows};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check',path=evidence+'U211-progress.json';
  const t=progress();
  if(mode==='--write')save(path,t);
  else{assert.equal(mode,'--check');assert.deepEqual(read(path),t)}
  console.log(JSON.stringify(t.summary));
}
