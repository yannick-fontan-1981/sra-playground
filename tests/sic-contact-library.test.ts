import assert from 'node:assert/strict';
import test from 'node:test';
import { createDim5Backend } from '../src/games/dim5/backend.ts';
import { createDim6Backend } from '../src/games/dim6/backend.ts';
import { sourceInterface } from '../scripts/sic-study-source-interface.mjs';
import { advance, confirms, readBoard } from '../src/sic/context-board.ts';
import { planStances, planSupports } from '../src/sic/context-support.ts';
import { contactLibrary, observedContact } from '../src/sic/contact-library.ts';
import { readLinks } from '../src/sic/role-links.ts';

test('equal markings with three endpoints cannot select a destination', () => {
  const q = 7;
  const tile = Array.from({ length: q * q }, (_, i) => {
    const x = i % q,
      y = Math.floor(i / q);
    return [x, y].some((v) => v === 0 || v === q - 1)
      ? 2
      : [x, y].some((v) => v === 1 || v === q - 2)
        ? 0
        : 3;
  });
  const map = new Map([
    [1, tile],
    [5, tile],
  ]);
  assert.equal(readLinks(map, q, 0, [2], {})?.exits[1], 5);
  map.set(7, tile);
  assert.equal(readLinks(map, q, 0, [2], {}), undefined);
});

test('competing actors and opposing contact witnesses cannot authorize a revision', () => {
  const rows = createDim5Backend().dispatch({ type: 'load', code: 'DIM5', level: 1 }).frame;
  const b = readBoard(rows)!;
  const n = b.positions[b.active]!;
  const move = { from: n, to: n + 1, id: 'token' };
  const classify = contactLibrary.classify.run;
  assert(!classify(b, [move, { ...move, to: n - 1, id: 'other' }]));
  const load = b.grid.roles[b.active]!.load;
  const cells = { ...b.cells, [n - 1]: load, [n + 1]: load };
  assert(
    !classify({ ...b, cells }, [move, { from: n - 1, to: n, id: 'a' }, { from: n + 1, to: n + 2, id: 'b' }]),
  );
  assert(!observedContact(b, rows, rows));
  assert.equal(b.delivery?.pulls, undefined);
});

// Interfaces known only to this test. Infer the law of contact from a
// real transition, then require every subsequent projection to agree.
for (const [code, create, variation] of [
  ['DIM5', createDim5Backend, 'palette-controls'],
  ['DIM5', createDim5Backend, 'reflection'],
  ['DIM6', createDim6Backend, 'palette-controls'],
  ['DIM6', createDim6Backend, 'reflection'],
] as const)
  test(code + ' recomposes and verifies the route under ' + variation, async () => {
    const g = sourceInterface(create(), variation);
    let frame = g.dispatch({ type: 'load', code, level: 1 }).frame;
    let b = readBoard(frame)!;
    assert(b?.delivery?.links);
    if (code === 'DIM5') {
      const next = g.dispatch({ type: 'action', actionId: variation === 'palette-controls' ? 1 : 4 });
      const result = observedContact(b, frame, next.frame);
      assert.equal(result?.contact.mode, 'pull');
      const step = { actor: b.active, axis: result!.contact.axis };
      assert(!confirms(advance(b, step)!, next.frame));
      b = advance(result!.board, step)!;
      frame = next.frame;
      assert(confirms(b, frame));
    }
    const direct = await planSupports(b, advance);
    const plan = direct?.steps ? direct : await planStances(b, advance);
    assert(plan?.steps);
    let covered = false,
      release = false,
      crossing = false,
      opened = false;
    let credit = 0;
    for (const step of plan.steps) {
      if (b.active !== step.actor) {
        frame = g.dispatch({ type: 'action', actionId: 5 }).frame;
        b = { ...b, active: step.actor };
        assert(confirms(b, frame));
      }
      let actionId = [-64, 64, -1, 1].indexOf(step.axis) + 1;
      if (variation === 'palette-controls') actionId = 5 - actionId;
      else if (actionId >= 3) actionId = 7 - actionId;
      const next = advance(b, step)!;
      const actual = g.dispatch({ type: 'action', actionId });
      const hidden = next.positions.some((n) => next.grid.roles.some((r) => r.load === next.cells[n]));
      if (hidden) covered = true;
      if (covered && !hidden) release = true;
      if (next.positions[step.actor] !== b.positions[step.actor]! + step.axis) crossing = true;
      if (next.positions.includes(next.delivery!.links!.door!)) opened = true;
      credit = actual.levelsCompleted;
      if (credit) break;
      assert(confirms(next, actual.frame));
      b = next;
    }
    assert.equal(credit, 1);
    if (code === 'DIM5') assert(crossing);
    if (code === 'DIM6') assert(covered && release && opened);
  });
