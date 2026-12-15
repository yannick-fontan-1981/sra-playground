import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const points = JSON.parse(readFileSync(new URL('points.json', import.meta.url)));
const functions = new Set(Object.values(points).flatMap((row) => row.items.map((t) => t.label)));
export const decode = (p) => JSON.parse(gunzipSync(readFileSync(p + '.gz')));
export const command = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
export const sourceRevision = (ref) => Number(ref.split(':revision:').at(-1).split(':')[0]);
export async function inspect(file, r) {
  const { code, effects, actions, authority } = r;
  const packet = decode(file + '.' + code + '.rs'),
    frames = decode(file + '.' + code + '.frames');
  const { records, errors, loaded } = packet;
  assert.equal(actions, authority);
  assert.equal(packet.code, code);
  assert.deepEqual(loaded, Object.keys(points).sort());
  assert.deepEqual(errors, []);
  assert.equal(records.length, actions);
  assert.equal(frames.length, actions);
  assert.equal(effects.length, actions);
  const byRevision = new Map();
  for (const [k, t] of records.entries()) {
    const e = effects[k],
      ret = t.actual.outcome;
    assert.equal(t.order, k + 1);
    assert.equal(t.ref.split(':frame:').at(-1), await publicFrameHash(frames[k]));
    const revision = sourceRevision(t.ref);
    assert.equal(t.decisionRevision + t.index, revision);
    assert.equal(ret.index, t.index);
    assert.equal(t.actual.outcomeCount, 1);
    assert.equal(t.family, e[7]);
    assert.equal(ret.family, t.family);
    assert.equal(t.actionRef, 'ACTION' + e[0]);
    if (e[0] === 6) assert.deepEqual(t.data, e[1]);
    assert.ok(t.index >= 0 && t.index < t.length);
    assert.ok(t.digest.length > 0);
    if (t.index) {
      const prev = records[k - 1];
      assert.equal(prev.index, t.index - 1);
      assert.equal(prev.decisionRevision, t.decisionRevision);
      assert.equal(prev.actual.outcome.observation_ref, t.ref);
    }
    for (const moment of [t.before, t.after]) {
      for (const [label, n] of Object.entries(moment.functions)) {
        assert.ok(functions.has(label), label);
        assert.ok(Number.isSafeInteger(n) && n > 0);
      }
      for (const { source, terms, id } of moment.questions) {
        const facts = terms.map((terms) => ({ source, terms }));
        const witness = expectedCoherences(source, facts, id).next().value;
        assert.ok(witness && witness.id === id);
      }
    }
    assert.ok(!byRevision.has(revision));
    byRevision.set(revision, t);
  }
  for (const d of r.relations.impact.decisions) {
    const ticket = byRevision.get(d.revision);
    assert.ok(ticket, d.revision);
    assert.equal(command(effects[ticket.order - 1]), d.command);
  }
  for (const phase of r.relations.phases) {
    const t = byRevision.get(phase.revision);
    assert.equal(phase.at, t.ref);
    assert.equal(phase.after, t.actual.outcome.observation_ref);
    assert.equal(phase.family, t.family);
    assert.equal(phase.index, t.index);
  }
  return { records, frames };
}
if (import.meta.main) {
  const file = process.argv[2];
  const traces = readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  for (const t of traces) {
    const { records } = await inspect(file, t);
    console.log({
      code: t.code,
      actions: t.actions,
      frames: records.length,
      receipts: t.relations.impact.decisions.length,
    });
  }
}
