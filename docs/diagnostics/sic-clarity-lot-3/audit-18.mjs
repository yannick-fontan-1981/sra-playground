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
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';

const root = process.argv[2], read = path => JSON.parse(readFileSync(join(root,path)));
const report = read('report.json'), source = report.sourceSha;
assert.ok(report.verified && report.series === 'series-18');
assert.deepEqual(report.games.map(g=>g.code),['SS01','SS05']);
const hash = v => createHash('sha256').update(v).digest('hex'), digest = v=>hash(JSON.stringify(v));
const key = e => (e.kind==='recovery' ? e.operation+':' : '')+e.sequence;
const picked = e => e.kind==='recovery' ? e.choice : e.decision?.resolutionEvidence?.choice ?? e.decision?.choice ?? e.choice;
const short = ref => ref?.slice(ref.indexOf(':epoch:'));
const local = path => readFileSync(new URL(path,import.meta.url));
const manifest=JSON.parse(local('series-16-manifest.json'));
const fields={Why:'reason',Check:'expectation',Observed:'result'}, coverage={};
for(const {code:game,actions,verified,comparison} of report.games) {
  const name='series-16-'+game+'-timeline.json.gz', bytes=local(name);
  assert.equal(hash(bytes),manifest.files.find(f=>f.path===name).sha256);
  const {reading:prior}=JSON.parse(gunzipSync(bytes));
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
    for(const field of ['level','command','action','completed','legacy'])assert.deepEqual(r[field],orig[field],game+n+field);
    assert.equal(r.proof.byteOffset,offset);
    assert.equal(r.proof.bytes,length);
    for(const [label,v] of [['beforeSha256',a.publicBefore],['afterSha256',a.publicAfter]]) {
      assert.equal(digest(v),r.proof[label]);
      assert.equal(r.proof[label],orig.proof[label]);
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
      if(texts[label]!==orig.candidate[label])row.changed.push(label);
      if(!value||!available||value===r.legacy[label]||(field==='result'&&!resultReady)) continue;
      row.sha256[label]=hash(value);
      row.signatures[label]=hash(JSON.stringify(['exact-field.v1',game,field,choice,clause,value,r.legacy[label]??null,
        field==='result'?returned:null],(_,v)=>typeof v==='string'&&v.startsWith(id+':epoch:')?v.slice(id.length):v));
    }
    decisions.push(row);
  }
  assert.equal(execution.size,0);
  assert.equal(decisions.length,actions);
  assert.equal(rows.length,native.actions+native.recoveries.undo+native.recoveries.reset);
  assert.equal(frames,manifest.games[game].frames);
  const moments=selectDecisiveMoments(rows,Array.from({length:native.levels},(_,i)=>({level:i+1,status:'won'})));
  const missing=moments.filter(m=>!m.hasDynamicTriplet||!m.sourceChoiceRetained||!m.priorEvidenceLinked);
  const complete=moments.length-missing.length;
  coverage[game]={series:'18',source,complete,total:moments.length,score:Math.round(50*complete/moments.length)/10,
    moments:moments.map(m=>m.id),missing:missing.map(m=>({id:m.id,triplet:m.hasDynamicTriplet,facts:m.sourceChoiceRetained,prior:m.priorEvidenceLinked}))};
  writeFileSync(join(root,game+'-fields.json'),JSON.stringify(decisions));
  console.log(game,actions,frames,complete,moments.length,coverage[game].score);
}
writeFileSync(join(root,'series-18-coverage.json'),JSON.stringify(coverage,null,2)+'\n');
