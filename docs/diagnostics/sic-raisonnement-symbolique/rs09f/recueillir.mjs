import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadRun } from '../rs09d/cadres.mjs';

export const save = (name, data) =>
  writeFileSync(new URL(name + '.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
export const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)));
export function frameFrom(run, epoch = 8) {
  const { o, rows, h, remaining } = run.starts.find((t) => t.o.level_epoch === epoch);
  const shape = run.records.find((t) => t.kind === 'scene' && t.o === o.observation_ref).shape;
  const { entities, provenance, unknowns, ...stamp } = o;
  const compact = rows.map((r) => r.map((c) => c.toString(16)).join(''));
  return { o: stamp, shape, compact, transfer: h.transfer, remaining };
}
export function extract(run) {
  const frame = frameFrom(run),
    begin = run.actions.findIndex((t) => t.ref === frame.o.observation_ref);
  assert.equal(begin, 258);
  const records = run.records.filter((t) => t.kind === 'reason' && t.reason.inquiry);
  const reason = records[0].reason;
  assert.equal(frame.o.observation_ref, reason.source);
  const first = run.actions[begin];
  const proof = [
    ...new Set([
      reason.source,
      frame.transfer.verifiedRoster.observation,
      frame.transfer.support.evidence,
      ...reason.inquiry.evidence,
    ]),
  ];
  assert.ok(proof.every((r) => first.refs.includes(r)));
  const samples = run.records
    .filter((t) => t.kind === 'span')
    .map((t) => {
      const i = run.actions.findIndex((a) => a.ref === t.last.before);
      assert.ok(i >= begin && run.actions[i + 1]?.ref === t.last.after);
      const b = t.step.before,
        a = t.step.after,
        actor = t.step.actor;
      const p = b.actors[actor],
        q = a.actors[actor];
      const category = b.actors.includes(q) ? 'actor' : 'cargo';
      const length = Math.abs((p % 64) - (q % 64)) + Math.abs((p >> 6) - (q >> 6));
      const delta = (q - p) / length,
        line = Array.from({ length: length - 1 }, (_, j) => p + (j + 1) * delta);
      const at = (c) => {
        const {
          phase: [u, v],
          pitch,
        } = frame.shape;
        const y = (c >> 6) * pitch + v,
          x = (c % 64) * pitch + u;
        return run.actions[i].rows.slice(y, y + pitch).flatMap((r) => r.slice(x, x + pitch));
      };
      const gap = line.filter((c) =>
        at(c).every((v) => frame.o.palette[v] === frame.transfer.support.medium),
      ).length;
      assert.deepEqual(t.actual, a);
      assert.ok(t.proceed && t.last.result);
      const action = run.tickets[i];
      assert.equal(t.step.action, 'ACTION' + action.action.id);
      return {
        at: i + 1 - begin,
        category,
        p,
        q,
        length,
        gap,
        retained: t.retained,
        ...t.last,
        certificate: action.digest,
      };
    });
  return {
    summary: run.summary,
    first: { proof, ticket: run.tickets[begin] },
    reason,
    samples,
    commands: run.tickets.slice(begin).map((t) => [t.action, t.index, t.ref, t.digest]),
  };
}
if (process.argv[1]?.endsWith('recueillir.mjs') && process.argv[2]) {
  const root = process.argv[2],
    closed = loadRun(join(root, 'active'));
  const witness = extract(closed);
  save('entree', frameFrom(closed));
  save('incident', {
    summary: witness.summary,
    first: witness.first,
    samples: witness.samples,
    divergence: closed.tickets[262],
  });
  for (const folder of process.argv.slice(3)) {
    const run = loadRun(join(root, folder));
    assert.deepEqual(frameFrom(run), frameFrom(closed));
    assert.deepEqual(run.tickets.slice(0, 258), closed.tickets.slice(0, 258));
    const current = extract(run);
    assert.deepEqual(current.reason.exposure, witness.reason.exposure);
    save(folder, current);
    console.log(
      folder,
      current.summary.credit,
      current.samples.map((t) => [t.at, t.length, t.gap, t.left]),
    );
  }
}
