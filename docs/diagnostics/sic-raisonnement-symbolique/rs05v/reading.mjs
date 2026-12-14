import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forecast, render } from '../rs05o/compose.mjs';
import { action, noun, relate, site } from '../../../../src/sic/reasoning-english.ts';
import { readReusePlan, readReuseOutcome } from '../../../../src/sic/inner-voice-reuse-reading.ts';
const runs = JSON.parse(readFileSync(new URL('receipts.json', import.meta.url)));
const place = (n) => site((n % 64) + 1, (n >> 6) + 1);
function rationale(e, p, n) {
  if (!e.extension.expected.includes(n)) return;
  const [actor, from, to] = p.projections[0];
  const piece = (i, location) => noun('piece', { numberLabel: i + 1, location });
  const move = forecast([actor, from, to], e.gates);
  const end = move.movements.find((t) => t.piece === actor)?.to;
  const gate = e.extension.frames?.find((g) => g.cell === end);
  if (gate) {
    const occupied = from
      .split('|')
      .slice(0, 2)
      .flatMap((s) => s.split(',').map(Number))
      .includes(gate.control);
    if (!occupied) return;
    const passage = noun('passage', { location: place(gate.cell) });
    const plate = noun('plate', { location: place(gate.control) });
    return {
      field: 'why',
      sources: [...new Set([e.at, p.ref])],
      clause: action('depend', { subject: passage, object: plate, tense: 'may' }),
    };
  }
  if (!move.movements.some((t) => t.piece === null && t.from === end)) return;
  const link = e.extension.proofs.find((t) => t.id === 'C20');
  if (!link) return;
  const facts = link.sources[0].map((ref) =>
    e.roles.find((t) => t.after === ref && t.role?.startsWith('carry/')),
  );
  const peer = facts.find((t) => t?.role.startsWith('carry/actor/'));
  const load = facts.find((t) => t?.role.startsWith('carry/load/'));
  if (!peer || !load || peer.actor !== load.actor || peer.actor === actor || e.initial.actors.length !== 2)
    return;
  const sources = [peer.before, peer.after, load.before, load.after, p.ref];
  if (!sources.every((r) => p.refs.includes(r))) return;
  const carry = (t, object) => action('move', { subject: piece(t.actor), object, tense: 'past' });
  return {
    field: 'why',
    sources,
    clause: relate(
      'and',
      carry(peer, piece(actor, place(peer.subject))),
      carry(load, noun('load', { location: place(load.subject) })),
    ),
  };
}
const rows = [];
for (const { code, episode: e, levels } of runs) {
  const level = levels.find(
    (l) =>
      l.actions === e.executed.length && l.won && l.level === Number(e.at.split(':epoch:')[1].split(':')[0]),
  ).level;
  for (const p of e.plans)
    for (const [j, projection] of p.projections.entries()) {
      const n = p.start + j,
        source = e.executed[n].before,
        f = { source, ...forecast(projection, e.gates) };
      const before = readReusePlan(f);
      const why = !j && rationale(e, p, n);
      if (why) before.push(why);
      assert.ok(before.every((x) => !x.sources.includes(e.executed[n].after)));
      const observed = readReuseOutcome(f, { ...e.executed[n], level });
      rows.push({ code, level, step: n + 1, before: before.map(render), after: render(observed) });
    }
}
assert.equal(rows.length, 80);
assert.ok(rows.filter((r) => r.step === 2).every((r) => r.before.some((c) => c.field === 'why')));
const why = rows.filter((r) => r.before.some((c) => c.field === 'why')).length;
console.log(JSON.stringify({ checks: rows.length, observed: rows.length, why, rows }, null, 2));
