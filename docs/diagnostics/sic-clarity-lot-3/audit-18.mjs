/** Run with the extracted lot artifact as the only argument. Produces a
 * chronological comparison, never editorial approval. Node 24. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { readAuditJournal } from '../../../scripts/sic-choice-rationale-audit.mjs';
import { choiceClauseShapeSha256 } from '../../../scripts/sic-choice-rationale-review.mjs';
import { selectDecisiveMoments } from '../../../scripts/sic-explainability-rating.mjs';
import { exactFieldDigest } from '../../../src/sic/resolution-explanation-migration.ts';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';

const root = process.argv[2], read = path => JSON.parse(readFileSync(join(root,path)));
const report = read('report.json'), source = report.sourceSha;
assert.ok(report.verified && ['series-18','series-19','series-20','series-21','series-22','series-23','series-24','series-25'].includes(report.series));
const series = report.series.slice('series-'.length);
const revision = Number(series) >= 19;
assert.deepEqual(report.games.map(g=>g.code),['SS01','SS05']);
const hash = v => createHash('sha256').update(v).digest('hex'), digest = v=>hash(JSON.stringify(v));
const key = e => (e.kind==='recovery' ? e.operation+':' : '')+e.sequence;
const picked = e => e.kind==='recovery' ? e.choice : e.decision?.resolutionEvidence?.choice ?? e.decision?.choice ?? e.choice;
const short = ref => ref?.slice(ref.indexOf(':epoch:'));
const local = path => readFileSync(new URL(path,import.meta.url));
const manifest=JSON.parse(local('series-16-manifest.json'));
const fields={Why:'reason',Check:'expectation',Observed:'result'}, coverage={};
// The native readings came from run 48658732686, artifact 16462736649 (S18)
// and run 48680611424, artifact 16473821294 (S19). The original observations
// are still checked independently against the frozen physical reference.
// S20 run 48693735847, artifact 16479487415. The signed candidates
// are compared to the S20 review, the command timeline to both replays.
// S21 signed decisions (review ZIP) were reconciled against strict artifact 16482769258.
// Keep their exact wording and anchors. S16 independently pins commands and completions.
const reference = series === '25' ? {
  number:24, source:'7b44decb1b85317c1c0a2ebad02f95e69a4fc78c', approved:{SS01:1216,SS05:1099},
  reviewSha256:'96d52cfba548c839575324d5d400339c1409bd14f6e6104e67bcc103a90fd255',
} : series === '24' ? {
  number:23, source:'045d0fcb40ab6174304b82b8a14b5593e4eb9d51', approved:{SS01:1210,SS05:1075},
  reviewSha256:'c60908d6f75ec181a397860937da7d2f799c44014f0669c86bf0ed19b404af1a',
} : series === '23' ? {
  number:22, source:'78ff8aac5f8bcfe869777f02f1c1a9fe6ad6ea95', approved:{SS01:1201,SS05:1061},
  reviewSha256:'a57a6169ebda9e0c59ca20da972499784ef8d0cbb2525de83dd872056af62899',
} : series === '22' ? {
  number:21, source:'7fd52f2c6e063591594bdfb0bec5f39f1f8ffee5', approved:{SS01:1139,SS05:988},
  reviewSha256:'06515c1150c6a119b69c9517455ed8f1cdc247515d975e3402a59cc4d8cbaf2c',
} : series === '21' ? {
  number:20, source:'215cb2d2278c97b539ae341c3d94620ef0a96b88', approved:{SS01:1028,SS05:845},
  digest:'1d01d24ad2bdee68e68e4213862071e3de53805507c0e12ff81e6d6e5f78482d',
} : series === '20' ? {
  number:19, source:'d57682d259227060037e239373a2441ba6444737', approved:{SS01:710,SS05:626},
  digest:'1a2310daee7a82b40dc63da6a7c5d30dfb70bc7f34d2d7e8fcb697fb940bc57c',
} : {
  number:18, source:'8bbf37e60bc959c34d9433043b51d4a667c27c72', approved:{SS01:400,SS05:491},
  digest:'5618e49218c291bfe28ca5386c7351fb96e03bc99462300e0212615defc1c6d3',
};
const previousSource=reference.source, prefix='series-'+reference.number;
if(reference.reviewSha256) assert.equal(hash(local(prefix+'-review.json')),reference.reviewSha256);
const baseline=revision && !reference.reviewSha256 ? gunzipSync(local(prefix+'-readings.json.gz')) : null;
if(baseline)assert.equal(hash(baseline),reference.digest);
const priorReadings=baseline && JSON.parse(baseline);
const previous=revision ? JSON.parse(local(prefix+'-review.json')).decisions : [];
const delta={source,previousSource,wordingReference:revision?prefix:'series-16',games:{}};
for(const {code:game,actions,verified,comparison} of report.games) {
  const name='series-16-'+game+'-timeline.json.gz', bytes=local(name);
  assert.equal(hash(bytes),manifest.files.find(f=>f.path===name).sha256);
  const {reading:original}=JSON.parse(gunzipSync(bytes));
  const prior=reference.reviewSha256 ? previous.filter(r=>r.game===game).map((r,i)=>({
    ...original[i], action:r.action, level:r.level, proof:r.proof, legacy:r.legacy, candidate:r.text
  })) : priorReadings?.[game] ?? original;
  assert.equal(prior.length,original.length);
  const approved=new Map(previous.filter(r=>r.game===game).map(r=>[r.action,r]));
  const changes=delta.games[game]={legacy:[],candidate:[],reviewAgain:[],unchangedApprovals:0};
  const retained=new Set(),levels=new Map();
  let negativeControls=0;
  const native=read(game+'/native.jsonl');
  assert.ok(verified && Object.values(comparison.checks).every(Boolean));
  assert.ok(native.sourceSha===source && !native.sourceDirty && native.startLevel===1 && native.levels===8);
  const reading=readFileSync(join(root,game,'chronological-reading.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));
  assert.equal(reading.length,actions);
  assert.equal(prior.length,actions);
  const journal=suffix=>readAuditJournal(join(root,game,'native.jsonl.'+suffix+'.jsonl'));
  const execution=new Map(), rows=[], decisions=[];
  for(const {event:e,error} of journal('audit-events')) {
    assert.ok(!error);
    if(!['executed','recovery'].includes(e.kind)) continue;
    const choice=picked(e)??e.rawChoice??null;
    const refs=[...new Set([...(choice?.evidence??[]),choice?.continuation?.observationRef].filter(Boolean))];
    assert.ok(!execution.has(key(e)));
    execution.set(key(e),{sha:digest(choice),known:refs.filter(x=>e.knownEvidence?.includes(x))});
  }
  let frames=0;
  for(const {event:a,error,offset,length} of journal('audit')) {
    assert.ok(!error);
    if(!['action','recovery'].includes(a.kind))continue;
    const n=a.sequence, event=execution.get(key(a)), choice=picked(a), raw=choice??a.rawChoice??null;
    assert.equal(event?.sha,digest(raw));
    execution.delete(key(a));
    const render=x=>x&&resolutionSentence(x,a.before?.palette??[],choice);
    const texts=a.kind==='recovery'?{Why:a.audit?.why,Check:render(choice?.expected),Observed:render(a.resultClause)}:reading[n-1].candidate;
    rows.push({game,kind:a.kind,operation:a.operation,level:a.level,sequence:n,criterion:raw?.criterion,
      clauseShapeSha256:raw?.clause && choiceClauseShapeSha256(raw.clause),choice:choice&&{facts:!!choice.facts,clause:!!choice.clause},
      knownCitedEvidence:event.known,summary:{check:a.summary?.check},fields:{reason:{structured:texts.Why},
        expectation:{structured:texts.Check},result:{structured:texts.Observed}}});
    if(a.kind!=='action') continue;
    const r=reading[n-1], orig=prior[n-1], step=a.summary;
    assert.equal(n,decisions.length+1);
    for(const field of ['level','command','action','completed']) {
      assert.deepEqual(r[field],orig[field],game+n+field);
      assert.deepEqual(r[field],original[n-1][field],game+n+field);
    }
    if(revision) {
      if(baseline)assert.equal(orig.proof.sourceSha,previousSource);
      assert.equal(r.proof.sourceSha,source);
      assert.deepEqual(r.legacy,{Why:step.rationale??null,Check:step.expected??null,Observed:step.result??null});
      levels.set(n,r.level);
      if(step.choice && step.decisionBoard) retained.add(step.choice.capturedAt.observationRef);
      if(step.reasoning?.evidenceRef) retained.add(step.reasoning.evidenceRef);
      for(const recovered of step.recoveryEvents??[])
        if(recovered.choice && recovered.board) retained.add(recovered.choice.capturedAt.observationRef);
      for(const proof of [...step.evidence??[],...step.recoveryEvents?.flatMap(e=>e.evidence??[])??[]])
        if(proof.observationRef && levels.get(proof.beforeAction??proof.action)===proof.level)
          retained.add(proof.observationRef);
    } else assert.deepEqual(r.legacy,orig.legacy);
    const legacyChanged=Object.keys(fields).filter(label=>r.legacy[label]!==orig.legacy[label]);
    if(legacyChanged.length)changes.legacy.push({action:n,fields:legacyChanged});
    assert.equal(r.proof.byteOffset,offset);
    assert.equal(r.proof.bytes,length);
    for(const [label,v] of [['beforeSha256',a.publicBefore],['afterSha256',a.publicAfter]]) {
      assert.equal(digest(v),r.proof[label]);
      assert.equal(r.proof[label],orig.proof[label]);
      assert.equal(r.proof[label],original[n-1].proof[label]);
    }
    assert.equal(digest(step),r.proof.summarySha256);
    assert.equal(a.audit?.why??null,texts.Why);
    frames+=a.publicAfter.frames.length;
    const pre=choice?.capturedAt, returned=step.reasoning?.evidenceRef;
    const links=[...new Set([pre?.observationRef,...choice?.evidence??[],choice?.continuation?.observationRef].filter(Boolean))];
    const row={game,action:n,level:a.level,criterion:choice?.criterion,decisionRef:short(pre?.observationRef),
      afterRef:short(returned),links:links.map(short),proof:r.proof,legacy:r.legacy,text:{},sha256:{},signatures:{},
      changed:[],kind:choice?.facts?.leg?.walk?'walk':choice?.facts?.leg?.single!==undefined?'partial':
        choice?.facts?.remaining?'route':choice?.facts?.reflectionTrial?'reflection':null};
    const rev=s=>Number(s?.match(/:revision:(\d+):/)?.[1]);
    const id=a.receipt.sessionId;
    const available=pre && pre.sequence===n-1 && pre.observationRef===a.decisionRef && step.decisionBoard && step.proof
      && digest(choice)===digest(step.choice) && links.every(s=>s.startsWith(id+':epoch:') && rev(s)<=rev(a.decisionRef))
      && pre.observationRef.endsWith(':frame:'+digest(a.publicBefore.frame).slice(0,16));
    const resultReady=returned && returned===a.receipt.nativeCheck?.observationRef && rev(returned)===rev(a.decisionRef)+1
      && returned.endsWith(':frame:'+digest(a.publicAfter.frame).slice(0,16));
    for(const [label,field] of Object.entries(fields)) {
      const clause=field==='reason'?step.reasoning?.why:field==='expectation'?step.reasoning?.expected:resultClauses(step).find(Boolean);
      const value=resolutionSentence(clause,a.publicBefore.palette,choice)??null;
      row.text[label]=value;
      // Compare the actual candidate offered to the viewer. The complete native
      // reading can concatenate several alternatives for a single observation.
      const changed=Number(series)>=20 ? value!==approved.get(n).text[label] : texts[label]!==orig.candidate[label];
      if(changed)row.changed.push(label);
      if(!value||!available||value===r.legacy[label]||(field==='result'&&!resultReady)) continue;
      const input={gameCode:game,field,choice,clause,legacy:r.legacy[label],palette:a.publicBefore.palette,
        returnedRef:returned,knownEvidence:retained};
      const exact=revision ? exactFieldDigest(input) : null;
      if(revision && !exact)continue;
      row.sha256[label]=hash(value);
      row.signatures[label]=hash(JSON.stringify(['exact-field.v1',game,field,choice,clause,value,r.legacy[label]??null,
        field==='result'?returned:null],(_,v)=>typeof v==='string'&&v.startsWith(id+':epoch:')?v.slice(id.length):v));
      if (revision) {
        assert.equal(exact,row.signatures[label],game+n+label);
        const deprived=new Set(retained);
        assert.ok(deprived.delete(field==='result'?returned:pre.observationRef));
        assert.equal(exactFieldDigest({...input,knownEvidence:deprived}),undefined,game+n+label);
        negativeControls++;
      }
    }
    if(Number(series)>=20) {
      const priorDecision=approved.get(n);
      assert.equal(priorDecision.level,row.level);
      for(const field of ['beforeSha256','afterSha256'])assert.equal(row.proof[field],priorDecision.proof[field]);
      assert.deepEqual(priorDecision.legacy,orig.legacy);
    }
    if(row.changed.length)changes.candidate.push({action:n,fields:row.changed});
    const earlier=approved.get(n);
    for(const label of earlier?.approved??[]) {
      if(earlier.signatures[label]===row.signatures[label])changes.unchangedApprovals++;
      else changes.reviewAgain.push({action:n,label,wordingChanged:earlier.text[label]!==row.text[label],
        legacyChanged:legacyChanged.includes(label),eligible:!!row.signatures[label]});
    }
    if (series==='22' && process.env.GITHUB_ACTIONS && JSON.parse(local('replay-request.json')).phase==='review')
      console.log('S22_REVIEW '+JSON.stringify(row));
    decisions.push(row);
  }
  assert.equal(execution.size,0);
  assert.equal(decisions.length,actions);
  assert.equal(rows.length,native.actions+native.recoveries.undo+native.recoveries.reset);
  assert.equal(frames,manifest.games[game].frames);
  const moments=selectDecisiveMoments(rows,Array.from({length:native.levels},(_,i)=>({level:i+1,status:'won'})));
  const missing=moments.filter(m=>!m.hasDynamicTriplet||!m.sourceChoiceRetained||!m.priorEvidenceLinked);
  const complete=moments.length-missing.length;
  coverage[game]={series,source,complete,total:moments.length,score:Math.round(50*complete/moments.length)/10,
    moments:moments.map(m=>m.id),missing:missing.map(m=>({id:m.id,triplet:m.hasDynamicTriplet,facts:m.sourceChoiceRetained,prior:m.priorEvidenceLinked}))};
  // A new clause shape can introduce an extra decisive moment. Also retain
  // the previous denominator so improved wording cannot hide a lost witness.
  if (revision) {
    const fixed=JSON.parse(local(prefix+'-coverage.json'))[game];
    const byId = new Map(rows.map(row => {
      const [moment] = selectDecisiveMoments([row], []);
      return [moment.id, moment];
    }));
    const absent=fixed.moments.filter(id => {
      const current=byId.get(id);
      assert.ok(current, id);
      return !current.hasDynamicTriplet || !current.sourceChoiceRetained || !current.priorEvidenceLinked;
    });
    coverage[game]['series'+reference.number+'Panel']={before:fixed.complete,after:fixed.total-absent.length,total:fixed.total,
      missing:absent,lost:absent.filter(id=>!fixed.missing.some(m=>m.id===id))};
  }
  writeFileSync(join(root,game+'-fields.json'),JSON.stringify(decisions));
  if(series==='25') assert.deepEqual(coverage[game].series24Panel.lost,[]);
  if(series==='24') assert.deepEqual(coverage[game].series23Panel.lost,[]);
  if(series==='23') assert.deepEqual(coverage[game].series22Panel.lost,[]);
  if(series==='22') {
    assert.deepEqual(coverage[game].series21Panel.lost,[]);
    console.log('S22_COVER '+JSON.stringify(coverage[game]));
    console.log('S22_RECEIPT '+JSON.stringify({game,resumes:native.resumes,wallMs:native.wallMs,frames,negativeControls,trace:native.trace}));
  }
  console.log(game,actions,frames,complete,moments.length,coverage[game].score);
  if(revision) {
    changes.negativeControls=negativeControls;
    assert.equal(changes.unchangedApprovals+changes.reviewAgain.length,reference.approved[game]);
    console.log('S'+series+'_DELTA',game,JSON.stringify({legacy:changes.legacy,wordingReference:delta.wordingReference,
      changedActions:changes.candidate.length,reviewAgain:changes.reviewAgain.length,
      unchangedApprovals:changes.unchangedApprovals}));
  }
}
if(revision)writeFileSync(join(root,report.series+'-delta.json'),JSON.stringify(delta,null,2)+'\n');
writeFileSync(join(root,report.series+'-coverage.json'),JSON.stringify(coverage,null,2)+'\n');
