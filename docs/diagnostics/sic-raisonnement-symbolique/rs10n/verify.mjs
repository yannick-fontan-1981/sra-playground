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

const { createSicSupportTransfer } = await import('../../../../src/sic/support-transfer.ts');
const { ORDERED_SUPPORT_POLICY: policy, measureOrderedSupportScene } = await import(
  '../../../../src/logos-engine/v6-ordered-support.ts'
);
const { observedReplacement } = await import('../../../../src/sic/support-replacement.ts');
const { captureChoiceRationale } = await import('../../../../src/sic/choice-rationale.ts');
const { renderSentence } = await import('../../../../src/sic/reasoning-english.ts');
const { publicFrameHash, measureNativeObservation } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
const { sourceRevision } = await import('../rs10g/controle.mjs');
const frameRef = (ref, level) => ({
  level,
  level_epoch: level,
  levels_completed: level - 1,
  revision: sourceRevision(ref),
  frame_hash: ref.slice(-16),
  observation_ref: ref,
  state: 'NOT_FINISHED',
  available_action_refs: ['ACTION6'],
});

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
const json = (x) => JSON.parse(JSON.stringify(x));
const seen = { tickets: 0, proposals: 0, release: 0, handover: 0 };
const count = (xs) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
const classes = ['C04', 'C06', 'C19', 'C27', 'C21', 'C28', 'C09', 'C24'];
const compare = (q, p) =>
  !q
    ? 'suspended'
    : JSON.stringify(q.actions) !== JSON.stringify(p.actions)
      ? 'command'
      : q.expanded !== p.expanded
        ? 'work'
        : p.reception && !q.reception
          ? 'reception'
          : p.replacement && !q.replacement
            ? 'replacement'
            : 'same';
assert.equal(prior.trace, summary[0].trace);
assert.deepEqual(
  all.map((x) => x.name),
  ['native', 'mirror', 'extended'],
);
const results = [];
for (const [n, { name, records, frames, phases, decisions, outcomes }] of all.entries()) {
  const s = summary[n],
    cuts = [],
    pairs = [],
    sentences = [];
  assert.equal(s.revision, '667fc2c94f87e035a28f76a653c991cc3d5690d1');
  assert.equal(s.credits, 4);
  assert.deepEqual(
    s.levels.map((t) => t.actions),
    [6, 10, 14, 30],
  );
  assert.deepEqual(
    s.levels.map((t) => [t.limit, t.cap]),
    prior.levels.map((t) => [t.limit, t.cap]),
  );
  assert.ok(s.levels.every((l) => l.won && l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(records.length, 60);
  assert.equal(decisions.length, 30);
  assert.equal(phases.length, 60);
  assert.equal(outcomes.length, 56);
  assert.deepEqual(s.counts, count(phases.flatMap((t) => t.rules)));
  assert.equal(s.changes.length, 2);
  const family = createSicSupportTransfer(policy);
  let p;
  for (const [i, t] of records.entries()) {
    const row = frames[i],
      next = frames[i + 1] ?? [],
      receipt = phases[i];
    const before = frameRef(t.ref, t.level),
      ret = t.actual.outcome;
    const boundary = ret.reason === 'official_boundary';
    const after = frameRef(
      ret.observation_ref,
      Number(ret.observation_ref.split(':epoch:')[1].split(':')[0]),
    );
    if (boundary && !next.length) {
      after.state = 'WIN';
      after.levels_completed = t.level;
    }
    assert.equal(t.ref.slice(-16), await publicFrameHash(row));
    assert.equal(t.family, family.id);
    assert.equal(t.order, i + 1);
    assert.equal(t.actionRef, 'ACTION6');
    assert.equal(t.index, i % 2);
    assert.equal(t.length, 2);
    assert.equal(t.actual.outcomeCount, 1);
    assert.equal(t.actual.sealCount, t.index);
    if (t.index) assert.equal(t.actual.sealed, 2);
    assert.ok(t.digest);
    assert.equal(receipt.at, before.observation_ref);
    assert.equal(receipt.after, after.observation_ref);
    assert.equal(receipt.closed, !!t.index);
    assert.equal(receipt.matched, ret.matched);
    assert.equal(receipt.credit, boundary);
    if (next.length) assert.equal(after.observation_ref, records[i + 1].ref);
    if (n === 0) {
      const other = prior.decisions[i];
      assert.equal(other.hash, t.ref.slice(-16));
      assert.deepEqual(other.data, t.data);
      assert.equal(t.index, other.index);
      assert.equal(t.family, other.family);
    }
    if (!t.index) {
      seen.proposals++;
      const o = await measureNativeObservation(
        { ...before, frame_rows: row, palette: [] },
        before.revision,
        t.ref.split(':epoch:')[0],
      );
      assert.equal(o.observation_ref, t.ref);
      const remaining =
        s.levels[t.level - 1].limit - records.slice(0, i).filter((r) => r.level === t.level).length;
      const propose = (agent = family) => agent.propose(o, row, [], remaining);
      const alternate = (limit, state = family.state()) => {
        const agent = createSicSupportTransfer({ ...policy, maximum_state_expansions: limit });
        agent.restore(structuredClone(state));
        return propose(agent);
      };
      p = await propose();
      assert.ok(p, 'missing proposal ' + (i + 1));
      assert.equal(p.actions.length, 2);
      const actual = decisions[i / 2];
      assert.equal(actual.at, t.ref);
      assert.deepEqual(json(p.phasePlan), actual.phase);
      assert.deepEqual(p.route_refs, actual.refs);
      assert.equal(p.expanded, actual.expanded);
      for (const key of ['transfer', 'priority', 'replacement', 'reception', 'intermediate', 'repairs'])
        assert.deepEqual(json(p[key] ?? null), actual[key] ?? null);
      assert.ok(t.calls['inner-voice-viability.viableSuffix']);
      const cut = { at: i + 1 };
      for (const id of classes) {
        const reduced = await masked(id, () => propose());
        cut[id] = compare(reduced, p);
        if (id === 'C24' && p.reception) {
          assert.ok(reduced && !reduced.reception);
          assert.equal(reduced.steps[0].resolutionExplanation.choice.facts.earlierTransfer, undefined);
          assert.doesNotMatch(
            renderSentence(reduced.steps[0].resolutionExplanation.choice.clause),
            /moved the/,
          );
        }
      }
      cuts.push(cut);
      if (p.replacement) {
        assert.ok(t.rules.includes('C06') && t.rules.includes('C19'));
        const limit = p.expanded;
        assert.deepEqual((await alternate(limit)).actions, p.actions);
        assert.equal(await alternate(limit - 1), null);
        const direct = await masked('C06', () => propose());
        const noContact = await masked('C19', () => propose());
        assert.ok(direct && !direct.priority && !noContact.priority);
        assert.deepEqual(noContact.actions, direct.actions);
        assert.equal(noContact.expanded, direct.expanded);
        const maskedAtCap = [];
        for (const id of ['C06', 'C19']) maskedAtCap.push(!!(await masked(id, () => alternate(limit))));
        pairs.push({
          at: i + 1,
          with: limit,
          without: direct.expanded,
          first: compare(direct, p),
          maskedAtCap,
        });
      }
      if (p.reception) {
        assert.ok(t.calls['inner-voice-created-access.useCreatedAccess']);
        const { vacancy, ...other } = family.state();
        assert.equal(p.phasePlan.origin, vacancy.plan.source);
        assert.deepEqual(p.reception.open, vacancy);
        const ordinary = await alternate(policy.maximum_state_expansions, other);
        assert.ok(ordinary && !ordinary.reception);
        assert.deepEqual(ordinary.actions, p.actions);
        assert.ok(!ordinary.steps[0].resolutionExplanation.choice.facts.earlierTransfer);
        const words = renderSentence(p.steps[0].resolutionExplanation.choice.clause);
        assert.match(words, /moved the .*piece.*onto the/);
        sentences.push(words);
      }
    }
    const action = p.actions[t.index],
      d = decisions[Math.floor(i / 2)];
    const intended = d.steps[t.index],
      rule = p.phasePlan.steps[t.index];
    assert.deepEqual(action, intended.action);
    assert.deepEqual(action.data, t.data);
    assert.deepEqual(receipt.rules, rule.rules);
    assert.equal(receipt.command, rule.command);
    assert.equal(receipt.question, rule.question);
    assert.deepEqual(receipt.proof, d.refs);
    assert.equal(receipt.origin, p.phasePlan.origin);
    assert.ok(receipt.proof.every((ref) => records.slice(0, i + 1).some((r) => r.ref === ref)));
    const choice = p.steps[t.index].resolutionExplanation.choice;
    assert.deepEqual(json(choice), intended.choice);
    assert.ok(
      captureChoiceRationale(choice, {
        observationRef: t.ref,
        level: t.level,
        sequence: t.order,
        stepIndex: t.index,
      }),
    );
    assert.equal(family.before(p, t.index, { frame_rows: row }, before).admitted, true);
    const verdict = await family.after(p, t.index, before, after, row, next);
    assert.equal(verdict.matched, ret.matched);
    assert.equal(verdict.seal_prefix, ret.seal_prefix);
    assert.equal(verdict.reason, ret.reason);
    const record = await family.record(before, after, action, row, next, p, t.index, []);
    seen.tickets++;
    const result = outcomes.find((r) => r.before === before.observation_ref);
    if (boundary) {
      assert.equal(result, undefined);
      assert.equal(family.state().vacancy, undefined);
      continue;
    }
    assert.equal(result.after, after.observation_ref);
    assert.equal(result.index, t.index);
    assert.equal(result.matched, true);
    assert.deepEqual(result.vacancy, family.state().vacancy);
    assert.equal(!!result.vacancy, !!(p.replacement && t.index));
    assert.deepEqual(record.events, result.handover ? [result.handover] : []);
    assert.equal(!!result.handover, !!(p.reception && t.index));
    if (result.vacancy) {
      assert.ok(t.measured['inner-voice-created-access.createdAccess']);
      assert.equal(result.vacancy.access.after, after.observation_ref);
      assert.deepEqual(
        (await measureOrderedSupportScene(next)).configuration[p.scene.target],
        p.replacement.base,
      );
      seen.release++;
    }
    if (result.handover) {
      assert.equal(t.measured['inner-voice-handover.assessHandover'], 1);
      assert.ok(t.checks.includes('C05') && t.checks.includes('C19'));
      const h = result.handover;
      assert.equal(h.replaced, 'confirmed');
      assert.equal(h.preserved, 'confirmed');
      assert.equal(h.continuity, 'contradicted');
      assert.equal(h.vacancy, records[i - 1].ref);
      assert.deepEqual(h.occupancy, [true, null, false, null, true]);
      assert.deepEqual(
        h.observations,
        records.slice(i - 3, i + 2).map((r) => r.ref),
      );
      assert.equal(h.use.producer, phases[i - 2].command);
      assert.equal(h.use.input, receipt.command);
      const read = await measureOrderedSupportScene(next);
      const recheck = () => observedReplacement(p.reception, t.level, t.ref, after.observation_ref, read);
      const withoutJoin = await masked('C05', recheck);
      assert.equal(withoutJoin.replaced, 'confirmed');
      assert.equal(withoutJoin.preserved, 'confirmed');
      assert.equal(withoutJoin.continuity, 'suspended');
      const withoutContact = await masked('C19', recheck);
      assert.equal(withoutContact.replaced, 'suspended');
      assert.equal(withoutContact.preserved, 'suspended');
      seen.handover++;
    }
    family.restore(structuredClone(family.state()));
  }
  const counts = Object.fromEntries(classes.map((id) => [id, count(cuts.map((c) => c[id]))]));
  results.push({ name, counts, pairs, sentences, cuts });
}
assert.deepEqual(seen, { tickets: 180, proposals: 90, release: 6, handover: 6 });
const { requireReplacementPrefix } = await import(
  '../../../../scripts/sic-support-replacement-continuity.mjs'
);
for (const run of all) requireReplacementPrefix(run);
for (const change of [
  (r) => {
    r.records[20].actual.sealCount = 1;
  },
  (r) => {
    r.records[21].actual.sealCount = 0;
  },
  (r) => {
    r.records[51].actual.outcome.matched = false;
  },
  (r) => {
    r.records[53].actual.outcomeCount = 2;
  },
  (r) => {
    r.outcomes.find((o) => o.handover).handover.continuity = 'confirmed';
  },
  (r) => {
    r.outcomes.find((o) => o.handover).handover.observations[2] = 'foreign';
  },
]) {
  const r = structuredClone(all[0]);
  change(r);
  assert.throws(() => requireReplacementPrefix(r));
}
const report = { seen, results };
if (process.argv[2] === '--write') {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('retraits.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
} else assert.deepEqual(report, JSON.parse(get('retraits.json')));
console.log(
  JSON.stringify({
    seen,
    comparisons: seen.proposals * classes.length,
    byView: results.map(({ name, pairs, counts }) => ({ name, pairs, counts })),
  }),
);
