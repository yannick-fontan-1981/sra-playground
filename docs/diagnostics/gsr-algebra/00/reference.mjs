// Frozen diagnostic of RS-11H. No game, solver or future observations in the predictor.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { assessPropertyTransition, predictPropertyRule } from '../../../../src/logos-engine/v6-transition-learning.ts';
import { contourCheck, contourGuard } from '../../../../src/sic/contour-motion.ts';
import { quarterTurn } from '../../../../src/sic/contour-geometry.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import { valueInformation } from '../../../../src/sic/inner-voice-information.ts';

const read = path => readFileSync(new URL(path, import.meta.url));
const json = path => JSON.parse(read(path));
const fixtures = '../../../../tests/fixtures/gsr-algebra/';
const rs = '../../sic-raisonnement-symbolique/';
const { archive, limits, click } = json(fixtures + 'protocol.json');

// Independent exhaustive reference over supplied columns. Keep all minimal determinants.
function minimal(rows) {
  const keys = Object.keys(rows[0].features);
  assert.ok(keys.length <= limits.maxColumns);
  const answers = [];
  for (let n = 1; n <= limits.maxFeatures; n++) {
    for (let mask = 1; mask < 2 ** keys.length; mask++) {
      const set = keys.filter((_, i) => mask & (1 << i));
      if (set.length !== n || answers.some(a => a.every(k => set.includes(k)))) continue;
      const table = new Map();
      const fits = rows.every(({ features, result }) => {
        const values = set.map(k => features[k]);
        assert.ok(values.every(Number.isSafeInteger));
        const key = JSON.stringify(values);
        if (table.has(key)) return table.get(key) === result;
        table.set(key, result);
        return true;
      });
      if (fits) answers.push(set);
    }
  }
  return answers;
}

const rows = click.x.map((x, i) => ({
  features: { color: click.initial, x, neighbor: click.neighbor[i] }, result: click.result[i],
}));
const withDecoy = rows.map(({ features, result }) => ({
  features: { ...features, decoy: features.neighbor + click.decoyOffset }, result,
}));
const probe = { color: click.initial, ...click.probe };
assert.deepEqual(minimal(rows.slice(0, 2)), [['color'], ['x'], ['neighbor']]);
assert.deepEqual(minimal(rows), [['neighbor']]);
assert.deepEqual(minimal(rows.map(({features: { color, x }, result}) => ({ features: {color, x}, result }))), []);
assert.deepEqual(minimal(withDecoy), [['neighbor'], ['decoy']]);
for (const [result, key] of [[3, 'neighbor'], [4, 'decoy']])
  assert.deepEqual(minimal([...withDecoy, {features: probe, result}]), [[key]]);
assert.deepEqual(minimal([0,1,2,3].map(i => ({
  features: {a: i & 1, b: i >> 1}, result: (i & 1) ^ (i >> 1),
}))), [['a','b']]);

// Only pass neutral observations to the current engine. Each trial resets the clicked cell.
async function replay(constant) {
  let rules = [];
  const timeline = [], forecasts = [];
  for (const [i, {features: {x, neighbor, color}, result}] of rows.entries()) {
    const cell = (at, value) => ({
      position: [at, 2], mask: [[0, 0]], signature: {palette_value: value, area: 1},
    });
    const view = (value, side) => ({
      observation_ref: 'trial/' + i + '/' + side, coordinate_basis: 'grid', level_epoch: 1,
      entities: [cell(x, value), cell(x + 1, neighbor)],
    });
    const input = { action_ref: 'ACTION6', data: { x, y: 2 } };
    const before = view(color, 'before');
    const predictions = await Promise.all(rules.map(rule => predictPropertyRule(rule, before, input)));
    forecasts.push(predictions.filter(p => p.predictive_use_allowed).map(p => p.expected_properties.palette_value));
    const step = await assessPropertyTransition(before, view(constant ? 3 : result, 'after'), input, rules);
    rules = step.property_rules;
    timeline.push(rules.map(r => [r.status, r.predictive_use_allowed]));
  }
  return {timeline, forecasts};
}
const baseline = await replay(true), experiment = await replay(false);
const {timeline: fixed} = baseline, {timeline: conditional} = experiment;
assert.deepEqual(baseline.forecasts, [[], [], [3], [3], [3], [3], [3], [3]]);
assert.deepEqual(experiment.forecasts, [[], [], [3], [], [], [], [], []]);
assert.deepEqual(fixed[0], [['candidate', false]]);
assert.deepEqual(conditional.slice(0,2), fixed.slice(0,2));
for (const step of fixed.slice(1)) assert.deepEqual(step, [['mechanism_acquired', true]]);
for (const step of conditional.slice(2)) assert.deepEqual(step, [['refuted',false], ['refuted',false]]);

// Historical discrepancy. Compare just the external grip pixels, independently of the game.
const raw = read(fixtures + 'hdl3-l4-26.json.gz');
assert.equal(createHash('sha1').update('blob ' + raw.length + '\0').update(raw).digest('hex'), archive.blob);
const { m, s, f, out, b, a } = JSON.parse(gunzipSync(raw));
const prefix = json(rs + 'rs11h/next.json');
assert.equal(prefix.find(t => !t.matched).i, 26);
assert.equal(b.observation_ref, 'obs/25/' + await publicFrameHash(f));
assert.equal(a.observation_ref, 'obs/26/' + await publicFrameHash(out));
assert.equal(m.latest, b.observation_ref);
assert.equal(s.input, prefix.at(-1).action);
assert.equal(s.fit.exposure.reason, prefix.at(-1).expect);
assert.equal(contourGuard(m, s, f), true);
assert.equal(contourCheck(m, s, out, a.observation_ref), false);

const [cx, cy] = handlePoint(m.grid, m.pose.actors[m.pose.active]);
const d = m.grid.pitch, r = d >> 1;
function extensions(frame) {
  const points = [];
  for (let y = -r-2; y <= r+2; y++) for (let x = -r-2; x <= r+2; x++) {
    if (Math.max(Math.abs(x),Math.abs(y)) <= r) continue;
    const pixel = frame[cy+y]?.[cx+x];
    if (pixel == null || pixel < 0) return null;
    if (pixel === m.ink) points.push([x,y]);
  }
  return points;
}
const turn = points => points.map(([x,y]) => [-y,x]).sort(([x,y],[u,v]) => y-v || x-u);
const before = extensions(f), after = extensions(out);
assert.equal(before.length,4);
assert.notDeepEqual(before,after);
assert.deepEqual(turn(before),after);
assert.deepEqual(quarterTurn(m.contours.actor,d).edges.map(e => e.side), [64]);
const masked = structuredClone(out);
masked[cy + after[0][1]][cx + after[0][0]] = -1;
assert.equal(extensions(masked),null);

// SS10 costs are from the archived comparison. The change of one possible success is synthetic.
const spatial = json(rs + 'rs05h/spatial.json');
for (const variant of ['full','manual','mirror','palette']) {
  const {value:v} = spatial[variant].information;
  assert.deepEqual(valueInformation(v.worlds,v.common,v.conditional),v);
  assert.equal(v.decision,'common');
}
const {value:v} = spatial.full.information;
assert.equal(valueInformation(v.worlds,{...v.common,wins:1},v.conditional).decision,'invest');

// P18. Two roles require distinct objects. Undefined is not an empty domain.
const allocate = (y, budget=limits.assignmentNodes) => jointAssignments(
  [[0],y],[],[{id:'distinct', holds:([x,y])=>x!==y}],budget);
assert.deepEqual(allocate([0,1]).possible.map(p=>p.values),[[0,1]]);
assert.equal(allocate([0]).status,'conflict');
assert.equal(allocate(()=>undefined).reason,'model');
assert.equal(allocate([0,1],0).reason,'budget');

console.log(JSON.stringify({
  baseline, experiment, supplied: minimal(rows), ambiguous: minimal(withDecoy),
  HDL3:{step:26, expected:s.fit.exposure.reason, matched:false, before, after},
  SS10:v, P18:['supported','conflict','incomplete/model','incomplete/budget'],
},null,2));
