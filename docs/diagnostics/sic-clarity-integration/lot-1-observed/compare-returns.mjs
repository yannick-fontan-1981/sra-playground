// Reproduce the archived comparison only. Fixture selection stays outside the readers.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
import { branchReturn } from './branch-return.ts';
import { contactReturn } from './contact-return.ts';
import { encounterReturn } from './encounter-return.ts';
import { exchangeReturn, trialReturn } from './exchange-return.ts';
import { pullReturn } from './pull-return.ts';
import { quotaReturn } from './quota-return.ts';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const load = path => readFileSync(new URL('../../sic-clarity-lot-1/'+path, import.meta.url));
const ledger = JSON.parse(load('bilan-21.json'));
const range = (a,b) => Array.from({length:b-a+1}, (_,i)=>a+i);
const samples = [
  ['SP80', range(1,110), ({choice,publicBefore,publicAfter}) => branchReturn(choice.facts,publicBefore,publicAfter)],
  ['SS03', [343,399,400,483,484], ({choice,publicBefore,publicAfter}) => pullReturn(choice.facts,publicBefore,publicAfter)],
  ['SS04', [130,131,363,364,438,442,443], ({choice,command,publicBefore,publicAfter}) => {
    const {before,exit,doors,pressureTarget} = choice.facts;
    return before ? exchangeReturn({before,exit,doors,pressureTarget},publicBefore,publicAfter)
      : trialReturn(command.id,publicBefore,publicAfter);
  }],
  ['SWCH', [160,162,168], ({choice,command,publicBefore,publicAfter}) => contactReturn(choice.facts,command.id,publicBefore,publicAfter)],
  ['THER', range(26,47), ({choice,command,publicBefore,publicAfter}) =>
    quotaReturn(choice.facts,[command.data.x,command.data.y],publicBefore,publicAfter)],
  ['TU93', range(178,205), ({choice,publicBefore,publicAfter},previous) =>
    encounterReturn(choice.facts.current,choice.facts.guardState.current,publicBefore,publicAfter,
      {start:previous.publicBefore,end:previous.publicAfter})]
];

function compare([game,sequences,read]) {
  const entry=ledger.games.find(g=>g.game===game);
  const sourceSha=entry.sourceSha, short=sourceSha.slice(0,8);
  const archive=load('native-'+short+'/'+game+'-source-proof.json.gz');
  const source=load('reviews-'+short+'/'+game+'-editorial-'+short+'.json');
  assert.equal(digest(archive),entry.proofSha256);
  assert.equal(digest(source),entry.reviewSha256);
  const proof=JSON.parse(gunzipSync(archive));
  assert.equal(proof.sourceSha,sourceSha);
  const results=JSON.parse(source).examples.filter(x=>x.channel==='result' && !x.operation);
  assert.equal(results.length,entry.commands);
  const rows=[];
  for (const sequence of sequences) {
    const x=proof.examples[sequence-1];
    const old=results.find(r=>r.sequence===sequence);
    assert.equal(old.sourceSha,sourceSha);
    assert.equal(x.sequence,sequence);
    assert.equal(x.choice.capturedAt.sequence,sequence-1);
    assert.equal(x.receipt.sequence,sequence);
    assert.equal(x.level,old.level);
    assert.equal(old.verdict,'rejected');
    const prior=x.choice.capturedAt.observationRef;
    const returned=x.receipt.nativeCheck.observationRef;
    for (const [ref,obs] of [[prior,x.publicBefore],[returned,x.publicAfter]]) {
      assert.ok(ref.endsWith(digest(JSON.stringify(obs.frame)).slice(0,16)));
    }
    const previous=proof.examples[sequence-2];
    const measurement=read(x,previous);
    const row={sequence,level:x.level,id:old.id,prior,returned,legacy:old.legacyText,nativeCandidate:old.composedText};
    if (measurement) {
      const {facts,clause}=measurement;
      assert.ok(isReasoningClause(clause));
      const proposed=resolutionSentence(clause);
      assert.ok(proposed && proposed.endsWith('.'));
      assert.doesNotMatch(proposed,/\b(?:NaN|null|undefined)\b|\s{2}|\s[.,]/);
      if (facts.vacated) {
        assert.equal(previous.receipt.nativeCheck.observationRef,prior);
        assert.equal(previous.sequence,sequence-1);
        row.contactObservation=previous.choice.capturedAt.observationRef;
        assert.ok(row.contactObservation.endsWith(digest(JSON.stringify(previous.publicBefore.frame)).slice(0,16)));
      }
      rows.push({...row,measuredFactsSha256:digest(JSON.stringify(facts)),
        clauseSha256:digest(JSON.stringify(clause)),proposed,proposedSha256:digest(proposed)});
    } else rows.push({...row,proposed:null});
  }
  return {game,sourceSha,proofSha256:entry.proofSha256,reviewSha256:entry.reviewSha256,rows};
}
const games=samples.map(compare);
const all=games.flatMap(x=>x.rows);
const abstentions=all.filter(r=>!r.proposed);
assert.equal(new Set(all.map(x=>x.id)).size,all.length);
assert.deepEqual(abstentions.map(x=>x.sequence),range(35,53));
assert.deepEqual(games[0].rows.filter(r=>!r.proposed),abstentions);
console.log(JSON.stringify({scope:'archived_observations_only',nativeReplay:false,
  proposed:all.length-abstentions.length, abstained:abstentions.length, games},null,2));
