import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const baseline = '02ade8a38c1aab610aa5bf4df838ebf1c94685b7';
const path = process.argv[2];
const log = (f) =>
  readFileSync(join(path, '08S/start', f), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const filename = url.split('/').at(-1).split('?')[0];
    const exports = {
      'compartment-growth.ts': 'selectUnprovedEncounter,readMeter',
      'observed-actor-composition.ts': 'decode,cooperativeCoverageOffer,draft,controlledRole',
    };
    if (url.includes('/sic/') && Object.hasOwn(exports, filename)) {
      const src = url.endsWith('?prior')
        ? execFileSync('git', ['show', baseline + ':src/sic/' + filename], {
            encoding: 'utf8',
            maxBuffer: 4194304,
          })
        : String(mod.source);
      return {
        ...mod,
        source:
          src +
          '\nexport {' +
          exports[filename].replace(url.endsWith('?prior') ? ',controlledRole' : '@', '') +
          '};',
      };
    }
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const tag = 'const facts = relations.map';
      assert.equal(String(mod.source).split(tag).length, 2);
      return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.mask===id)return; ' + tag) };
    }
    return mod;
  },
});
const dir = '../../../../src/sic/';
const [g, oldG, m, oldM] = await Promise.all(
  [
    'compartment-growth.ts',
    'compartment-growth.ts?prior',
    'observed-actor-composition.ts',
    'observed-actor-composition.ts?prior',
  ].map((f) => import(dir + f)),
);
hook.deregister();
function masked(mask, fn) {
  globalThis.mask = mask;
  try {
    return fn();
  } finally {
    delete globalThis.mask;
  }
}
const journal = log('UPST.jsonl.access'),
  clicks = journal.filter((t) => t.kind === 'click');
const gate = journal.find((t) => t.kind === 'gate'),
  admitted = journal.find((t) => t.kind === 'admitted');
assert.ok(admitted.admitted);
const now = gate.observation.observation_ref;
assert.equal(admitted.ref, now);
assert.equal(clicks[17].before.observation_ref, now);
assert.deepEqual(gate.rows, clicks[17].first);
assert.equal(clicks[17].after.levels_completed, 1);
const choice = (state, reader = g) =>
  state.calibration && state.meter && reader.readMeter(gate.rows, state.meter)
    ? (reader.selectUnprovedEncounter(state.calibration, gate.rows, now)?.gate.point ?? null)
    : null;
const prepare = (reader, omit = 0) => {
  const family = reader.createSicVerifyCompartmentGrowth();
  const changes = [];
  for (const { before, after, command, first, second } of clicks.slice(0, 17)) {
    if (before.revision === omit) continue;
    family.observePublicOutcome(before, after, command, first, second);
    if (before.revision >= 15) {
      const s = family.state();
      changes.push({
        gesture: before.revision,
        feeding: s.calibration?.feeding?.ref,
        clock: s.meter?.ref,
        encounter: s.calibration?.encounter?.ref,
        possible:
          s.calibration && s.meter && reader.readMeter(second, s.meter)
            ? (reader.selectUnprovedEncounter(s.calibration, second, after.observation_ref)?.gate.point ??
              null)
            : null,
      });
    }
  }
  return { state: family.state(), changes };
};
const { state, changes } = prepare(g);
const baselineChoice = choice(prepare(oldG).state, oldG);
assert.deepEqual(state.calibration, gate.calibration);
assert.deepEqual(state.meter, gate.meter);
const proof = gate.calibration.encounter.access;
assert.equal(proof.before, clicks[16].before.observation_ref);
assert.equal(proof.after, now);
assert.equal(proof.producer, 'ACTION6:' + clicks[16].command.data.x + ',' + clicks[16].command.data.y);
for (const ref of [proof.before, proof.after, state.meter.ref, state.calibration.feeding.ref])
  assert.ok(gate.refs.includes(ref));
assert.deepEqual(choice(state), gate.choice.gate.point);
assert.deepEqual(baselineChoice, choice(state));
assert.deepEqual(
  changes.map((t) => t.possible),
  [null, null, baselineChoice],
);
const drops = [];
for (const item of [15, 16, 17]) {
  const result = choice(prepare(g, item).state);
  assert.deepEqual(result, item === 16 ? baselineChoice : null);
  drops.push({ omitReturn: item, point: result });
}
for (const name of ['before', 'after', 'producer', 'role', 'C09', 'C24', 'C26']) {
  const copy = structuredClone(state);
  if (!name.startsWith('C')) copy.calibration.encounter.access[name] = '';
  const result = masked(name, () => choice(copy));
  assert.equal(result, null, name);
  drops.push({ withdrawn: name, point: result });
}
const room = {
  at: now,
  refs: gate.refs,
  point: choice(state),
  previous: baselineChoice,
  changes,
  proof,
  drops,
};
console.log('room', room.point, drops.slice(0, 3));

const actions = log('SS15.actions');
const material = log('SS15.actions.access');
const controllers = [];
const select = (sample, reader = m, direct = false) => {
  const { h, o, rows, remaining } = structuredClone(sample);
  const scene = reader.decode(rows, h.shape, h);
  if (!scene) return null;
  if (
    direct &&
    h.selectedAccess?.after === o.observation_ref &&
    h.selectedAccess.role === m.controlledRole(scene) &&
    h.directions.length < 4
  ) {
    const candidate = reader
      .draft(scene, h, o)
      .find(
        (t) =>
          t.kind === 'calibrate_actor_action' &&
          t.ink === scene.active.ink &&
          t.steps.length === 1 &&
          t.steps[0].select === undefined &&
          t.calibration?.firstEligible,
      );
    if (candidate) return candidate.steps[0].action;
  }
  return reader.cooperativeCoverageOffer(scene, h, o, rows, remaining)?.steps[0].action ?? null;
};
for (const [i, control] of material.entries()) {
  if (control.kind !== 'control') continue;
  const sample = material[i - 1],
    result = material[i + 1];
  assert.equal(sample.kind, 'active');
  assert.equal(result.kind, 'return');
  const access = control.offer.selectedAccess;
  assert.deepEqual(sample.h.selectedAccess, access);
  const j = actions.findIndex((t) => t.ref === control.ref);
  const event = actions[j];
  assert.equal(event.index, 0);
  assert.equal(event.strategy, control.offer.kind);
  assert.equal(access.after, event.ref);
  assert.equal(actions[j - 1].ref, access.before);
  assert.equal(actions[j - 1].action.id, 6);
  assert.equal(result.b.observation_ref, event.ref);
  assert.equal(result.a.observation_ref, actions[j + 1].ref);
  for (const id of ['C09', 'C24']) assert.ok(event.questions.includes(id));
  for (const ref of [access.before, access.after]) assert.ok(control.refs.includes(ref));
  const actual = control.offer.steps[0].action;
  assert.equal(actual.action_ref, 'ACTION' + event.action.id);
  const previous = select(sample, oldM);
  assert.deepEqual(select(sample), actual);
  assert.deepEqual(select(sample, oldM, true), actual);
  const cuts = [];
  for (const name of ['before', 'after', 'producer', 'role', 'C09', 'C24']) {
    const c = structuredClone(sample);
    if (!name.startsWith('C')) c.h.selectedAccess[name] = '';
    const proposed = masked(name, () => select(c));
    assert.deepEqual(proposed, previous, name);
    cuts.push({ name, proposed });
  }
  const decode = (rows) => m.decode(rows, sample.h.shape, structuredClone(sample.h)).active;
  const first = decode(result.first),
    second = decode(result.second);
  controllers.push({
    gesture: actions.slice(0, j + 1).filter((t) => t.level === event.level).length,
    level: event.level,
    access,
    actual,
    previous,
    from: first.cell,
    to: second.cell,
    sameActor: first.ink === second.ink,
    observed: result.a.observation_ref,
    cuts,
  });
}
assert.equal(controllers[0].gesture, 48);
// Probe the structural prerequisites on the newly selected image. No
// claim about an earlier image, or eligibility of another strategy.
const coverage = material
  .filter((t) => t.kind === 'active')
  .map(({ h, rows, o }) => {
    const {
      pitch: p,
      phase: [left, top],
      floor,
    } = h.shape;
    const groups = new Map();
    for (let y = top; y + p <= rows.length; y += p)
      for (let x = left; x + p <= rows[0].length; x += p) {
        const tile = rows.slice(y, y + p).flatMap((row) => row.slice(x, x + p));
        const center = Math.floor(tile.length / 2);
        if (tile[center] === tile[0] || tile.some((v, i) => i !== center && v !== tile[0])) continue;
        const id = JSON.stringify(tile);
        const info = groups.get(id) ?? { n: 0, exit: tile[center] === floor };
        info.n++;
        groups.set(id, info);
      }
    const pairs = [...groups.values()].filter((t) => t.n === 2);
    return {
      at: o.observation_ref,
      known: h.directions.length,
      exits: pairs.filter((t) => t.exit).length,
      pieces: pairs.filter((t) => !t.exit).length,
    };
  });
console.log({
  views: coverage.length,
  noPair: coverage.filter((t) => !t.pieces).length,
  afterCalibration: coverage.filter((t) => t.known === 4 && !t.pieces).length,
});
console.log(controllers.map((t) => [t.gesture, t.previous?.action_ref, t.actual.action_ref, t.from, t.to]));
writeFileSync(
  new URL('contrastes.json', import.meta.url),
  JSON.stringify({ room, controllers, coverage }, null, 2) + '\n',
);
