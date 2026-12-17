import assert from 'node:assert/strict';
import { chooseOrder, compareEffects, orderMemory } from '../../../../../src/sic/algebra/order-memory.ts';
import { verifiedChoice } from '../../../../../src/sic/algebra/verified-choice.ts';
import { orderWorlds } from './order-worlds.mjs';
import { transfer } from './order-transfer.mjs';
import { inquiries } from './order-inquiry.mjs';
const scene = (k) =>
  compareEffects(
    [[4, 4]],
    [
      { token: k + 'a', frame: [[6, 4]] },
      { token: k + 'b', frame: [[4, 7]] },
      { token: k + 'c', frame: [[3, 4]] },
    ],
    k,
  );
const evidence = (k) =>
  scene(k).map((order, j) => ({ order, receipt: k + '/' + j, group: k, differs: order.clash > 0 }));
const grade = (left, right) => (left > right ? 'positive' : left === right ? 'inconclusive' : 'negative');
export async function run(probe) {
  probe(
    'O02 AA04 D05',
    'Request a matching role from measured effects only for an unresolved ordering and bypass recall when locally answered',
    () => {
      const memory = orderMemory([...evidence('first'), ...evidence('second')]),
        pairs = scene('new');
      const choice = chooseOrder(pairs, true, () => 0, memory, 500);
      assert.ok(choice.changed && choice.used.groups === 2);
      assert.ok(choice.lookups > 0 && choice.option.left === 'newa' && choice.option.right === 'newc');
      const receipt = { source: 'new', receipt: 'check', left: 'newc', right: 'newa', ab: [[1]], ba: [[2]] };
      const known = chooseOrder(pairs, true, () => 0, memory, 0, 'joint', [receipt]);
      assert.equal(known.status, 'confirmed');
      assert.equal(known.work, 0);
      assert.equal(chooseOrder(pairs, true, () => 0, memory, 0).status, 'incomplete');
      return { lookups: choice.lookups, after: known.work };
    },
    'autonomy',
    'simulation',
  );
  probe(
    'O09 AB04 AB10',
    'Withdraw a previously preferred method after a paired local retest and decline a decision without both receipts',
    () => {
      const arms = ['visible', 'remembered'];
      const pick = (answer) =>
        verifiedChoice(
          arms,
          [
            {
              source: 'p',
              question: 'order',
              proposals: new Map([
                ['visible', 'a'],
                ['remembered', 'b'],
              ]),
              receipts: new Map(answer),
            },
          ],
          4,
        );
      assert.equal(
        pick([
          ['a', false],
          ['b', true],
        ]).method,
        'remembered',
      );
      assert.equal(
        pick([
          ['a', true],
          ['b', false],
        ]).method,
        'visible',
      );
      assert.equal(pick([['a', false]]).status, 'missing');
      return ['remembered', 'visible', 'missing'];
    },
    'autonomy',
    'simulation',
  );
  const { totals: t, data } = await orderWorlds();
  probe(
    'O06 AA04',
    'Compare first order questions to a strong non-memory overlap policy, on both click and movement games',
    () => {
      assert.equal(data.length, 10);
      assert.ok(
        data.some((r) => r.variable && r.family === 'panel') &&
          data.some((r) => r.variable && r.family === 'stars'),
      );
      assert.ok(t.joint.issued && t.joint.issued === t.surface.issued);
      return {
        questions: t.joint.issued,
        joint: t.joint.correct,
        surface: t.surface.correct,
        generic: t.generic.correct,
        permuted: t.permuted.correct,
      };
    },
    'influence',
    'control',
    (x) => grade(x.joint, x.surface),
  );
  if (process.env.GSA_DEEP !== '1') return;
  const { rows, sensitivity, totals } = await transfer();
  probe(
    'O06 AB04',
    'Compare selective recall against all local ordering heuristics and shuffled donors on new public states',
    () => {
      assert.equal(rows.length, 22);
      assert.equal(sensitivity.length, 12);
      assert.ok(totals.controlled.issued && totals.controlled.issued === totals.local.issued);
      return {
        sensitivity,
        initial: totals.controlled.correct,
        local: totals.local.correct,
        questions: totals.controlled.issued,
      };
    },
    'influence',
    'control',
    (t) => {
      const signs = new Set(t.sensitivity.map(([a, b, c]) => grade(b, Math.max(a, c))));
      return signs.size === 1 ? [...signs][0] : 'inconclusive';
    },
  );
  const active = await inquiries();
  probe(
    'T01 T04 W02',
    'Stop the inquiry once no possible reply can change the method, then independently verify the choice by exhaustive trials',
    () => {
      const { games, all, controlled, planned } = active.total;
      assert.ok(games > 1 && planned.proposed < all);
      assert.ok(active.rows.every((t) => t.unavailable || t.planned.selected === t.controlled.selected));
      return { games, all, controlled, planned };
    },
    'influence',
    'control',
    (r) => grade(r.planned.proposed, r.planned.asked),
  );
  probe(
    'T06',
    'Replace the greedy comparison by a contingent plan on the same public inputs when the alternative space fits',
    () => {
      assert.ok(active.rows.some((t) => t.planned?.trace.some((s) => s.worst)));
      return active.total;
    },
    'influence',
    'control',
    (t) => grade(t.controlled.asked, t.planned.asked),
  );
}
