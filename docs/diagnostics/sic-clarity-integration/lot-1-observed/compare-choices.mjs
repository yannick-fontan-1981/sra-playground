// Fixture boundaries for two proposed Why changes. Never expose a returned frame to either choice producer.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
import { quotaChoice } from './quota-choice.ts';
import { encounterChoice } from './encounter-choice.ts';

const hash = data => createHash('sha256').update(data).digest('hex');
const load = path => readFileSync(new URL('../../sic-clarity-lot-1/'+path, import.meta.url));
const ledger = JSON.parse(load('bilan-21.json'));
const fixtures = [
  ['THER', 26, 47, ({facts,command,frame}) => quotaChoice(facts,[command.data.x,command.data.y],frame)],
  ['TU93', 178, 205, ({facts,evidence,prior}) => encounterChoice(facts,evidence,prior)]
];
function compare([game,first,last,read]) {
  const entry=ledger.games.find(g=>g.game===game), sourceSha=entry.sourceSha, short=sourceSha.slice(0,8);
  const zip=load('native-'+short+'/'+game+'-source-proof.json.gz');
  const catalog=load('reviews-'+short+'/'+game+'-editorial-'+short+'.json');
  assert.equal(hash(zip),entry.proofSha256);
  assert.equal(hash(catalog),entry.reviewSha256);
  const proof=JSON.parse(gunzipSync(zip));
  assert.equal(proof.sourceSha,sourceSha);
  const why=JSON.parse(catalog).examples.filter(x=>x.channel==='reason' && !x.operation);
  const rows=[], outside=[];
  for (let sequence=first;sequence<=last;sequence++) {
    const {choice,command,publicBefore,level,machineChecks}=proof.examples[sequence-1];
    const {facts,evidence,capturedAt,criterion}=choice;
    const frame=publicBefore.frame, prior=capturedAt.observationRef;
    assert.ok(machineChecks.capturedBeforeCommand && machineChecks.evidenceAvailableBeforeCommand);
    assert.equal(capturedAt.sequence,sequence-1);
    assert.ok(prior.endsWith(hash(JSON.stringify(frame)).slice(0,16)));
    const candidate=read({facts,evidence,prior,command,frame});
    if (!candidate) { outside.push(sequence); continue; }
    assert.ok(isReasoningClause(candidate.clause));
    const proposed=resolutionSentence(candidate.clause);
    const old=why.find(x=>x.sequence===sequence);
    assert.equal(old.sourceSha,sourceSha);
    assert.equal(old.level,level);
    assert.equal(old.verdict,'rejected');
    assert.ok(proposed && proposed.endsWith('.'));
    assert.doesNotMatch(proposed,/\b(?:NaN|null|undefined)\b|\s{2}|\s[.,]/);
    const jsonHash=value=>hash(JSON.stringify(value));
    rows.push({sequence,level,id:old.id,criterion,prior,command,capturedFactsSha256:jsonHash(facts),
      evidenceSha256:jsonHash(evidence),legacy:old.legacyText,nativeCandidate:old.composedText,
      proposedFactsSha256:jsonHash(candidate.facts),clauseSha256:jsonHash(candidate.clause),proposed,proposedSha256:hash(proposed)});
  }
  return {game,sourceSha,proofSha256:entry.proofSha256,reviewSha256:entry.reviewSha256,outside,rows};
}
const games=fixtures.map(compare);
assert.equal(games[0].rows.length,22);
assert.deepEqual(games[1].rows.map(x=>x.sequence),[205]);
console.log(JSON.stringify({scope:'archived_choices_only',nativeReplay:false,proposed:23,games},null,2));
