import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { readAuditJournal } from '../../../scripts/sic-choice-rationale-audit.mjs';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';
import * as viewer from '../../../src/sic/resolution-explanation-migration.ts';
const hash = x => createHash('sha256').update(x).digest('hex');
const digest = x => hash(JSON.stringify(x));
const read = name => readFileSync(new URL(name, import.meta.url));
const manifest = JSON.parse(read('series-16-manifest.json'));
const short = ref => ref?.slice(ref.indexOf(':epoch:'));
const fields = { Why:'reason', Check:'expectation', Observed:'result' };
const selected = { SS01:[37,41,56,376,434,438,439,440], SS05:[90,139,140] };
function old(name) {
  const bytes = read(name);
  assert.equal(hash(bytes), manifest.files.find(x=>x.path===name).sha256);
  return JSON.parse(gunzipSync(bytes));
}
export function verify(output, report) {
  const results = [];
  for (const code of Object.keys(selected)) {
    const reference = old('series-16-'+code+'-timeline.json.gz').reading;
    const receipt = JSON.parse(readFileSync(join(output,code,'native.jsonl')));
    const stats = {code, trace:receipt.trace, actions:receipt.actions, recoveries:receipt.recoveries,
      levels:receipt.levelStats.map(l=>[l.actions,l.scoredMs,l.budget.actions,l.budget.activeTimeMs]),
      changed:[0,0,0], frames:0, verifiedLinks:0 };
    const timeline = readFileSync(join(output,code,'chronological-reading.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));
    assert.equal(timeline.length, reference.length);
    const knownEvidence = new Set(), actions = new Map(), focus = [];
    for(const {event: row, error} of readAuditJournal(join(output,code,'native.jsonl.audit.jsonl'))) {
      assert.ok(!error);
      if(row.kind!=='action') continue;
      const n = row.sequence, r=timeline[n-1], orig=reference[n-1], step=row.summary;
      actions.set(n,row.level);
      for(const key of ['action','command','level','completed','legacy'])assert.deepEqual(r[key],orig[key],code+n+key);
      for(const key of ['beforeSha256','afterSha256'])assert.equal(r.proof[key],orig.proof[key],code+n+key);
      assert.equal(digest(row.publicBefore),r.proof.beforeSha256);
      assert.equal(digest(row.publicAfter),r.proof.afterSha256);
      assert.equal(digest(step),r.proof.summarySha256);
      stats.frames+=row.publicAfter.frames.length;
      Object.keys(fields).forEach((f,i)=>stats.changed[i]+=Number(orig.candidate[f]!==r.candidate[f]));
      if(step.choice && step.decisionBoard) knownEvidence.add(step.choice.capturedAt.observationRef);
      if(step.reasoning?.evidenceRef)knownEvidence.add(step.reasoning.evidenceRef);
      for(const e of step.recoveryEvents??[])if(e.choice&&e.board)knownEvidence.add(e.choice.capturedAt.observationRef);
      for(const e of [...step.evidence??[],...step.recoveryEvents?.flatMap(e=>e.evidence??[])??[]])
        if(e.observationRef&&actions.get(e.beforeAction??e.action)===e.level) knownEvidence.add(e.observationRef);
      if(!selected[code].includes(n))continue;
      const prior = old('series-16-'+code+'-'+Math.ceil(n/12)+'.json.gz').find(p=>p.action===n);
      assert.deepEqual(row.publicBefore,prior.before);
      assert.deepEqual(row.publicAfter,prior.after);
      const choice=step.choice, returnedRef=step.reasoning.evidenceRef, pre=choice.capturedAt;
      assert.ok(step.decisionBoard && step.proof);
      assert.deepEqual(choice,row.decision.resolutionEvidence.choice);
      assert.equal(pre.sequence,n-1);
      assert.equal(pre.observationRef,row.decisionRef);
      assert.equal(short(row.decisionRef),short(orig.decisionRef));
      assert.equal(returnedRef,row.receipt.nativeCheck.observationRef);
      assert.equal(short(returnedRef),short(prior.receipt.nativeCheck.observationRef));
      assert.ok(returnedRef.endsWith(':frame:'+digest(row.publicAfter.frame).slice(0,16)));
      assert.ok(pre.observationRef.endsWith(':frame:'+digest(row.publicBefore.frame).slice(0,16)));
      const links = [...new Set([pre.observationRef,...choice.evidence,...(choice.continuation?[choice.continuation.observationRef]:[])])];
      const revision = s=>Number(s.match(/:revision:(\d+):/)[1]);
      for(const link of links) {
        assert.ok(knownEvidence.has(link)&&revision(link)<=revision(pre.observationRef),code+n+link);
        assert.ok(link.startsWith(row.receipt.sessionId+':epoch:'));
        stats.verifiedLinks++;
      }
      assert.equal(revision(returnedRef),revision(pre.observationRef)+1);
      const record={game:code,action:n,level:row.level,text:{},signatures:{},status:{},criteria:choice.criterion,
        decision:short(pre.observationRef),links:links.map(short),returned:short(returnedRef),proof:r.proof};
      for(const [label,field] of Object.entries(fields)) {
        const clause=field==='reason'?step.reasoning.why:field==='expectation'?step.reasoning.expected:resultClauses(step).find(Boolean);
        const input={field,clause,choice,gameCode:code,palette:row.publicBefore.palette,knownEvidence,returnedRef,legacy:r.legacy[label]};
        const text=resolutionSentence(clause,input.palette,choice);
        record.text[label]=text;
        const id=row.receipt.sessionId;
        const encoded=JSON.stringify(['exact-field.v1',code,field,choice,clause,text,input.legacy??null,field==='result'?returnedRef:null],
          (k,v)=>typeof v==='string'&&v.startsWith(id+':epoch:')?v.slice(id.length):v);
        record.signatures[label]=hash(encoded);
        if(viewer.exactFieldDigest) {
          assert.equal(viewer.exactFieldDigest(input),record.signatures[label],code+n+field);
          const actual=viewer.explanationPresentation(input);
          record.status[label]=actual.status;
          if(actual.status==='composed_qualified') {
            assert.equal(actual.text,text);
            const missing=new Set(knownEvidence);
            missing.delete(field==='result'?returnedRef:pre.observationRef);
            assert.notEqual(viewer.explanationPresentation({...input,knownEvidence:missing}).status,'composed_qualified');
          }
        }
      }
      focus.push(record);
      console.log('S17_COMPARE '+JSON.stringify(record));
    }
    assert.equal(stats.frames,manifest.games[code].frames);
    assert.deepEqual(focus.map(x=>x.action),selected[code]);
    console.log('S17_STATS '+JSON.stringify(stats));
    results.push({stats,focus});
  }
  writeFileSync(join(output,'series-17.json'),JSON.stringify({source:report.sourceSha,results},null,2));
}
