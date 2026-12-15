import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadRun } from '../rs09d/cadres.mjs';
import { x, sceneFrom } from '../rs09d/lecteur.mjs';
import { save, read } from './recueillir.mjs';

const initial = read('entree');
if (process.argv[2]) {
  const data = loadRun(join(process.argv[2], 'linked'));
  const compact = (frame) => frame.rows.map((r) => r.map((c) => c.toString(16)).join(''));
  const make = (idx) => [compact(data.actions[idx]), compact(data.actions[idx + 1])];
  const frames = make(261),
    controlled = make(142);
  const record = data.records.find((t) => t.kind === 'reason' && t.ref === data.actions[261].ref);
  const first = data.executed[261];
  assert.equal(record.linked.steps.length, 1);
  assert.deepEqual(record.linked.steps[0].relay, first.step.relay);
  const selected = data.executed[142];
  save('comparaisons', {
    frames,
    controlled,
    step: first.step.relay,
    after: first.a.observation_ref,
    previous: selected.b.observation_ref,
    returned: selected.a.observation_ref,
    direction: selected.action.action_ref,
    transfer: data.starts.find((t) => t.o.level_epoch === selected.b.level_epoch).h.transfer,
  });
}

const { frames, controlled, step, after, previous, returned, direction, transfer } = read('comparaisons');
const linked = read('linked');
const rows = (compact) => compact.map((s) => [...s].map((c) => Number.parseInt(c, 16)));
for (const keep of [true, false]) {
  const ctx = sceneFrom(initial),
    h = ctx.h;
  const rule = structuredClone(linked.reason);
  const before = x.decode(rows(frames[0]), ctx.shape, h),
    now = x.decode(rows(frames[1]), ctx.shape, h);
  assert.ok(!h.roles[before.active.ink].exchange);
  h.transport = {};
  h.relayField = {
    requirements: rule,
    water: [...ctx.scene.tiles].flatMap(([p, t]) =>
      t.uniform && ctx.o.palette[t.pixels[0]] === ctx.memory.support.medium ? [x.encode(p)] : [],
    ),
  };
  h.relay = [keep ? step : { ...step, action: 'different' }];
  x.learnDirectionalExchange(h, before, now, step.action, { ...ctx.o, observation_ref: after });
  assert.equal(!!h.relay, keep);
  assert.equal(h.roles[before.active.ink].exchange.actor, after);
}
const { readStraightExchange } = await import('../../../../src/sic/observed-exchange-range.ts');
for (const marked of [false, true]) {
  const ctx = sceneFrom(initial),
    h = x.fresh(5);
  h.transfer = structuredClone(transfer);
  h.available = ctx.h.available;
  h.goalInk = ctx.h.goalInk;
  x.restoreRoles(h, ctx.shape, ctx.o);
  const parse = (i) => x.decode(rows(controlled[i]), ctx.shape, h);
  const start = parse(0);
  h.plates = start.plates;
  for (const [id, t] of start.tiles) if (t.plateAccent !== null) h.switches[id] = t.plateAccent;
  if (marked) h.relayField = { access: true };
  const prior = parse(0),
    now = parse(1);
  const test = readStraightExchange(
    prior,
    now,
    h.roles[prior.active.ink].transpose,
    h.directions.find((d) => d.action === direction),
    ctx.shape,
    previous,
    returned,
    (i) => ctx.o.palette[i],
  );
  assert.equal(test?.gap, marked ? undefined : 4);
  assert.equal(linked.reason.inquiry.evidence.includes(returned), false);
}
console.log('Reversal guard and alternate context checked');
