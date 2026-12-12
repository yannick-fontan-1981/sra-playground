// Compare the same three fields as the public viewer, including historical variants.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readAuditJournal } from '../../../scripts/sic-choice-rationale-audit.mjs';
import { choiceClauseShapeSha256 } from '../../../scripts/sic-choice-rationale-review.mjs';
import { selectDecisiveMoments } from '../../../scripts/sic-explainability-rating.mjs';
import { variants, evidenceOf } from '../../../scripts/build-sic-exact-field-reviews.mjs';
import { resolutionSentence } from '../../../src/sic/resolution-language-en.ts';
import { exactFieldDigest, explanationPresentation } from '../../../src/sic/resolution-explanation-migration.ts';
export function inspect(root, game, receipt, reading) {
  const baseline = JSON.parse(readFileSync(new URL('series-24-baseline.json',import.meta.url)))[game];
  const config = JSON.parse(readFileSync(new URL('series-24-panel.json',import.meta.url)));
  const known = new Set(), levels = new Map(), executed = new Map(), rows = [], fields = [];
  const journal = name => readAuditJournal(join(root, 'native.jsonl.' + name + '.jsonl'));
  const pick = e => e.decision?.resolutionEvidence?.choice ?? e.decision?.choice ?? e.choice ?? e.rawChoice ?? null;
  assert.deepEqual(receipt.recoveries, { reset: 0, undo: 0 });
  for (const {event:e,error} of journal('audit-events')) {
    assert.ok(!error);
    if (e.kind !== 'executed') continue;
    const c = pick(e);
    const refs = [...new Set([...(c?.evidence ?? []), c?.continuation?.observationRef].filter(Boolean))];
    executed.set(e.sequence, {choice:c, known:refs.filter(s=>e.knownEvidence?.includes(s))});
  }
  for (const {event:e,error} of journal('audit')) {
    assert.ok(!error);
    if (e.kind !== 'action') continue;
    const n=e.sequence, s=e.summary, c=pick(e), r=reading[n-1], event=executed.get(n);
    assert.equal(n, fields.length+1);
    assert.deepEqual(event.choice,c);
    executed.delete(n);
    levels.set(n,e.level);
    evidenceOf(s,known,levels);
    const row={action:n, level:e.level, channels:{}}, structured={};
    const sample=[game,n,e.level,r.criterion];
    for (const [label,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})) {
      const inputs=variants(s,game,e.publicBefore.palette,known,field);
      const channel=inputs.map(input=>{
        const text=resolutionSentence(input.clause,input.palette,input.choice) ?? null;
        const display=explanationPresentation(input);
        const signature=exactFieldDigest(input);
        if (signature) {
          const deprived=new Set(known);
          assert.ok(deprived.delete(field==='result'?input.returnedRef:input.choice.capturedAt.observationRef));
          assert.equal(exactFieldDigest({...input,knownEvidence:deprived}),undefined);
        }
        return {text,signature,status:display.status,variant:display.variant};
      });
      row.channels[label]=channel;
      structured[field]={structured:r.candidate[label]};
      const first=channel.find(x=>x.status==='composed_qualified')??channel[0];
      sample.push([r.legacy[label],first?.text,first?.status,first?.signature]);
    }
    if (process.env.SIC_LOG_FIELDS === '1') console.log('S24_FIELD '+JSON.stringify(sample));
    fields.push(row);
    rows.push({game,kind:e.kind,level:e.level,sequence:n,criterion:c?.criterion,
      clauseShapeSha256:c?.clause && choiceClauseShapeSha256(c.clause),
      choice:c&&{facts:!!c.facts,clause:!!c.clause},knownCitedEvidence:event.known,
      summary:{check:s.check},fields:structured});
  }
  assert.equal(executed.size,0);
  assert.equal(fields.length,receipt.actions);
  const moments=selectDecisiveMoments(rows,receipt.levelStats.map((_,i)=>({level:i+1,status:'won'})));
  const complete=moments.filter(m=>m.hasDynamicTriplet&&m.sourceChoiceRetained&&m.priorEvidenceLinked).length;
  console.log('S24_COUNTS '+JSON.stringify({game,complete,total:moments.length,actions:receipt.actions,
    levels:receipt.levels,resumes:receipt.resumes,wallMs:receipt.wallMs,trace:receipt.trace}));
  const retained = {};
  const observations = reading.map(r=>r.proof.beforeSha256+r.proof.afterSha256).join('');
  assert.equal(createHash('sha256').update(observations).digest('hex'),baseline.observations,game+' public frames');
  if (config.phase === 'strict') {
    for (const [key,expected] of Object.entries(baseline).filter(([k])=>['actions','levels','resumes','trace'].includes(k)))
      assert.equal(receipt[key],expected,game+' '+key);
    for (const [label,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})) {
      const actual = fields.filter(row=>row.channels[label].some(c=>c.status==='composed_qualified')).map(row=>row.action);
      const lost = baseline.fields[label].white.filter(n=>!actual.includes(n));
      assert.deepEqual(lost,[],game+' lost '+label);
      retained[label]={prior:baseline.fields[label].white.length,white:actual.length,orange:fields.length-actual.length,lost};
    }
    const review = JSON.parse(readFileSync(new URL('series-24-panel-review.json',import.meta.url)));
    for (const r of review.decisions.filter(r=>r.game===game&&r.approved)) {
      const channel=fields[r.action-1].channels[r.channel];
      assert.ok(channel.some(v=>v.signature===r.signature&&v.text===r.text&&v.status==='composed_qualified'),game+r.action+r.channel);
    }
  }
  writeFileSync(join(root,'panel.json'),JSON.stringify({game,source:receipt.sourceSha,complete,total:moments.length,moments,fields,retained}));
}
