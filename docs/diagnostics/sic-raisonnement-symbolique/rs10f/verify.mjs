import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicVerifyCrossingRows } from '../../../../src/sic/crossing-rows.ts';
import { createSicArrangeTurnPosts } from '../../../../src/sic/arrange-turn-posts.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { settleDelay } from '../../../../src/sic/inner-voice-delayed-effect.ts';
const file = (n) => new URL(n, import.meta.url);
const read = (n) => JSON.parse(readFileSync(file(n + '.json'), 'utf8'));
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const strip = (s) => s.slice(s.indexOf(':epoch:'));
const color = (rows, layout, [x, y]) =>
  rows[layout.origin[1] + y * layout.pitch[1] + Math.floor(layout.size[1] / 2)][
    layout.origin[0] + x * layout.pitch[0] + Math.floor(layout.size[0] / 2)
  ];
const prior = read('avant');
const active = read('parcours');
const controls = read('temoins');
const [diagnostic] = read('gestes');
const output = [];
function replay(code, raw, b, e, mutate) {
  const m = code === 'MOTO' ? createSicArrangeTurnPosts() : createSicVerifyCrossingRows();
  const r = structuredClone(raw);
  const { index, initial, before, after, proposal, issued } = r;
  const frames = e.frames;
  m.restore(initial);
  const args = [before, after, issued, b.frame, e.frame, proposal, index, frames];
  mutate?.(args);
  const out = m.record(...args);
  return [m.state(), out.resolutionCompletion ?? null];
}

for (const [g, x] of active.entries()) {
  const { code } = x,
    moto = code === 'MOTO';
  const data = JSON.parse(gunzipSync(readFileSync(file(code + '.json.gz'))));
  const { records, boards, physical, tickets, reviews, effects, phases } = data;
  assert.deepEqual(x.prior, x.current);
  assert.equal(x.actions, records.length);
  assert.deepEqual(effects.map(key), x.commands);
  const counterpart = controls[g],
    beforeRun = prior.find((t) => t.code === code);
  const ref = diagnostic.code === code ? diagnostic : counterpart;
  assert.equal(counterpart.revision, x.revision);
  assert.equal(ref.revision, x.revision);
  assert.equal(ref.authority, ref.actions);
  assert.equal(counterpart.authority, counterpart.actions);
  assert.ok(x.current.levels.every((l) => l.won));
  assert.deepEqual(x.current.levels[0], counterpart.levels[0]);
  assert.deepEqual(x.current.levels[0], ref.levels[0]);
  assert.deepEqual(
    ref.levels.map((l) => l.limit),
    x.current.levels.slice(0, ref.levels.length).map((l) => l.limit),
  );
  const first = ref.commands.findIndex((k, i) => k !== x.commands[i]);
  assert.equal(ref.delta.order, first + 1);
  assert.deepEqual(
    ref.effects.slice(0, first).map((e) => e.slice(0, 6)),
    effects.slice(0, first).map((e) => e.slice(0, 6)),
  );
  for (const [i, r] of beforeRun.trace.entries())
    assert.equal(strip(records[i].after.observation_ref), strip(r));
  const losses = [],
    returned = [],
    reuse = [],
    learned = [];
  let occluded = 0;
  for (const [i, r] of records.entries()) {
    const t = tickets[i],
      p = r.proposal,
      b = boards[i],
      e = physical[i];
    const { before, after, index, issued, initial, final } = r;
    const raw = before.observation_ref;
    const a = after.observation_ref;
    const step = p.route?.[index] ?? p.choice;
    assert.equal(t.at, raw);
    assert.equal(t.actionIndex, index);
    assert.equal(t.outcomeCount, 1);
    assert.equal(t.outcome.family, p.kind);
    assert.equal(t.outcome.observation_ref, a);
    assert.equal(t.outcome.index, index);
    assert.equal(t.action, issued.action_ref);
    assert.deepEqual(t.data, issued.data);
    assert.deepEqual(issued, p.actions[index]);
    assert.equal(index < 16, true);
    assert.equal(raw, b.source);
    assert.equal(e.source, raw);
    assert.equal(b.order, i + 1);
    assert.equal(b.level, before.level_epoch);
    assert.equal(b.index, index);
    assert.equal(b.owner, p.kind);
    assert.equal(raw.split(':frame:').at(-1), await publicFrameHash(b.frame));
    assert.equal(a.split(':frame:').at(-1), await publicFrameHash(e.frame));
    assert.equal(e.done, effects[i][5]);
    assert.equal(e.frames.length, effects[i][4]);
    if (i) assert.equal(records[i - 1].after.observation_ref, raw);
    if (index > 0) {
      const prior = tickets[i - 1];
      assert.equal(prior.actionIndex, index - 1);
      assert.equal(prior.planId, t.planId);
      assert.equal(prior.outcome.matched, true);
      assert.equal(prior.outcome.seal_prefix, false);
    }
    const test = p.delay ?? p.delays?.[index];
    const check = (mutate) => replay(code, r, b, e, mutate)[0];
    assert.deepEqual(replay(code, r, b, e), [final, r.completion]);
    if (!test) continue;
    const phase = phases.find((ph) => ph.at === raw);
    assert.equal(phase.after, a);
    assert.equal(phase.order, i + 1);
    assert.equal(phase.command, key(effects[i]));
    assert.equal(phase.index, index);
    assert.deepEqual(phase.rules, ['C24']);
    assert.equal(phase.origin, p.phasePlan.origin);
    assert.deepEqual(JSON.parse(phase.question), [test.question, test.supports, test.deadline]);
    assert.ok(phase.proof.every((v) => b.proof.includes(v)));
    assert.equal(test.deadline, after.revision);
    const row = x.rows.find((y) => y.order === i + 1);
    const sources = row.supports.map((j) => records[j - 1]);
    assert.deepEqual(
      test.supports,
      sources.map((q) => q.after.observation_ref),
    );
    for (const q of sources) {
      assert.equal(q.before.level_epoch, b.level);
      assert.ok(q.before.revision < r.before.revision);
      assert.equal(q.final.state.trail.at(-1).after, q.after.observation_ref);
      assert.equal(q.final.state.trail.at(-1).phase, 'preparation');
      assert.ok(q.final.state.trail.at(-1).change);
      assert.ok(test.proof.includes(q.after.observation_ref));
    }
    const reading = reviews.find((t) => t.source === raw);
    if (!reading) {
      assert.ok(!moto && (phase.credit || phase.matched === false));
      assert.equal(row.preferred, 'unread');
      continue;
    }
    const trail = index > 0 ? initial.state.trail : p.local.trail;
    const observed = moto ? 'entry' : String(color(e.frame, p.local.layout, step.cell));
    const settle = (history, cited = p.route_refs) =>
      settleDelay(test, history, test.question, cited, before, after, index, issued, observed);
    const result = settle(trail);
    assert.deepEqual(result, reading.verdict);
    assert.equal(row.preferred, result.unique ?? 'ambiguous');
    if (!moto && !p.local.layout.reference.palette.includes(color(b.frame, p.local.layout, step.cell)))
      occluded++;
    for (const origin of test.supports) {
      assert.equal(settle(trail.filter((t) => t.after !== origin)), undefined);
      assert.equal(
        settle(
          trail,
          p.route_refs.filter((v) => v !== origin),
        ),
        undefined,
      );
      losses.push({
        order: i + 1,
        revision: records.find((q) => q.after.observation_ref === origin).before.revision,
      });
    }
    returned.push([i + 1, row.preferred]);
    if (moto) {
      assert.ok(r.completion?.frameIndex != null);
      assert.equal(row.preferred, 'arrangement');
      assert.equal(before.level_epoch, final.known.completed);
      assert.ok(test.supports.every((v) => final.known.origins.includes(v)));
      const alterations = [
        (a) => {
          a[2].action_ref = 'ACTION6';
        },
        (a) => {
          a[7] = [];
        },
        (a) => {
          a[5].local.trail.splice(0, a[5].local.trail.length - 1);
        },
        ...test.supports.map((o) => (a) => {
          a[5].route_refs = a[5].route_refs.filter((x) => x !== o);
        }),
      ];
      for (const remove of alterations) {
        const state = check(remove);
        assert.notEqual(state.known?.completed, after.levels_completed);
        assert.equal(state.state.observedLaunch, true);
      }
      learned.push({ order: i + 1, placements: test.supports.length, entry: r.completion.frameIndex });
    } else {
      const old = initial.state?.pairs?.length ?? 0;
      if (!result.unique) assert.equal(final.state.pairs.length, old);
      if (final.state.pairs.length > old) {
        const pair = final.state.pairs.at(-1);
        assert.equal(pair.proof, a);
        assert.ok(test.supports.every((o) => pair.origins.includes(o)));
        const revisions = [
          (a) => {
            const p = a[5];
            (p.route?.[a[6]] ?? p.choice).interaction.input = 'ACTION5';
          },
          (a) => {
            a[5].local.commands = {};
          },
          (a) => {
            a[5].local.trail = [];
          },
          (a) => {
            a[5].route_refs = a[5].route_refs.filter((v) => v !== test.supports[0]);
          },
        ];
        for (const remove of revisions) assert.equal(check(remove).state.pairs.length, old);
        learned.push({ order: i + 1, commands: pair.commands, owner: pair.owner, supports: row.supports });
      }
    }
  }
  assert.equal(returned.length, reviews.length);
  assert.equal(x.rows.length, phases.length);
  let offset = 0;
  for (const [k, l] of x.current.levels.entries()) {
    if (k) {
      const first = records[offset],
        slot = moto ? 0 : 1;
      const r = records[offset + slot],
        proposal = r.proposal;
      const cited = proposal.route_refs;
      if (moto) {
        const prior = records[offset - 1].final.known;
        assert.equal(proposal.choice.kind, 'select');
        assert.equal(proposal.choiceFacts.reusedLaunch.ref, prior.ref);
        assert.ok([prior.ref, ...prior.origins].every((v) => cited.includes(v)));
        assert.equal(ref.commands[ref.levels.slice(0, k).reduce((s, t) => s + t.actions, 0)], 'ACTION5');
        assert.equal(ref.levels[k].actions, l.actions + 1);
      } else {
        assert.equal(first.proposal.local.transferred, true);
        assert.ok(first.proposal.choice.selecting);
        assert.equal(proposal.choice.selecting, false);
        const { local, choice } = proposal;
        const {
          cell: [u, v],
          controller,
        } = choice;
        assert.ok(
          local.pairs.every((pair) => [...pair.origins, pair.proof].every((ref) => cited.includes(ref))),
        );
        if (local.pattern) {
          const pair = local.pattern.pairs[v][u];
          assert.equal(pair.commands[controller.axis], r.issued.action_ref);
          assert.ok(cited.includes(pair.proof));
        } else {
          assert.equal(l.level, 2);
          const pair = local.pairs[0];
          assert.equal(controller.axis, pair.owner);
          assert.notEqual(controller.color, local.layout.reference.values[v][u]);
          assert.notEqual(r.issued.action_ref, pair.commands[pair.owner]);
          assert.equal(ref.commands[offset + slot], pair.commands[pair.owner]);
        }
      }
      assert.equal(tickets[offset + slot].outcome.matched, true);
      reuse.push({
        level: l.level,
        order: offset + slot + 1,
        input: x.commands[offset + slot],
        origin: moto
          ? records[offset - 1].final.known.completed
          : proposal.local.pairs.map(
              (p) => records.findIndex((t) => t.after.observation_ref === p.proof) + 1,
            ),
      });
    }
    offset += l.actions;
  }
  if (moto) {
    assert.deepEqual(
      learned.map((t) => t.placements),
      [2, 3, 4, 5, 5, 6],
    );
    assert.equal(ref.actions - x.actions, 5);
    assert.equal(ref.cuts.length, 6);
    assert.equal(ref.reason, 'target_levels_completed');
    assert.ok(beforeRun.controls.every((t) => t.stats.at(-1).level === 0));
    assert.equal(beforeRun.score, 1);
    assert.equal(beforeRun.changed, 1);
    assert.equal(beforeRun.erased, 1);
  } else {
    assert.equal(learned.length, 2);
    assert.equal(counterpart.reason, 'level_wall_time_budget');
    assert.equal(ref.reason, 'level_action_budget');
    assert.equal(ref.cuts.length, 8);
    assert.equal(ref.ceilings[0], counterpart.ceilings[0]);
    assert.ok(ref.ceilings[1] > counterpart.ceilings[1]);
    assert.equal(ref.levels[1].actions, ref.levels[1].limit);
    assert.equal(ref.levels[1].won, false);
    assert.equal(ref.delta.gesture, 2);
    assert.deepEqual(
      counterpart.cuts.map((t) => [strip(t.before), strip(t.excluded)]),
      ref.cuts.map((t) => [strip(t.before), strip(t.excluded)]),
    );
    for (const t of counterpart.recentCommands) {
      const e = ref.effects[t.index - 1];
      assert.deepEqual([e[0], e[7]], [t.id, t.family]);
    }
    const interaction = beforeRun.observation;
    const [initial, unchanged, last, both] = beforeRun.controls.map((c) => c.stats.at(-1));
    assert.notEqual(initial.center, interaction.visible);
    assert.equal(initial.hash, both.hash);
    assert.equal(unchanged.center, interaction.visible);
    assert.equal(unchanged.hash, interaction.afterRef.split(':frame:').at(-1));
    assert.notEqual(last.center, interaction.visible);
    assert.notDeepEqual(beforeRun.score, beforeRun.changed);
    assert.deepEqual(beforeRun.score, beforeRun.erased);
  }
  assert.equal(offset, x.actions);
  output.push({ code, learned, reuse, occluded, judged: returned.length, losses: losses.length });
}
if (process.argv.includes('--save'))
  writeFileSync(file('mesures.json'), JSON.stringify(output, null, 2) + '\n');
else assert.deepEqual(read('mesures'), output);
console.table(
  output.map((x) => ({
    code: x.code,
    returns: x.judged,
    removed: x.losses,
    learned: x.learned.length,
    reused: x.reuse.length,
  })),
);
