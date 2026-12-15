import test from 'node:test';
import assert from 'node:assert/strict';
import { explainCooperation, reuseCooperation, type RoleScene } from '../src/sic/inner-voice-cooperation.ts';
import { locateStencil, type Surface } from '../src/sic/handle-observations.ts';
import { minimumAssignment } from '../src/sic/minimum-assignment.ts';

const source: RoleScene = {
  subject: 'column',
  ref: 'before',
  slots: [
    { id: 'top', role: 'in', source: 'push' },
    { id: 'bottom', role: 'out', source: 'pull' },
    { id: 'flank', role: 'side', source: 'slide' },
  ],
  opposed: [['top', 'bottom']],
};
const assigned = source.slots.map(({ id }, i) => ({ actor: String(i), slot: id }));
const learned = explainCooperation(source, assigned, 'after')!;
test('a shared return requires a different actor for each role', () => {
  assert.equal(explainCooperation(source, assigned.slice(1), 'after'), undefined);
  assert.equal(
    explainCooperation(
      source,
      assigned.map((p) => ({ ...p, actor: 'single' })),
      'after',
    ),
    undefined,
  );
  assert.equal(explainCooperation(source, assigned, 'before'), undefined);
  assert.ok(learned);
  assert.ok(!JSON.stringify(learned.schema.goal).includes(source.subject));
});
for (const [i, names] of [
  ['left', 'right', 'south'],
  ['right', 'left', 'north'],
].entries()) {
  const target: RoleScene = {
    subject: 'item' + i,
    ref: 'later' + i,
    slots: source.slots.map((s, k) => ({ ...s, id: names[k]!, source: 'measured' + k })).reverse(),
    opposed: [[names[1]!, names[0]!]],
  };
  test('the explanation binds roles after exchanging names, orientation and actors ' + i, () => {
    const applied = reuseCooperation([learned], target);
    assert.equal(applied?.count, 3);
    for (const fact of ['before', 'after', 'push', 'slide', 'pull', 'measured1', target.ref]) {
      assert.ok(applied?.proofs.includes(fact));
      assert.equal(reuseCooperation([learned], target, [fact]), undefined);
    }
    assert.equal(reuseCooperation([learned], { ...target, opposed: [] }), undefined);
    const altered = structuredClone(target);
    altered.slots[0]!.role = 'in';
    assert.equal(reuseCooperation([learned], altered), undefined);
    const duplicate = structuredClone(target);
    duplicate.slots[0]!.id = duplicate.slots[1]!.id;
    assert.equal(reuseCooperation([learned], duplicate), undefined);
  });
  test('a stationary and a carried stencil imply different explanations ' + i, () => {
    const pitch = i ? 7 : 5,
      colour = i ? 8 : 3,
      ground = i ? 5 : 1,
      mark = i ? 1 : 7;
    const grid = { x: i + 1, y: 2 - i, cols: 6, rows: 6, pitch, floor: 0 };
    const from = 2 + 64 * 2,
      to = from + (i ? -64 : 1);
    const mask = Array.from({ length: pitch * pitch }, (_, k) =>
      k === pitch + 1 || k === pitch * (i + 2) + 2 ? mark : ground,
    );
    const layer: Surface = {
      mask,
      at: from,
      concealed: colour,
      pattern: mask.map((p) => +(p === mark)).join(''),
    };
    const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
    const paint = (at: number, ink: number, stencil: boolean) =>
      mask.forEach((c, n) => {
        rows[grid.y + (at >> 6) * pitch + Math.floor(n / pitch)]![grid.x + (at % 64) * pitch + (n % pitch)] =
          stencil && c === mark ? mark : ink;
      });
    paint(from, ground, true);
    paint(to, colour, false);
    assert.equal(locateStencil(rows, grid, layer, from, to), 'fixed');
    paint(to, colour, true);
    assert.equal(locateStencil(rows, grid, layer, from, to), undefined);
    paint(from, ground, false);
    assert.equal(locateStencil(rows, grid, layer, from, to), 'carried');
    paint(to, colour, false);
    assert.equal(locateStencil(rows, grid, layer, from, to), undefined);
  });
}
test('shared assignment agrees with enumeration on all square compatibility graphs up to four', () => {
  let count = 0;
  for (let size = 1; size <= 4; size++) {
    const positions = Array.from({ length: size }, (_, n) => n);
    for (let mask = 0; mask < 2 ** (size * size); mask++) {
      function solve(i: number, used: number): boolean {
        return (
          i === size ||
          positions.some(
            (n) => !(used & (1 << n)) && mask & (1 << (i * size + n)) && solve(i + 1, used | (1 << n)),
          )
        );
      }
      const targets = positions.map(
        (i) => new Map(positions.filter((n) => mask & (1 << (i * size + n))).map((n) => [n, 0])),
      );
      assert.equal(Number.isFinite(minimumAssignment(positions, targets)), solve(0, 0));
      count++;
    }
  }
  assert.equal(count, 66066);
});
