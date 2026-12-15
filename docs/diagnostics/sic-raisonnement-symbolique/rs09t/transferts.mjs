import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createSicFieldRepair } from '../../../../src/sic/field-repair.ts';
import {
  publicFrameHash,
  measureNativeObservation,
  ObservedInputDomain,
} from '../../../../src/logos-engine/v6-native-observer.ts';

const fixture = JSON.parse(
  readFileSync(new URL('../../../../tests/fixtures/v6-field-reference.json', import.meta.url), 'utf8'),
);

export async function decisions() {
  const results = [];
  for (const game of ['SYME', 'DNOI'])
    for (const variant of [0, 1, 2]) {
      const packet = structuredClone(fixture.cases.find((c) => c.game === game).initial.public);
      if (variant) {
        const grid = packet.frame_rows;
        const flat = grid.filter((_, i) => i < 7 || i > 55 || (i - 7) % 6 !== 0);
        while (flat.length < grid.length) flat.unshift(grid[0]);
        const resized = variant === 1 ? flat : flat[0].map((_, i) => flat.map((r) => r[i]));
        packet.frame_rows = resized.map((r) => r.map((c) => (c + variant * 3) % 16));
        packet.frame_hash = await publicFrameHash(packet.frame_rows);
        packet.frame_packet = [packet.frame_rows];
      }
      const domain = new ObservedInputDomain(4096);
      const observation = await measureNativeObservation(packet, 7, 'origin');
      const family = createSicFieldRepair(fixture.policy);
      const propose = async (known) => {
        family.restore({ level: observation.level_epoch, attempts: [], known });
        const p = await family.propose(observation, packet.frame_rows, domain.candidates(observation), 50);
        assert.ok(p);
        return p;
      };
      const first = await propose([]);
      const { expected, before } = first.repair;
      const ref = (n) => observation.observation_ref.replace(':revision:7:', ':revision:' + n + ':');
      const a = { ref: ref(4), source: ref(4), point: [1, 1], expected, before };
      const b = { ...a, ref: ref(5), source: ref(5), point: [3, 1] };
      const copy = { ...b, source: a.source };
      const cases = [
        ['one', [a], 1],
        ['copied', [a, copy], 1],
        ['reversed', [copy, a], 1],
        ['noOrigin', [a, { ...copy, source: null }], 1],
        ['conflict', [a, { ...copy, expected: before }], 0],
        ['separate', [a, b], 2],
        ['withdrawn', [b], 1],
      ];
      const records = [];
      for (const [kind, history, count] of cases) {
        const p = await propose(history);
        assert.deepEqual(p.actions[0], first.actions[0]);
        assert.equal(p.sicLocalDecision.strategy, count > 1 ? 'apply_local_repair' : 'test_local_repair');
        assert.equal(p.route_refs.length, count + 1);
        assert.equal(p.lineage.evidence.length, count);
        const facts = p.steps[0].resolutionExplanation.choice.facts;
        assert.equal(facts.effectKnown, count > 1);
        assert.equal(facts.priorRewrites.length, count);
        records.push({
          kind,
          returns: count,
          strategy: p.sicLocalDecision.strategy,
          actions: p.actions.length,
        });
      }
      results.push({
        game,
        variant,
        command: first.actions[0],
        size: first.repair.size,
        before,
        expected,
        records,
      });
    }
  return results;
}
if (import.meta.main) console.log(JSON.stringify(await decisions()));
