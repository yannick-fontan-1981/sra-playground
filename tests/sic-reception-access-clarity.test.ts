import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { supportChoiceRationale } from '../src/sic/choice-reception-access-rationale.ts';
import { createSicReceptionAccess } from '../src/sic/reception-access.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/sic-series-03-choice-facts.json', import.meta.url), 'utf8'));
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.game === 'FOGW' && entry.sequence === sequence);
const compose = (entry: any, changes = {}) => {
  const raw = supportChoiceRationale({ ...entry.rawChoice.facts, ...changes }, entry.rawChoice.evidence);
  return { raw, why: renderSentence(raw.clause, entry.palette), check: renderSentence(raw.expected!, entry.palette) };
};

test('the actual contact chain names the enclosed mark separately from the later landing support', () => {
  for (const sequence of [44, 45, 46]) {
    const entry = row(sequence), result = compose(entry), [x, y] = entry.rawChoice.facts.target;
    assert.match(result.why, new RegExp(`enclosed mark at pixel \\(${x+1}, ${y+1}\\)`));
    assert.match(result.why, /candidate support/);
    assert.doesNotMatch(result.why, new RegExp(`support at pixel \\(${x+1}, ${y+1}\\)`));
    const [nx, ny] = entry.rawChoice.facts.to;
    assert.ok(result.check.includes(`to pixel (${nx+1}, ${ny+1})`));
    if (sequence > 44) assert.match(result.check, /mark.*moves or a candidate support changes to the blue color/);
  }
  const route = compose(row(47));
  assert.match(route.why, /blue support at pixel \(51, 11\).*matched.*check whether.*receives/i);
  assert.doesNotMatch(route.why, /received/);
});

test('the actual waiting and holding commands preserve distinct purposes and checks', () => {
  const waiting = compose(row(58)), moving = compose(row(58), { to: [46, 38] });
  assert.match(waiting.why, /stays at pixel \(47, 43\) to change the timing of the arrival/);
  assert.match(waiting.check, /stays at pixel \(47, 43\)/);
  assert.doesNotMatch(moving.why, /stays|timing/);
  assert.match(moving.check, /from pixel \(47, 43\) to pixel \(47, 39\)/);
  const hold = compose(row(70));
  assert.match(hold.why, /occupies the blue support at pixel \(51, 11\)/);
  assert.match(hold.check, /moving piece approaches the blue support at pixel \(51, 11\)/);
  assert.doesNotMatch(hold.check, /request changes/);
  assert.doesNotMatch(hold.why + hold.check, /received|arrived|completed/);
  const oldTiming = compose(row(70), { timing: { tick: 16, activation: 3, excluded: [{ tick: 5, site: [46, 34] }] } });
  assert.equal(oldTiming.why, hold.why, 'holding returns before the route search; old exclusions cannot explain this command');
});

test('the retained public restored-start fixture keeps actions and binds only the timing exclusions used by its activation', async () => {
  const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-reception-activation-public.json.gz', import.meta.url))).toString());
  const propose = async (memory: any) => {
    const family = createSicReceptionAccess(); family.restore(memory);
    return (await family.propose(fixture.observation, fixture.rows, [], 35))! as any;
  };
  const original = await propose(fixture.family);
  assert.equal(original.step.stage, 'approach');
  assert.deepEqual(original.steps[0].resolutionExplanation.choice.facts.timing.excluded, []);
  const changed = structuredClone(fixture.family);
  // Counterfactual retained failure: the site/time is blocked in this activation.
  // Its evidence is the existing pre-command public return, never a future frame.
  changed.activation.failures.push({ activation: 0, tick: 1, site: '38,42', observationRef: fixture.observation.observation_ref });
  const revised = await propose(changed), choice = revised.steps[0].resolutionExplanation.choice;
  assert.notDeepEqual(revised.actions, original.actions, 'excluding the selected next crossing must alter the route');
  assert.deepEqual(choice.facts.timing.excluded, [{ tick: 1, site: [38, 42], evidence: fixture.observation.observation_ref }]);
  assert.ok(choice.evidence.includes(fixture.observation.observation_ref));
  assert.match(renderSentence(choice.clause, fixture.observation.palette), /avoids the timing of the earlier crossing at pixel \(39, 43\)/);
  changed.activation.failures.at(-1).activation = 99;
  const foreignActivation = await propose(changed);
  assert.deepEqual(foreignActivation.actions, original.actions);
  assert.deepEqual(foreignActivation.steps[0].resolutionExplanation.choice.facts.timing.excluded, []);
  assert.doesNotMatch(renderSentence(foreignActivation.steps[0].resolutionExplanation.choice.clause, fixture.observation.palette), /avoids the timing/);
});
