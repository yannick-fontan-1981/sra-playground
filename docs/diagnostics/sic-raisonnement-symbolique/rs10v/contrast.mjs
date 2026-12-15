// Replay of decisions on recorded public images. No solver, game or reward.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { observeUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
import { citePreparation } from '../../../../src/sic/inner-voice-use-chain.ts';
import { visible, learn, consider, alternative } from './visible.mjs';
import { contrast, judge } from './interference.mjs';
const gz = (name) => JSON.parse(gunzipSync(readFileSync(new URL(name + '.json.gz', import.meta.url))));
const history = gz('visible-history');
for (const f of history) assert.equal(await publicFrameHash(f.rows), f.ref.split(':').at(-1));
const initial = history.at(-1);
const prior = learn(history.slice(0, -1));
const prediction = consider(initial, prior);
const { risk } = prediction;
const forecast = prediction.candidates.map((t) => [t.approach, t.input, risk.command].filter(Boolean));
const initialRead = visible(initial);
const counterpart = initialRead.surfaces.filter(
  (x) => initialRead.bodies.some((b) => b.at === x.at) && x.at !== risk.support,
);
const priorScenes = history.slice(0, -1).map(visible).filter(Boolean);
const seenPattern = (pattern) =>
  priorScenes.filter((s) => s.surfaces.some((t) => t.pattern === pattern)).length;

// All of the above is computed before the outcomes are loaded.
const { saved, trials } = gz('observations');
assert.deepEqual(initial.rows, trials[0].rows);
for (const f of trials.slice(1)) assert.equal(await publicFrameHash(f.rows), f.ref.split('-').at(-1));
for (const f of saved) assert.equal(await publicFrameHash(f.rows), f.ref.split(':').at(-1));
const [first, second, third] = saved.slice(-3);
assert.equal(first.ref, initial.ref);
const choice = alternative(first, second, prior);
const observe = (i, j = i + 1) => alternative({ ...trials[i], cmd: trials[j].cmd }, trials[j], prior);
const active = observe(1);
assert.ok(active && !active.answer.chosen.approach);
const { from, dest, contact } = active.answer.chosen;
const bodyAt = (s, k) => s.bodies.find((b) => b.at === k);
const at = (i) => visible(trials[i]);
const uncovered = (i) => !bodyAt(at(i), from) && bodyAt(at(i), dest)?.ink === bodyAt(initialRead, from).ink;
const loc = (p, g) => Math.floor((p[1] - g.y) / g.pitch) * 64 + Math.floor((p[0] - g.x) / g.pitch);
function changed(a, b) {
  const sites = new Set(),
    g = visible(a).grid;
  a.rows.forEach((row, y) =>
    row.forEach((v, x) => {
      if (v !== b.rows[y][x]) sites.add(loc([x, y], g));
    }),
  );
  return [...sites].sort((a, b) => a - b);
}
const neighbors = (at) => [at + 1, at - 1, at + 64, at - 64];
function reading(i) {
  const a = trials[i],
    b = trials[i + 1],
    s = at(i),
    t = at(i + 1);
  assert.equal(b.cmd, risk.command);
  const sites = changed(a, b);
  const sameBodies = JSON.stringify(s.bodies) === JSON.stringify(t?.bodies);
  const local = sites.includes(from) && sites.filter((n) => neighbors(risk.support).includes(n)).length > 1;
  const other = counterpart.some((m) => neighbors(m.at).some((n) => sites.includes(n)));
  const result = !sameBodies
    ? null
    : !sites.length
      ? 'none'
      : local && other
        ? 'both'
        : local
          ? 'local'
          : other
            ? 'other'
            : null;
  const settings = {
    blocker: String(bodyAt(s, from) ? from : bodyAt(s, dest) ? dest : ''),
    actors: JSON.stringify([s.actors, s.active]),
    supports: JSON.stringify(s.surfaces.map((x) => [x.at, x.pattern])),
    remaining: JSON.stringify(s.bodies.filter((x) => x.at !== from && x.at !== dest)),
    backdrop: JSON.stringify(
      a.rows.map((row, y) =>
        row.map((v, x) => ([from, dest, contact].includes(loc([x, y], s.grid)) ? null : v)),
      ),
    ),
  };
  return { result, sites, settings, witness: b.cmd, ref: b.ref };
}
const blocked = reading(1),
  released = reading(4),
  restored = reading(8),
  occupiedByActor = reading(10);
const pair = contrast('blocker', blocked, released);
const reverse = contrast('blocker', released, restored);
const confounded = contrast('blocker', blocked, occupiedByActor);
const chain = (i, end) => {
  const start = observe(i);
  let p = start.answer.use;
  const steps = [];
  for (let j = i + 2; j <= end; j++) {
    const action = trials[j].cmd;
    const refs =
      action === p.consumer ? citePreparation([p], trials[j - 1].ref, action, p.condition)?.refs : undefined;
    p = observeUse(p, {
      scope: p.scope,
      condition: p.condition,
      before: trials[j - 1].ref,
      after: trials[j].ref,
      action,
      present: uncovered(j),
      effect: action === p.consumer ? ['local', 'both'].includes(reading(j - 1).result) : undefined,
    });
    steps.push({ action, status: p.status, refs });
  }
  return steps;
};
const labels = (m) => m.answers.map((x) => [x.model, x.status]);
const afterBlock = judge(risk, second.ref, changed(first, second).length ? null : 'none', false);
const afterRelease = judge({ ...risk, source: trials[4].ref }, released.ref, released.result, true);
const noProof = { ...prior, laws: [] };
const opposite = { ...prior, laws: [...prior.laws, { ...prior.laws[0], rotation: 3 }] };
const observeChoices = (knowledge) => !!alternative(first, second, knowledge);
const result = {
  mode: 'archived public observations and controlled contrasts, offline',
  acquired: {
    priorImages: history.length - 1,
    motion: prior.motion.length,
    push: prior.push.length,
    laws: prior.laws,
    unresolved: prior.unresolved.length,
    matchedPatternReadings: seenPattern(initialRead.surfaces.find((s) => s.at === risk.support).pattern),
    otherPatternReadings: counterpart.map((s) => seenPattern(s.pattern)),
  },
  before: {
    initial: initial.ref,
    detectedBodies: initialRead.bodies.length,
    detectedGoals: initialRead.goals.length,
    support: risk.support,
    conflict: risk.conflicts.map((c) => [c.item, c.resident]),
    commands: forecast,
    questions: [...risk.conflicts.map((c) => c.q.id), risk.competing.id, risk.joint?.id],
  },
  firstReturn: {
    recorded: [first.cmd, second.cmd],
    same: JSON.stringify(first.rows) === JSON.stringify(third.rows),
    next: choice.answer.chosen.approach,
    questions: [choice.answer.unlock.id, ...choice.answer.use.links],
    considered: labels(afterBlock),
  },
  control: {
    trials: trials.map((t) => t.cmd).slice(1),
    paired: pair,
    reverse,
    sameImageAfterReturn: JSON.stringify(trials[1].rows) === JSON.stringify(trials[8].rows),
    localAndPeerChanges: released.sites,
    alternativeWithActor: {
      present: at(10).active === from,
      sites: occupiedByActor.sites,
      acceptedAsPair: !!confounded,
    },
    assessed: labels(afterRelease),
    use: chain(1, 5),
    directUse: chain(8, 11),
  },
  limits: {
    withoutTurn: observeChoices(noProof),
    contradictoryTurn: observeChoices(opposite),
    withoutPush: observeChoices({ ...prior, push: [] }),
    noMovementProof: observeChoices({ ...prior, motion: [] }),
    withoutObservation: labels(judge(risk, second.ref, null, false)),
    withdrawals: Object.fromEntries(
      ['C06', 'C13', 'C21', 'C23', 'C26', 'C28'].map((x) => [x, !!alternative(first, second, prior, x)]),
    ),
  },
};
writeFileSync(new URL('contrast.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log({
  forecast,
  changed: released.sites,
  paired: pair?.outcomes,
  reverse: reverse?.outcomes,
  acceptedConfound: !!confounded,
  chain: result.control.use.map((x) => x.status),
  direct: result.control.directUse.map((x) => x.status),
  ...result.limits,
});
