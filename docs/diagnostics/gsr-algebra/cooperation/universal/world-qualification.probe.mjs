import assert from 'node:assert/strict';
import { learnComparisons } from '../../../../../src/sic/algebra/induction.ts';
import { distinguish } from '../../../../../src/sic/algebra/inquiry.ts';
import { compareHistories } from '../../../../../src/sic/inner-voice-histories.ts';
import { modelsOf } from '../../../../../src/sic/algebra/finite.ts';
import { rollouts } from './rollouts.mjs';
const contrast = ({ withPrior, without }) =>
  withPrior === without ? 'inconclusive' : withPrior > without ? 'positive' : 'negative';
export async function run(probe) {
  probe(
    'N06 N01 V03 M01 M04',
    'Induce which roles must be equal out of six possible equality tests and transfer to opaque symbols',
    () => {
      const rows = Array.from({ length: 16 }, (_, i) => {
        const values = {
          cargo: i % 3,
          icon: Math.floor(i / 3) % 3,
          terrain: Math.floor(i / 4) % 3,
          mark: Math.floor((i * i + i) / 3) % 3,
        };
        return { source: String(i), values, outcome: values.cargo === values.terrain };
      });
      const model = learnComparisons(rows);
      assert.equal(model.models.length, 1);
      const test = model.models[0].keys;
      assert.equal(test.length, 1);
      const channels = model.pairs[Number(test[0].slice(4))];
      assert.deepEqual(channels, ['cargo', 'terrain']);
      assert.equal(model.read({ cargo: 'violet', terrain: 'violet' }).outcome, true);
      assert.equal(model.read({ cargo: 2, terrain: '2' }).outcome, false);
      assert.equal(model.read({ cargo: 2 }).status, 'unknown');
      return channels;
    },
    'autonomy',
    'simulation',
  );
  probe(
    'N04 N05 N08 K08 V04 T03',
    'Separate a changed law from a hidden phase, then regroup three unrelated appearances by their responses',
    () => {
      // The initial answer alone agrees. A pulse advances a hidden phase,
      // whereas an alternative observation law remains inverted.
      const dynamics = {
        key: JSON.stringify,
        inputs: ['read', 'pulse'],
        step: (s, input) =>
          input === 'read'
            ? { state: s, projection: s.phase ? 'lit' : 'dark' }
            : { state: { ...s, phase: s.fixed ? s.phase : !s.phase }, projection: 'quiet' },
      };
      const a = { phase: true, fixed: true },
        b = { phase: true, fixed: false };
      assert.equal(distinguish(a, b, { ...dynamics, inputs: ['read'] }, 4).status, 'equivalent');
      const selected = distinguish(a, b, dynamics, 16);
      assert.deepEqual(selected.path, ['pulse', 'read']);
      const objects = [
        { icon: 'circle', state: a },
        { icon: 'square', state: b },
        { icon: 'triangle', state: b },
      ];
      const groups = compareHistories(objects, (o) => {
        let s = o.state;
        return selected.path
          .map((x) => {
            const res = dynamics.step(s, x);
            s = res.state;
            return res.projection;
          })
          .join('/');
      });
      assert.equal(groups.groups.size, 2);
      const pair = [...groups.groups.values()].find((r) => r.length === 2);
      assert.deepEqual(
        pair.map((o) => o.icon),
        ['square', 'triangle'],
      );
      return { path: selected.path, answers: selected.answers };
    },
    'autonomy',
    'simulation',
  );
  probe(
    'V06 V08 Q07 N09',
    'Share one object between a spatial anchor and a circuit, preserve ambiguity until a gate receipt arrives',
    () => {
      const domains = { position: ['left', 'right'], wire: [0, 1], enabled: [true, false] };
      const rules = [
        {
          id: 'coupling',
          scope: ['position', 'wire'],
          accepts: (s) => (s.position === 'right') === (s.wire === 1),
        },
        { id: 'gate', scope: ['wire', 'enabled'], accepts: (s) => s.enabled === (s.wire === 0) },
      ];
      assert.equal(modelsOf(domains, rules, 100).models.length, 2);
      const receipt = { id: 'read', scope: ['enabled'], accepts: (s) => s.enabled };
      const whole = modelsOf(domains, [...rules, receipt], 100);
      assert.deepEqual(whole.models, [{ position: 'left', wire: 0, enabled: true }]);
      assert.equal(modelsOf(domains, [rules[1], receipt], 100).models.length, 2);
      return { linked: whole.models.length, disconnected: 2 };
    },
    'correctness',
    'simulation',
  );
  const { models, moved, ends } = await rollouts();
  const { borrowed, withoutTurn, local, fixed } = models;
  probe(
    'C01 C03 B09 H04 U06 V01',
    'Restore a turning outline before offering a bounded sequence, then check all predicted pixels',
    () => {
      assert.ok(moved > 0 && ends > 0 && borrowed.matched > 0);
      return { withPrior: borrowed.exactStops, without: withoutTurn.exactStops, moved, ends };
    },
    'influence',
    'control',
    contrast,
  );
  probe(
    'O02 AA04 U06',
    'Compare cross-family continuation to the same mechanism calibrated with local examples only',
    () => ({
      withPrior: borrowed.exactStops,
      without: local.exactStops,
      early: borrowed.premature,
      wrong: borrowed.refuted,
    }),
    'influence',
    'control',
    contrast,
  );
  probe(
    'O06 W08',
    'Compare the number of exact stopping decisions to the fixed geometric rule',
    () => ({
      withPrior: borrowed.exactStops,
      without: fixed.exactStops,
      early: [borrowed.premature, fixed.premature],
    }),
    'influence',
    'control',
    contrast,
  );
}
