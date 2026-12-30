import test from 'node:test';
import assert from 'node:assert/strict';
import {briefing,currentTags} from '../../scripts/unified/archetype-briefing.mjs';
import {verify} from '../../scripts/unified/meaning-transfer.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Briefing uses the approved reference, every research chapter and all fourteen questions',()=>{
  const recent=currentTags();
  assert(recent.includes('U591z'));
  const file=briefing(),check=read('docs/unified/evidence/'+recent.at(-1)+'-verdict.json');
  assert(file.includes(check.source.slice(0,9)));
  assert.equal(file.match(/<details>/g).length,6);
  assert.equal(file.split('aria-label="Fonctions exécutées par question"')[1].split('<tbody>')[1].split('</tbody>')[0].match(/<tr>/g).length,14);
  assert(!file.includes('{{'));
  assert(!/<script|<iframe|http:\/\//i.test(file));
  assert(!file.includes('undefined'));
});
test('The reduced intensity is separate and controls exist for every declared presentation',()=>{
  const a=read('docs/unified/evidence/U593k-controls.json.gz');
  verify(a);
  assert.equal(a.pair,false);
  assert.equal(a.trials.length,36);
  assert.equal(a.blocked.length,0);
  assert.equal(a.contrasts.length,18);
  assert(a.contrasts.every(v=>v.same&&!v.won&&!v.paid));
  assert(a.trials.filter(t=>t.salt==='narrow').every(t=>t.openings.every(o=>o.labels<=2)));
  assert.equal(a.results.checked,3490);assert.equal(a.results.images,25982);
});
