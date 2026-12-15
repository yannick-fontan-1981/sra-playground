import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const get = (n) => readFileSync(new URL(n, import.meta.url));
const pack = (n) => JSON.parse(gunzipSync(get(n + '.json.gz')));
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const s = String(m.source),
      anchor = 'if (!rule.needs.every';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'if(globalThis.removeRS===rule.id)continue;' + anchor) };
  },
});

const { createSicVerifyInventoryTransfer } = await import('../../../../src/sic/inventory-access.ts');
const { NativeKnowledgeStore } = await import('../../../../src/logos-engine/v6-knowledge-store.ts');
const { captureChoiceRationale } = await import('../../../../src/sic/choice-rationale.ts');
const { renderSentence } = await import('../../../../src/sic/reasoning-english.ts');
const { recognizeEnclosure } = await import('../../../../src/sic/recognized-enclosure.ts');
const { readInventoryRoute } = await import('../../../../src/sic/inventory-route-observation.ts');
const { planInventoryRoute } = await import('../../../../src/sic/inventory-route-plan.ts');
const { requireInventoryPrefix } = await import('../../../../scripts/sic-inventory-continuity.mjs');
const { checkArchivedReader } = await import('../../../../scripts/sic-check-archived.mjs');
const { transform } = await import('./vues.mjs');
const masked = async (id, operation) => {
  globalThis.removeRS = id;
  try {
    return await operation();
  } finally {
    globalThis.removeRS = undefined;
  }
};

const all = pack('temoins'),
  summary = JSON.parse(get('parcours.json')),
  prior = JSON.parse(get('avant.json'));

const supported = ['C01', 'C03', 'C09', 'C21', 'C24', 'C26', 'C28'];
const count = (xs) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const viewInputs = [1, 2, 3, 4, 5].map((k) => 'ACTION' + k);
const project = (p) => JSON.parse(JSON.stringify(p));
const status = (q, p) =>
  !q
    ? 'suspended'
    : !same(q.actions, p.actions)
      ? 'command'
      : q.cited === undefined && p.cited
        ? 'citation'
        : q.usesSlot === undefined && p.usesSlot
          ? 'vacancy'
          : p.phasePlan && !same(q.phasePlan, p.phasePlan)
            ? 'phase'
            : 'same';
const previous = prior.decisions;
assert.equal(previous.filter((t) => !t.index).length, 91);
assert.deepEqual(
  previous.flatMap((t, i) => (t.closed && t.closed < t.length ? [i + 1] : [])),
  [9, 10, 11, 12, 13, 14, 17, 18, 20, 21, 22],
);
const [normal, mirror, axes] = all;
assert.equal(normal.name, 'native');
assert.equal(mirror.name, 'mirror');
assert.equal(axes.name, 'axes');
const results = [];
let checks = 0,
  judgements = 0;

for (const [n, run] of all.entries()) {
  const { name, records, frames, decisions, outcomes, phases } = run,
    stats = summary[n];
  assert.equal(name, stats.name);
  assert.equal(stats.credits, 6);
  assert.equal(stats.actions, 153);
  assert.equal(
    stats.revision,
    n < 3 ? '6fe8ffa9c4ef88fb2a3de69ac83f4724d38db8da' : '4dfbb410e7ab395616285b46d0ba03cb079eec90',
  );
  assert.deepEqual(
    stats.levels.map((l) => [l.limit, l.cap]),
    prior.levels.map((l) => [l.limit, l.cap]),
  );
  assert.ok(stats.levels.every((l) => l.won && l.ms <= l.cap && l.actions <= l.limit));
  assert.deepEqual(
    stats.byLevel.map((l) => l.interrupted),
    [0, 0, 0, 0, 0, 0],
  );
  if (n === 0) assert.equal(stats.trace, prior.trace);
  if (n >= 3) {
    const reference = all[n - 3];
    assert.deepEqual(
      reference.records.map((t) => [t.ref, t.index, t.actionRef]),
      records.map((t) => [t.ref, t.index, t.actionRef]),
    );
    assert.equal(stats.trace, summary[n - 3].trace);
  }
  assert.deepEqual(stats.counts, count(phases.flatMap((p) => p.rules)));
  const pos = (ref) => records.find((r) => r.ref === ref)?.order;
  const history = requireInventoryPrefix(run);
  judgements += history.length;
  assert.equal(decisions.length, 76);
  if (n >= 3) continue;
  if (n) {
    const { frame, actions } = transform(name);
    const gestures = records.flatMap((r, i) =>
      actions[Number(normal.records[i].actionRef.slice(-1))] === Number(r.actionRef.slice(-1)) ? [] : [i + 1],
    );
    const changed = frames.flatMap((rows, i) => (same(rows, frame(normal.frames[i])) ? [] : [i + 1]));
    assert.deepEqual(gestures, name === 'axes' ? [25, 26, 33, 34] : []);
    assert.deepEqual(changed, name === 'axes' ? [26, 27, 28, 29, 30, 31, 32, 33, 34] : []);
  } else
    for (const [i, t] of records.entries()) {
      assert.equal(t.actionRef, previous[i].action);
      assert.equal(t.ref.slice(-16), previous[i].hash);
      assert.equal(t.level, previous[i].level);
    }

  const cuts = [],
    messages = [],
    framesRead = [];
  const reader = createSicVerifyInventoryTransfer();
  await reader.attachPrograms(new NativeKnowledgeStore('sic-preparation-conditions', 'L1'));

  let receipt;
  const continued = await checkArchivedReader(run, stats.levels, reader, viewInputs, {
    async proposed({ t, i, proposal: p, before, after, first, second, remaining }) {
      const d = decisions.find((x) => x.at === t.ref);
      assert.ok(d);
      assert.equal(t.index, 0);
      for (const key of ['offers', 'cited', 'access', 'usesSlot'])
        assert.deepEqual(project(p[key] ?? null), d[key] ?? null);
      assert.deepEqual(p.phasePlan, d.phase);
      assert.deepEqual(p.route_refs, d.refs);
      assert.ok(d.refs.every((s) => pos(s) > 0 && pos(s) <= i + 1));
      if (t.order === 6) receipt = p.local.receipt;
      if (t.order === 9) {
        assert.equal(p.local.receipt, null);
        assert.equal(p.local.vacancy.after, t.ref);
        const accepted = (proposal, rows, obs = after) =>
          reader.before(proposal, 1, { frame_rows: rows }, obs).admitted;
        assert.ok(accepted(p, second));
        assert.ok(!accepted({ ...p, local: { ...p.local, receipt } }, second));
        const alter = (x, y) => {
          const rows = structuredClone(second);
          rows[y][x] = (rows[y][x] + 1) % 16;
          return rows;
        };
        const [l, b] = p.local.emptySlot.bounds,
          meter = p.local.meter;
        assert.ok(!accepted(p, alter(l, b)));
        assert.ok(!accepted(p, alter(meter.x, meter.y)));
        const actor = after.entities.find((x) => x.signature === p.local.scene.signature);
        assert.ok(!accepted(p, second, { ...after, entities: [...after.entities, actor] }));
        assert.ok(!accepted(p, second, { ...after, level_epoch: after.level_epoch + 1 }));
      }
      const phase = p.phasePlan;
      const cut = { at: i + 1 };
      // Re-evaluate the exact reader with all prior acquisitions and only
      // one rule withheld. No returned action is sent to an environment.
      const state = structuredClone(reader.state());
      const propose = () => reader.propose(before, first, [], remaining);
      for (const id of supported) {
        const q = await masked(id, propose);
        assert.deepEqual(reader.state(), state);
        cut[id] = status(q, p);
        if (id === 'C24' && (p.cited || p.usesSlot)) {
          assert.ok(q && !q.cited && !q.usesSlot);
          assert.deepEqual(q.actions, p.actions);
          for (const step of q.steps) {
            const f = step.resolutionExplanation.choice.facts;
            assert.equal(f.acquisition, undefined);
            assert.equal(f.releasedAt, undefined);
          }
        }
      }
      cuts.push(cut);
      if (p.offers) {
        assert.ok(t.calls['inner-voice-prerequisite.anticipateUse']);
        for (const offer of p.offers) {
          assert.equal(offer.start, t.ref);
          assert.equal(offer.priorMissing, t.level > 1);
        }
      }
      if (p.cited) {
        const { use, refs } = p.cited;
        assert.ok(refs.every((r) => p.route_refs.includes(r)));
        assert.equal(refs.at(-1), t.ref);
        assert.deepEqual(
          refs,
          records.slice(pos(use.start) - 1, i + 1).map((t) => t.ref),
        );
        assert.equal(use.status, 'available');
        assert.equal(phase.origin, use.start);
        assert.ok(phase.steps.at(-1).rules.includes('C24'));
      }
      const shape = p.routeState?.scene.enclosure;
      if (shape?.source === t.ref) {
        assert.ok(t.calls['inner-voice-ownership.reflectedOutline']);
        const sample = state.boundary.slot;
        const frame = recognizeEnclosure(sample, t.ref, first, before.entities);
        assert.deepEqual(frame, shape);
        assert.equal(phase.origin, shape.before);
        const width = sample.bounds[2] - sample.bounds[0] + 1;
        const oldPrimary = before.entities.some(
          ({ bbox: [x, y, r, b], area, mask }) =>
            x <= sample.bounds[0] &&
            y === sample.bounds[1] &&
            r >= sample.bounds[2] &&
            b >= sample.bounds[3] &&
            r - x === width - 1 &&
            b - y === width - 1 &&
            area === 4 * (width - 1) &&
            mask.every(([a, v]) => a === 0 || v === 0 || a === width - 1 || v === width - 1),
        );
        const { scene, position } = readInventoryRoute(first, before, state.boundary);
        const route = planInventoryRoute(scene.map, position, scene.moves, scene.interaction, remaining);
        framesRead.push({
          at: t.order,
          prior: sample.bounds,
          now: shape.bounds,
          oldPrimary,
          projected: route.length,
        });
        if (name === 'axes' && t.level === 3) {
          assert.equal(oldPrimary, false);
          assert.equal(route.length, 30);
          for (const rule of ['C01', 'C03'])
            assert.equal(await masked(rule, () => readInventoryRoute(first, before, state.boundary)), null);
        }
      }
    },

    returned({ t, i, proposal: p, result, reader }) {
      checks++;
      const d = decisions.find((x) => x.at === t.origin);
      const step = p.steps[t.index];
      assert.deepEqual(project(step.resolutionExplanation.choice), d.steps[t.index].choice);
      const choice = captureChoiceRationale(step.resolutionExplanation.choice, {
        observationRef: t.ref,
        level: t.level,
        sequence: t.order,
        stepIndex: t.index,
      });
      assert.ok(choice, 'choice ' + t.order);
      const f = choice.facts;
      if (f.acquisition || f.releasedAt) {
        const witness = f.acquisition ?? f.releasedAt;
        assert.ok(choice.evidence.includes(witness));
        const prepared = pos(witness) - 1;
        assert.ok(prepared < t.order && prepared > 0);
        if (f.acquisition) assert.equal(prepared, pos(p.cited.use.start));
        if (f.releasedAt) assert.equal(prepared, 8);
        messages.push({ at: t.order, prepared, words: renderSentence(choice.clause) });
      }
      const phase = phases.find((r) => r.at === t.ref);
      if (p.phasePlan) {
        assert.deepEqual(phase.proof, d.refs);
        assert.deepEqual(phase.rules, p.phasePlan.steps[t.index].rules);
        assert.equal(phase.command, t.actionRef);
        assert.equal(phase.closed, !!t.actual.sealCount);
        assert.equal(phase.matched, t.actual.outcome.matched);
        assert.equal(phase.after, t.actual.outcome.observation_ref);
      } else assert.equal(phase, undefined);
      const outcome = outcomes.find((r) => r.at === t.ref);
      if (!outcome) {
        assert.equal(t.actual.outcome.reason, 'official_boundary');
        return;
      }
      const state = reader.state(),
        local = p.routeState ? state.inventoryRoute : state.state;
      assert.deepEqual(outcome.active, local.active);
      assert.deepEqual(outcome.vacancy, local.vacancy);
      assert.equal(outcome.after, t.actual.outcome.observation_ref);
      assert.deepEqual(
        outcome.settled,
        result.events.map(({ read, present }) => ({ read, present })),
      );
      for (const { read } of outcome.settled) {
        assert.deepEqual(
          [read.start, ...read.observations],
          records.slice(pos(read.start) - 1, i + 2).map((v) => v.ref),
        );
        if (read.status === 'used') assert.equal(read.start, p.cited.use.start);
      }
      if (t.order === 132)
        assert.ok(
          !t.actual.outcome.matched && t.actual.outcome.reason === 'inventory_key_consumed_after_unlock',
        );
      reader.restore(structuredClone(state));
    },
  });
  assert.equal(continued, 77);
  assert.equal(messages.length, 12);
  const effect = Object.fromEntries(supported.map((rule) => [rule, count(cuts.map((row) => row[rule]))]));
  results.push({ name, summary: effect, framesRead, messages, cuts });
}

const timeout = JSON.parse(get('axes-avant.json'));
assert.equal(timeout.reason, 'level_wall_time_budget');
assert.equal(timeout.levels, 2);
assert.equal(timeout.actions, 67);
assert.equal(timeout.levelStats.at(-1).budget.activeTimeMs, 23000);
assert.equal(summary[2].levels[2].cap, 23000);
for (const mutate of [
  (r) => {
    r.records[8].actual.sealCount = 1;
  },
  (r) => {
    r.records[9].actual.outcome.matched = false;
  },
  (r) => {
    r.records[14].actual.outcomeCount = 2;
  },
  (r) => {
    r.outcomes.find((t) => t.settled.some((a) => a.read.status === 'expired')).settled[0].read.status =
      'used';
  },
]) {
  const run = structuredClone(normal);
  mutate(run);
  assert.throws(() => requireInventoryPrefix(run));
}
const report = { checks, judgements, results };
if (process.argv[2] === '--write') {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('retraits.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
} else assert.deepEqual(report, JSON.parse(get('retraits.json')));
console.log(
  JSON.stringify({
    checks,
    judgements,
    comparisons: results.reduce((a, v) => a + v.cuts.length * supported.length, 0),
    byView: results.map(({ name, summary, framesRead }) => ({ name, summary, framesRead })),
  }),
);
