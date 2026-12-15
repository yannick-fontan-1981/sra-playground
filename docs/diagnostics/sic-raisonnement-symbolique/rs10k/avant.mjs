import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { createMeasureAndMatch } from '../../../../src/sic/measure-and-match.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { locateDisplays, observeLinks } from '../../../../src/sic/linked-displays.ts';
const folder = join(process.argv[2], '09G/frozen'),
  read = (n) => readFileSync(join(folder, 'PRSM' + n), 'utf8').trim();
const raw = read('.actions.field').split(/\r?\n/).map(JSON.parse),
  tickets = read('.actions').split(/\r?\n/).map(JSON.parse);
const baseline = JSON.parse(read('-active.json'));
const starts = raw.filter((t) => t.kind === 'start'),
  moves = raw.filter((t) => t.kind === 'action');
const obs = (i) => {
  const u = moves[i],
    l = tickets[i].level;
  return { ...starts[l - 1].o, revision: i + 1, observation_ref: u.ref, frame_hash: u.ref.slice(-16) };
};
const family = createMeasureAndMatch(),
  cases = [];
for (const [i, u] of moves.entries()) {
  const o = obs(i),
    rows = u.rows;
  assert.equal(o.frame_hash, await publicFrameHash(rows));
  const prior = structuredClone(family.state());
  const proposal = await family.propose(o, rows, [], baseline.cap);
  assert.ok(proposal);
  assert.equal(proposal.trial.control, u.plan.coherenceForecast.control);
  assert.deepEqual(proposal.actions[0].data, tickets[i].action.data);
  const { trial, context, layout } = proposal;
  const scene = observeLinks(rows, layout);
  const q = {
    order: i + 1,
    level: o.level_epoch,
    source: o.observation_ref,
    rows,
    trial,
    scene,
    rejected: prior.local?.tried?.[context] ?? [],
    state: prior,
    prior: proposal.prior ?? null,
    refs: proposal.route_refs,
  };
  if (i + 1 < moves.length) {
    const a = obs(i + 1),
      next = moves[i + 1].rows;
    const ret = await family.after(proposal, 0, o, a, rows, next);
    q.status = ret.resolutionObservation.status;
    await family.record(o, a, proposal.actions[0], rows, next, proposal, 0);
  }
  cases.push(q);
}
const result = {
  revision: baseline.revision,
  trace: baseline.trace,
  levels: baseline.levels.map(({ level, actions, won, trace }) => ({ level, actions, won, trace })),
  cap: baseline.cap,
};
console.log(
  result.revision,
  result.levels.map((l) => l.actions),
  cases.length,
  cases.filter((c) => c.status === 'contradicted').map((c) => c.order),
);
assert.equal(cases.length, 28);
assert.equal(cases[16].status, 'contradicted');
const path = (f) => new URL(f, import.meta.url);
writeFileSync(path('avant.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
writeFileSync(
  path('decisions.json.gz'),
  gzipSync(JSON.stringify({ cases, initial: starts.map((s) => s.o) }), { level: 9 }),
  { flag: 'wx' },
);
