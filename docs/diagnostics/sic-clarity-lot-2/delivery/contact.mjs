// Run from the repository root with the extracted S17 and S25 receipts, then the output folder.
// No solver, vote or production signature is changed here.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
const load = file => import(pathToFileURL(resolve(file)).href);
const { evidenceOf, levelView, variants } = await load('scripts/build-sic-exact-field-reviews.mjs');
const { readAuditJournal } = await load('scripts/sic-choice-rationale-audit.mjs');
const { measurementStream } = await load('scripts/sic-measured-observation.mjs');
const { exactFieldDigest, explanationPresentation } = await load('src/sic/resolution-explanation-migration.ts');
const { resolutionSentence } = await load('src/sic/resolution-language-en.ts');
const { inputChoiceRationale } = await load('src/sic/choice-input-rationale.ts');
const regenerated = [];
const [s17, s25, out] = process.argv.slice(2);
const folder = join(out, 'projection'), support = join(folder, 'field-review-viewer');
mkdirSync(support, {recursive:true});
const read = file => JSON.parse(readFileSync(file));
const hash = data => createHash('sha256').update(data).digest('hex');
const digest = value => hash(JSON.stringify(value));
const short = ref => ref.slice(ref.indexOf(':epoch:'));
const file = name => join('docs/diagnostics/sic-clarity-lot-3',name);
const registry = 'src/sic/exact-field-reviews.json', installed = read(registry);
const sourceSha = '6e3dd6d361a2ec8b8777997a60adaec6c9e80d42';
const reference = read(file('series-25-review.json'));
assert.equal(reference.source,sourceSha);
assert.equal(reference.run,48863777262);
assert.equal(reference.decisions.length,837);
assert.equal(hash(readFileSync(file('series-25-review.json'))),'b2a19768b577a5c98fe7ce31bc36b7d69d8d0da6a748b46dc0c3ea9ed008cd2d');
const targets = {SS01:[37,41,56,376,434,438,439,440], SS05:[90,139,140]};
const channels = {Why:'reason', Check:'expectation', Observed:'result'};
const cases = [], physical = [], counts = {}, comparisons = {};
function report(root, source, run) {
  const data = read(join(root,'report.json'));
  assert.equal(data.verified,true);
  assert.equal(data.sourceSha,source);
  assert.equal(data.runId,String(run));
  assert.ok(data.games.every(g=>g.verified && g.sourceSha===source));
  return data;
}
const retained = report(s17,'6c234e2c47a41e22080ef35b4f8175dd984803a4',48636663300);
const qualified = report(s25,sourceSha,reference.run);
assert.deepEqual(qualified.games.map(g=>g.code),Object.keys(targets));
assert.deepEqual(retained.witnessGames,['CASC','SC25']);

// The physical controls have no approved contact leg. They come from a different
// source than the SS01/SS05 reviews and never participate in their registry.
for(const code of retained.witnessGames) {
  const g=retained.games.find(g=>g.code===code);
  let actions=0;
  for(const {event:r,error} of readAuditJournal(join(s17,code,'native.jsonl.audit.jsonl'))) {
    assert.ok(!error);
    if(r.kind!=='action')continue;
    assert.equal(r.code,code);
    assert.equal(r.sourceSha,retained.sourceSha);
    assert.equal(r.sequence,++actions);
    if(!(code==='CASC'?[67,68]:[152,153]).includes(r.sequence))continue;
    const c=r.summary.choice;
    assert.ok(!c.facts.leg && !c.expected);
    assert.equal(r.command.id,r.receipt.command);
    assert.equal(r.decisionRef,c.capturedAt.observationRef);
    physical.push([code,r.sequence,c.criterion,c.facts.purpose??null]);
  }
  assert.equal(actions,g.actions);
}
assert.deepEqual(physical,[
  ['CASC',67,'prepared.reach_contact_stance','test_contact'],
  ['CASC',68,'prepared.prepare_object_displacement','test_contact'],
  ['SC25',152,'prepared.prepare_object_displacement','test_contact'],
  ['SC25',153,'prepared.test_terminal_contact',null],
]);

for(const {code:game,actions,levels,counts:perLevel} of qualified.games) {
  const rows=reference.decisions.filter(d=>d.game===game);
  const archived=read(join(s25,game+'-fields.json'));
  assert.equal(rows.length,actions);
  assert.equal(archived.length,actions);
  const known=new Set(), index=new Map(), timelines=new Map(), measure=measurementStream();
  let palette, sequence=0;
  const totals=counts[game]={actions,levels,composed:0,prewritten:0};
  const journal=game+'/native.jsonl.audit.jsonl';
  for(const {event:r,error,offset,length} of readAuditJournal(join(s25,journal))) {
    assert.ok(!error);
    if(r.kind!=='action')continue;
    assert.equal(r.sourceSha,sourceSha);
    assert.equal(r.code,game);
    assert.equal(r.sequence,++sequence);
    const address=game+' A'+sequence, row=rows[sequence-1];
    const {approved,basis,...decision}=row;
    const {changed,kind,...recorded}=archived[sequence-1];
    assert.deepEqual(decision,recorded,address+' reviewed source');
    assert.equal(row.action,sequence);
    assert.equal(row.level,r.level);
    assert.deepEqual(row.proof,{file:journal,byteOffset:offset,bytes:length,summarySha256:digest(r.summary),
      beforeSha256:digest(r.publicBefore),afterSha256:digest(r.publicAfter),sourceSha},address+' native receipt');
    const step=measure(r), choice=step.choice;
    assert.ok(!r.projectionError && !r.sourceDirty && !r.audit?.invalidChoice && !r.audit?.futureEvidence &&
      !r.audit?.foreignEvidence && !r.audit?.untraceableEvidence,address+' evidence');
    assert.equal(digest(choice),digest(r.decision.resolutionEvidence.choice),address+' choice');
    assert.equal(row.criterion,choice.criterion);
    // Check the current producer as well as the stored clauses. Reuse the
    // recorded ranking with only the evidence known before the command.
    if(choice.criterion.startsWith('input.')) {
      const {comparison:q,depth,previousChange,target,peer}=choice.facts;
      const candidates=new Map([[q.probe,target],[q.alternative,peer]]);
      const current=inputChoiceRationale(q,depth,previousChange,candidates,[r.decisionRef],
        'current',r.publicBefore.palette,r.publicBefore.frame);
      for(const key of ['criterion','clause','facts','evidence','expected','goal'])
        assert.deepEqual(current[key],choice[key],address+' producer '+key);
      regenerated.push(address);
    }
    assert.equal(choice.capturedAt.sequence,sequence-1);
    assert.equal(choice.capturedAt.level,r.level);
    assert.equal(step.command,r.command.id);
    assert.equal(step.command,r.receipt.command);
    assert.equal(r.receipt.sequence,sequence);
    assert.equal(r.receipt.fromLevel,r.level);
    assert.equal(step.action,sequence);
    assert.equal(r.decisionRef,choice.capturedAt.observationRef);
    assert.equal(row.decisionRef,short(r.decisionRef));
    assert.equal(step.reasoning.evidenceRef,r.receipt.nativeCheck.observationRef);
    assert.equal(row.afterRef,short(step.reasoning.evidenceRef));
    assert.deepEqual(row.links,[...new Set([r.decisionRef,...choice.evidence])].map(short),address+' links');
    assert.ok(row.decisionRef.endsWith(':frame:'+digest(r.publicBefore.frame).slice(0,16)));
    assert.ok(row.afterRef.endsWith(':frame:'+digest(r.publicAfter.frame).slice(0,16)));
    index.set(sequence,r.level);
    evidenceOf(step,known,index);
    if(!timelines.has(r.level))timelines.set(r.level,[]);
    timelines.get(r.level).push(step);
    palette??=r.publicBefore.palette;
    assert.deepEqual(palette,r.publicBefore.palette);
    const expected={};
    for(const [label,field] of Object.entries(channels)) {
      const key=address+' '+label, accepted=approved.includes(label);
      const options=variants(step,game,palette,known,field);
      const matching=options.find(o=>exactFieldDigest(o)===row.signatures[label]);
      assert.ok(matching,key+' candidate signature');
      assert.equal(matching.legacy,row.legacy[label],key+' legacy text');
      assert.equal(resolutionSentence(matching.clause,palette,choice),row.text[label],key+' composed text');
      assert.equal(hash(row.text[label]),row.sha256[label],key+' reviewed text digest');
      const token=installed[game][field]?.[sequence-1]??null;
      assert.equal(token,accepted?row.signatures[label]:null,key+' registry');
      const optionsShown=options.map(o=>explanationPresentation(o));
      const actual=optionsShown.find(o=>o.status==='composed_qualified')??optionsShown[0];
      const approvedField={status:'composed_qualified',text:row.text[label],variant:'exact-'+token};
      expected[field]=accepted ? approvedField : {status:'prewritten',text:row.legacy[label]};
      assert.deepEqual(actual,expected[field],key+' visible field');
      if(accepted)totals.composed++;else totals.prewritten++;
    }
    if(targets[game].includes(sequence))cases.push({game,level:r.level,sequence,step,expected});
  }
  assert.equal(sequence,actions);
  assert.equal(timelines.size,levels);
  assert.deepEqual([...timelines.values()].map(t=>t.length),perLevel);
  assert.equal(Object.values(installed[game]).flat().filter(Boolean).length,totals.composed);
  const payload={game,sourceSha,palette,levels:[...timelines].map(([n,t])=>levelView(n,t))};
  writeFileSync(join(support,game+'.json.gz'),gzipSync(JSON.stringify(payload)));
}
assert.equal(cases.length,11);
assert.equal(regenerated.length,10);
assert.deepEqual([counts.SS01.composed,counts.SS05.composed],[1227,1102]);
assert.deepEqual([counts.SS01.prewritten,counts.SS05.prewritten],[105,77]);

// Reconcile the historical samples explicitly. S17 had no editorial row for SS01 A37.
const visible=(d,label)=>(d.approved.includes(label)?d.text:d.legacy)[label];
for(const version of [17,24]) {
  const previous=read(file('series-'+version+'-review.json')).decisions;
  const delta=comparisons[version]={positions:0,signatures:[],texts:[],admissions:[]};
  for(const {game,sequence} of cases) {
    if(version===17 && game==='SS01' && sequence===37)continue;
    const find=d=>d.game===game && d.action===sequence;
    const old=previous.find(find), now=reference.decisions.find(find);
    assert.ok(old && now);
    delta.positions++;
    if(version===24)for(const key of ['level','criterion','decisionRef','afterRef','links'])
      assert.deepEqual(old[key],now[key],game+' A'+sequence+' '+key);
    for(const label of Object.keys(channels)) {
      const key=game+' A'+sequence+' '+label;
      if(old.signatures[label]!==now.signatures[label])delta.signatures.push(key);
      if(visible(old,label)!==visible(now,label))delta.texts.push({key,before:visible(old,label),after:visible(now,label)});
      if(old.approved.includes(label)!==now.approved.includes(label))delta.admissions.push(key);
    }
  }
}
assert.equal(comparisons[17].positions,10);
assert.equal(comparisons[17].texts.length,10);
assert.deepEqual(comparisons[17].admissions,['SS01 A376 Why']);
assert.equal(comparisons[24].positions,11);
assert.deepEqual(comparisons[24].signatures,[434,440].flatMap(n=>Object.keys(channels).map(k=>'SS01 A'+n+' '+k)));
assert.deepEqual(comparisons[24].texts.map(t=>t.key),['SS01 A434 Why','SS01 A440 Check']);
assert.deepEqual(comparisons[24].admissions,[]);
copyFileSync(registry,join(folder,'field-reviews.json'));
writeFileSync(join(folder,'field-review-viewer.json'),JSON.stringify({sourceSha,cases})+'\n');
const summary={sourceSha,run:reference.run,registry:hash(readFileSync(registry)),counts,
  physicalSource:retained.sourceSha,physicalRun:retained.runId,physical,regenerated,chromiumTargets:cases.length};
writeFileSync(join(out,'report.json'),JSON.stringify({...summary,comparisons},null,2)+'\n');
console.log(JSON.stringify(summary));
