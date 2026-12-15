import test from 'node:test';
import assert from 'node:assert/strict';
import {
  oppositeTest,
  checkRestoration,
  mayUseTest,
  checkWitness,
} from '../src/sic/inner-voice-restoration.ts';
import { observeRestoration } from '../src/sic/observed-restoration.ts';

const initial = { actor: 'a', cargo: 'west' },
  end = { actor: 'b', cargo: 'east' };
const plan = oppositeTest('o1', 'o2', 'right', 'left', ['left'], initial, end)!;

test('C17 needs the transition and the opposite currently available, P04 requires the right scope', () => {
  assert.equal(oppositeTest('o1', 'o2', 'right', 'left', ['right'], initial, end), undefined);
  assert.equal(oppositeTest('o2', 'o2', 'right', 'left', ['left'], initial, end), undefined);
  assert.equal(oppositeTest('o1', 'o2', 'right', 'right', ['right'], initial, end), undefined);
  const check = (actual: Record<string, string | null> | null, enabled: boolean | null) =>
    checkRestoration(plan, 'o2', 'left', 'o3', actual, enabled);
  const returned = check({ ...end, actor: 'a' }, true);
  assert.deepEqual(returned.changed, ['cargo']);
  assert.equal(returned.status, 'incompatible');
  assert.equal(check({ actor: 'a' }, true).status, 'unknown');
  assert.equal(check({ ...initial, clock: 'later' }, true).status, 'ready');
  assert.equal(check(initial, false).status, 'incompatible');
  assert.equal(check(initial, null).status, 'unknown');
  assert.equal(check(null, true).status, 'unknown');
  assert.equal(checkRestoration(plan, 'o1', 'left', 'o3', initial, true).status, 'untested');
  assert.equal(checkRestoration(plan, 'o2', 'left', 'o2', initial, true).status, 'untested');
  assert.equal(checkRestoration(plan, 'o2', 'other', 'o3', initial, true).status, 'untested');
});
test('A returned arrangement still needs the working witness and a fresh observation', () => {
  const ready = { plan, at: 'o3' };
  assert.ok(mayUseTest(ready, 'o3', initial, ['right']));
  assert.ok(!mayUseTest(ready, 'o3', initial, ['left']));
  assert.ok(!mayUseTest(ready, 'o4', initial, ['right']));
  assert.ok(!mayUseTest(ready, 'o3', end, ['right']));
  assert.equal(checkWitness(ready, 'o3', 'right', 'o4', end).status, 'restored');
  assert.equal(checkWitness(ready, 'o3', 'right', 'o4', initial).status, 'incompatible');
  assert.equal(checkWitness(ready, 'o3', 'right', 'o4', null).status, 'unknown');
  assert.equal(checkWitness(ready, 'o3', 'left', 'o4', end).status, 'untested');
  assert.equal(checkWitness(ready, 'o3', 'right', 'o3', end).status, 'untested');
  const stationary = { ...ready, plan: { ...plan, effect: initial } };
  assert.equal(checkWitness(stationary, 'o3', 'right', 'o4', initial).status, 'unknown');
});
for (const [a, b] of [
  ['ACTION2', 'ACTION1'],
  ['ACTION3', 'ACTION4'],
  ['ACTION4', 'ACTION3'],
]) {
  test('C17 and P04 keep repeated and reversed roles distinct for ' + a, () => {
    const at = (n: number, frame: string, buttons: string[] = [a!, b!]) => ({
      observation_ref: 'ref' + n,
      frame_hash: frame,
      level_epoch: 4,
      available_action_refs: buttons,
    });
    const base = at(1, 'L'),
      next = at(2, 'R'),
      again = at(3, 'L', [b!, a!]),
      final = at(4, 'R');
    const changed = observeRestoration(undefined, base, a!, next);
    assert.equal(changed?.proposal?.action, b);
    assert.equal(observeRestoration(undefined, base, a!, at(2, 'R', [a!])), undefined);
    const inverse = observeRestoration(changed, next, b!, again);
    assert.equal(inverse?.check?.status, 'ready');
    assert.equal(inverse?.receipt, undefined);
    const tested = observeRestoration(inverse, again, a!, final);
    assert.equal(tested?.receipt?.status, 'restored');
    assert.equal(tested?.check?.status, 'ready');
    assert.equal(observeRestoration(inverse, again, a!, { ...final, level_epoch: 5 }), undefined);
    assert.equal(observeRestoration(inverse, again, a!, at(4, 'L'))?.receipt?.status, 'incompatible');
    assert.equal(observeRestoration(inverse, again, b!, final)?.receipt?.status, 'untested');
    assert.equal(observeRestoration(changed, next, b!, at(3, 'L', [b!]))?.check?.status, 'incompatible');
  });
}
