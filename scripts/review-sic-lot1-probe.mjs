// Keep evidence chronological. A new signature has no effect until separately
// reviewed, committed and reproduced in the ordinary browser.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { applyReading } from '../src/sic-lot-1-projection.ts';
import { captureReading, ordinaryPresentation, trialCandidate } from '../src/sic/decision-reading.ts';
import { resultClauses } from '../src/sic/resolution-language-en.ts';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';

import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { selectorChoice } from '../src/sic/selector-evidence.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';

// Regenerate only the two producers that evolved since the retained native run.
// Facts, ordering, landmarks and the original decision image precede the command.
function live(c,before,palette) {
  if (!c) return c;
  const at=c.capturedAt,f=c.facts;
  let produced;
  if (c.criterion.startsWith('input.')) {
    const q=f.comparison, candidates=new Map();
    if (f.target) candidates.set(q.probe,f.target);
    if (f.peer) candidates.set(q.alternative,f.peer);
    produced=inputChoiceRationale(q,f.depth,f.previousChange,candidates,c.evidence,'current',palette,before);
  } else if (c.criterion==='prepared.recheck_witnessed_preview') {
    const p={...f.preview,gesture:{op:f.preview.command},before:at.observationRef};
    produced=selectorChoice(preparedChoiceRationale({...f,witnessedPreview:p},0,c.evidence,undefined,before),before,at.observationRef);
  } else return c;
  const captured=captureChoiceRationale(produced,at,c.continuation);
  assert.ok(captured);
  assert.deepEqual(captured.evidence,c.evidence);
  assert.equal(captured.criterion,c.criterion);
  return captured;
}

const dir = process.argv[2];
const base = 'public/sic-lot-1-review/campaign-2/';
const hash = data => createHash('sha256').update(data).digest('hex');
const load = path => JSON.parse(readFileSync(path));
const unpack = path => gunzipSync(readFileSync(base + path + '.json.gz'));
const fields = ['reason','expectation','result'];
const reviewed = load('src/sic/probe-reading-reviews.json');
const used = new Set(), rows = [];
assert.deepEqual([...new Set(reviewed)].sort(), reviewed);
for (const [gameCode,expected] of Object.entries({REGN:[130,131,125]})) {
  const raw = unpack('viewer/' + gameCode.toLowerCase()), v = JSON.parse(raw);
  const patch = unpack('tenth/' + gameCode), seal = JSON.parse(patch);
  assert.equal(hash(patch), load('src/sic-lot-1-tenth-seals.json')[gameCode]);
  const review = applyReading(v,seal,hash(raw),'tenth');
  const file = readFileSync(base + v.artifacts.proof);
  assert.equal(hash(file),seal.proofSha256);
  const proof = JSON.parse(gunzipSync(file));
  assert.equal(proof.sourceSha,v.sourceSha);
  assert.ok(v.routeVerified && !proof.sourceDirty && proof.replay.startLevel===1 && proof.replay.workers===1);
  const classes = {}, outcomes = [];
  const knownEvidence = new Set(), before = [0,0,0], after = [0,0,0], candidates = [0,0,0];
  for (const step of v.levels.flatMap(l=>l.timeline)) {
    const action=step.action, i=action-1, x=proof.examples[i], choice=live(step.choice,x.publicBefore.frame,v.palette);
    assert.equal(x.sequence,action);
    assert.deepEqual(x.command,v.actions[i].command);
    assert.deepEqual(x.publicBefore.frame,v.actions[i].before);
    assert.deepEqual(x.publicAfter.frame,v.actions[i].after);
    if (choice) assert.ok(x.machineChecks.capturedBeforeCommand && x.machineChecks.evidenceAvailableBeforeCommand);
    assert.deepEqual(x.choice??null,step.choice??null);
    assert.equal(!!step.decisionBoard,!!choice);
    if (choice && process.env.C13_CHECK) assert.equal(JSON.stringify(choice??null),JSON.stringify(load(process.env.C13_CHECK)[i]?.choice??null),'live '+action);
    if (choice) knownEvidence.add(choice.capturedAt.observationRef);
    const intent = captureReading(choice,x.receipt,x.publicBefore.frame);
    const full = captureReading(choice,x.receipt,x.publicBefore.frame,x.publicAfter.frame,x.publicAfter.frames);
    assert.equal(intent?.fields.result,undefined);
    assert.equal(intent?.trial?.result,undefined);
    assert.equal(captureReading(choice,{...x.receipt,sequence:action+1},x.publicBefore.frame),undefined);
    for (const [j,field] of fields.entries()) {
      const legacy = [step.rationale,step.expected,step.result][j];
      const returnedRef = j===2 ? step.reasoning?.evidenceRef : undefined;
      if (returnedRef) knownEvidence.add(returnedRef);
      const clauses = j===0 ? [step.reasoning?.why] : j===1 ? [step.reasoning?.expected] :
        [...(step.controlHoldingClaim?[controlHoldingClause(step.controlHoldingClaim)]:[]),...resultClauses(step)];
      const inputs = (clauses.length ? clauses : [undefined]).map(clause=>({gameCode,clause,choice,knownEvidence,
        field,legacy,palette:v.palette,returnedRef,projectedPaths:j===1 ? step.projectedPaths : undefined}));
      const show = r => {
        const items = inputs.map(input=>ordinaryPresentation(input,r));
        return items.find(p=>p.status==='composed_qualified') ?? items[0];
      };
      const current=show(full), old=show(full && {...full,trial:undefined});
      assert.notEqual(old.status,'absent');
      if (old.status==='composed_qualified') { assert.deepEqual(current,old); continue; }
      before[j]++;
      const group=choice?.criterion+(choice?.facts.depth>0 ? '.route' : '');
      (classes[group] ??= [0,0,0])[j]++;
      outcomes.push({action,field,group,legacy,display:current.text});
      const candidate=trialCandidate(inputs[0],j===2 ? full : intent);
      if (j<2) assert.deepEqual(candidate,trialCandidate(inputs[0],full));
      const reviewedField = review.actions[i].fields[field];
      assert.equal(reviewedField.verdict,'approved');
      if (candidate) {
        assert.notEqual(candidate.text,legacy);
        assert.equal(trialCandidate({...inputs[0],knownEvidence:new Set()},full),undefined);
        if(j===2) assert.equal(trialCandidate({...inputs[0],returnedRef:undefined},full),undefined);
        candidates[j]++;
        const evidence={gameCode,action,field,...candidate,legacy,c10:reviewedField.candidate};
        rows.push(evidence);

      }
      if (current.status==='composed_qualified') {
        assert.ok(candidate && reviewed.includes(candidate.digest));
        assert.equal(current.variant,'reading-'+candidate.digest);
        assert.equal(current.text,candidate.text);
        used.add(candidate.digest);
      } else { assert.deepEqual(current,old); after[j]++; }
    }
  }
  // C10 retained forms can differ from the current L1 presentation.
  assert.deepEqual(before,expected);
  console.log('FOCUS '+JSON.stringify({gameCode,before,candidates,after,classes}));
  writeFileSync(join(dir,'probe-audit.json'),JSON.stringify({gameCode,before,candidates,after,classes,outcomes},null,2)+'\n');
}
assert.deepEqual([...used].sort(),reviewed);
writeFileSync(join(dir,'probe-proposals.json'),JSON.stringify(rows,null,2)+'\n');
