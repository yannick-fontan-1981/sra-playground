// Contrefactuels locaux. Les entrées jusqu'au geste examiné sont toutes imposées.
// Le lecteur reconstruit son état à partir des images modifiées, y compris le compteur.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

let omit = false;
globalThis.omitOpening = (id) => omit && id === 'C12';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const s = String(mod.source),
      key = 'const facts = relations.map';
    assert.equal(s.split(key).length, 2);
    return { ...mod, source: s.replace(key, 'if(globalThis.omitOpening(id))return;' + key) };
  },
});
const { readMarkerField, nextMarkerStep, assessMarkerStep, retainMarkerStep, markerDirections } =
  await import('../../../../src/sic/observed-marker-field.ts');
const { markerArrival } = await import('../../../../src/sic/marker-arrival.ts');
hook.deregister();
const records = JSON.parse(readFileSync(process.argv[2])),
  expected = JSON.parse(readFileSync(new URL('avant.json', import.meta.url)));
const commands = markerDirections.map((d) => d[0]);
const inputs = (t) => t.available.map((id) => ({ action_ref: 'ACTION' + id, data: {} }));
let original = readMarkerField(records[0].b, 6, ['prior'], commands);
const steps = records.map((t, i) => {
  const step = nextMarkerStep(original, t.b, inputs(t), 98 - i);
  assert.equal(step.command.action_ref, t.command);
  if (!t.credit)
    original = retainMarkerStep(
      original,
      step,
      assessMarkerStep(original, step, t.b, t.a),
      'after/' + (i + 1),
      t.a,
    );
  return step;
});
function display(name, twist, pitch, x0, y0, shift) {
  const source = readMarkerField(records[0].b, 6, ['prior'], commands).scene;
  const [l, t, r, b] = source.ground,
    w = (r - l + 1) / source.pitch,
    h = (b - t + 1) / source.pitch;
  const project = ([x, y]) => (twist === 1 ? [h - 1 - y, x] : twist === 2 ? [w - 1 - x, h - 1 - y] : [x, y]);
  const pixel = (x, y) => {
    const [u, v] = project([x, y]);
    return [x0 + pitch * u, y0 + pitch * v];
  };
  const point = ([x, y]) => pixel((x - l - 1) / source.pitch, (y - t - 1) / source.pitch).map((n) => n + 1);
  function image(rows) {
    if (!twist) return rows;
    const board = rows.map((row, i) => (i <= 51 ? row.map(() => rows[0][0]) : row.slice()));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [u, v] = pixel(x, y);
        for (let i = 0; i < pitch; i++)
          for (let j = 0; j < pitch; j++) {
            board[v + i][u + j] =
              i < source.pitch && j < source.pitch
                ? rows[t + y * source.pitch + i][l + x * source.pitch + j]
                : rows[t][l];
          }
      }
    return board.map((row) => row.map((v) => (v + shift) % 16));
  }
  const transform = (s) => {
    const { command, target, landing, followsMobile } = s;
    const [id, dx, dy] = markerDirections.find((d) => d[0] === command.action_ref) ?? [
      command.action_ref,
      0,
      0,
    ];
    const [a, b] = project([0, 0]),
      [u, v] = project([dx, dy]);
    const action_ref = markerDirections.find((d) => d[1] === u - a && d[2] === v - b)?.[0] ?? id;
    return {
      command: { ...command, action_ref },
      target: { ...target, point: point(target.point) },
      landing: landing && point(landing),
      followsMobile,
    };
  };
  return {
    name,
    project: point,
    snapshots: records.map((t, i) => ({ ...t, b: image(t.b), a: image(t.a), step: transform(steps[i]) })),
  };
}
function compare(presentation, cut) {
  omit = cut;
  const { snapshots, project } = presentation;
  let field = readMarkerField(snapshots[0].b, 6, ['prior'], commands);
  assert.ok(field);
  const rows = [];
  for (const [i, t] of snapshots.entries()) {
    const g = i + 1;
    if ([37, 51, 73, 80].includes(g)) {
      assert.deepEqual(field.at, project(expected[i].at));
      const choice = nextMarkerStep(field, t.b, inputs(t), 98 - i);
      const cycle = field.mobile?.cycle;
      if (cut) {
        assert.ok(!cycle && !choice?.mobileContact);
      } else {
        assert.ok(cycle?.cadence);
        assert.equal(choice?.mobileContact?.turns, expected[i].predicted);
        assert.deepEqual(choice.target.point, project(expected[i].goal));
      }
      const row = {
        g,
        from: field.at,
        first: choice?.command.action_ref ?? null,
        landing: choice?.landing ?? null,
        goal: choice?.target.point ?? null,
        probe: !!choice?.mobileSample,
        phase: cycle?.phase,
        source: cycle?.cadence.question.source,
        contact: choice?.mobileContact,
      };
      if (!cut && g === 37) {
        const { scene, at } = field;
        const moves = markerDirections.map(([id, x, y]) => ({
          command: { action_ref: id, data: {} },
          x: scene.pitch * x,
          y: scene.pitch * y,
        }));
        const input = { at, sites: new Set(scene.sites), moves, remaining: 16, cycle };
        const normal = markerArrival(input);
        assert.equal(normal.depth, 14);
        assert.equal(normal.delay.elapsed, 8);
        assert.equal(markerArrival({ ...input, remaining: 15 }), undefined);
        const neutral = markerArrival({
          ...input,
          moves: [...moves, { command: { action_ref: 'assumed-neutral', data: {} }, x: 0, y: 0 }],
        });
        assert.equal(neutral.depth, 9);
        const shifts = Array.from(
          { length: cycle.positions.length },
          (_, phase) => markerArrival({ ...input, cycle: { ...cycle, phase } })?.depth,
        );
        row.delay = { direct: 6, neutral: neutral.depth, shifts };
      }
      rows.push(row);
    }
    if (!t.credit) {
      const result = assessMarkerStep(field, t.step, t.b, t.a);
      assert.equal(result.kind, expected[i].actual, presentation.name + ' ' + g);
      field = retainMarkerStep(field, t.step, result, 'after/' + g, t.a);
    }
  }
  return rows;
}
const comparisons = [];
for (const view of [
  display('mesure', 0, 4, 10, 12, 0),
  display('quart de tour', 1, 4, 19, 4, 3),
  display('demi-tour et pas élargi', 2, 5, 4, 9, 7),
]) {
  const active = compare(view, false),
    withdrawn = compare(view, true);
  const diffs = active.filter((r, i) => r.first !== withdrawn[i].first).map((r) => r.g);
  comparisons.push({ name: view.name, active, withdrawn, diffs });
  console.log(
    view.name,
    active.map((r) => [r.g, r.first, r.source, r.contact?.turns, r.contact?.delay]),
    withdrawn.map((r) => r.first),
    diffs,
  );
}
writeFileSync(new URL('transferts.json', import.meta.url), JSON.stringify(comparisons, null, 2) + '\n');
