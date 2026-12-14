import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { stackQuestions, resourceQuestions } from '../src/sic/resource-questions.ts';
import { replacementUse, supportPriority } from '../src/sic/replacement-use.ts';
import { createSicSupportTransfer } from '../src/sic/support-transfer.ts';
import { createSicLearnSupportMoves } from '../src/sic/learn-support-moves.ts';
import { searchOrderedSupports } from '../src/logos-engine/ordered-support-search.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { ORDERED_SUPPORT_POLICY } from '../src/logos-engine/v6-ordered-support.ts';

test('a rival for the same role is not necessarily a rival for its next use', () => {
  const questions = resourceQuestions('scene', {
    places: [
      { site: 'base', occupant: 'old', candidates: ['a', 'b'] },
      { site: 'socket', candidates: ['old', 'b'] },
      { site: 'shelf', candidates: ['old'] },
    ],
  });
  const candidates = [
    { id: 'a', port: 'socket', accepts: ['old', 'b'] },
    { id: 'b', port: 'shelf', accepts: ['old'] },
  ];
  const ask = (q = questions, c = candidates) => replacementUse('scene', q, 'base', 'old', c);
  assert.equal(ask()?.keep, 'a');
  assert.equal(ask()?.park, 'b');
  assert.equal(ask(questions, [...candidates].reverse())?.keep, 'a');
  for (const id of ['C06', 'C19']) assert.equal(ask(questions.filter((q) => q.id !== id)), undefined);
  assert.equal(ask(questions.map((q) => ({ ...q, source: 'previous' }))), undefined);
  assert.equal(
    ask(
      questions,
      candidates.map((c) => ({ ...c, accepts: ['old', 'a', 'b'] })),
    ),
    undefined,
  );
  assert.equal(
    ask(
      questions,
      candidates.map((c) => ({ ...c, accepts: ['old'] })),
    ),
    undefined,
  );
  assert.equal(
    ask(
      questions,
      candidates.map((c) => ({ ...c, port: 'other' })),
    ),
    undefined,
  );
});

test('a proposed first move is never forced, even when it would fit', () => {
  const stacks = [[17], [9], [3]],
    questions = stackQuestions('board', stacks);
  const p = supportPriority('board', questions, stacks, 2)!;
  assert.ok(p);
  const solve = (allow: (a: number, b: number) => boolean) =>
    searchOrderedSupports(stacks, [0, 1, 2], (s) => s[2]!.length === 3, 500, 40, allow, p);
  assert.deepEqual(solve(() => true).path?.[0], [3, 2, 1]);
  assert.notDeepEqual(solve((a, b) => a !== 2 || b !== 1).path?.[0], [3, 2, 1]);
  assert.equal(solve(() => false).path, null);
  for (const scene of [
    [[17], [9], [3], []],
    [[17], [9], [9]],
    [[17], [9], [3, 1]],
  ])
    assert.equal(supportPriority('board', stackQuestions('board', scene), scene, 2), undefined);
});

const { transitions } = JSON.parse(
  readFileSync(new URL('./fixtures/v6-ordered-support-reference.json', import.meta.url), 'utf8'),
).session;
for (const [mirror, shift] of [
  [false, 2],
  [true, -2],
] as const) {
  test(
    'the native support readers preserve a future use on a transformed public scene ' + mirror,
    async () => {
      async function change(packet: any, revision: number) {
        const rows = packet.frame_rows.map((row: number[]) =>
          row.map((_, x) => {
            const translated = (x - shift + row.length) % row.length;
            const oldX = mirror ? row.length - 1 - translated : translated;
            const value = row[oldX]!;
            if (mirror && value === 12 && [6, 20].includes(oldX)) return 5;
            return value === 12 ? 8 : value === 11 ? 6 : value === 14 ? 9 : value;
          }),
        );
        return {
          rows,
          obs: await measureNativeObservation(
            { ...packet, frame_rows: rows, frame_packet: [rows], frame_hash: await publicFrameHash(rows) },
            revision,
            'transfer',
          ),
        };
      }
      const a = await change(transitions[9].steps[1].afterPublic, 20);
      const b = await change(transitions[10].steps[0].afterPublic, 21);
      const c = await change(transitions[10].steps[1].afterPublic, 22);
      const reader = createSicSupportTransfer(ORDERED_SUPPORT_POLICY);
      const p = await reader.propose(a.obs, a.rows, [], 40);
      assert.ok(p?.priority);
      assert.equal(p.priority.proof.source, a.obs.observation_ref);
      assert.equal(p.priority.destination, p.transfer.destination);
      assert.equal(p.priority.source, p.transfer.source);
      assert.equal(p.priority.holder, mirror ? 13 : 15);
      assert.deepEqual(
        p.actions.map((x) => x.data.x),
        transitions[10].proposal.actions.map((x: any) => (mirror ? 63 - x.data.x : x.data.x) + shift),
      );
      const other = await createSicLearnSupportMoves().propose(a.obs, a.rows, [], 40);
      assert.deepEqual(other?.priority, p.priority);
      assert.equal((await reader.after(p, 0, a.obs, b.obs, a.rows, b.rows)).matched, true);
      assert.equal((await reader.after(p, 1, b.obs, c.obs, b.rows, c.rows)).matched, true);
      assert.equal((await reader.after(p, 1, b.obs, a.obs, b.rows, a.rows)).matched, false);
    },
  );
}
