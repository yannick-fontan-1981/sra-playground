import { readHandleScene, axes } from '../../../../src/sic/handle-observations.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import { forecast, prepare } from './interference.mjs';
const policy = await loadHandlePolicy();
export const visible = ({ rows, ref }) => readHandleScene(rows, ref, policy);
const serialize = JSON.stringify;
const circle = [1, 64, -1, -64];
const turn = (d, n) => circle[(circle.indexOf(d) + n) % circle.length];
const marks = (s, at) => s.marks.filter((m) => m.body === at);
const signature = (ms, n = 0) => serialize(ms.map((m) => [turn(m.direction, n), m.pattern]).sort());
const activeSites = (s) => s.surfaces.filter((t) => s.bodies.some((x) => x.at === t.at));
const single = (xs) => (new Set(xs).size === 1 ? xs[0] : undefined);
const sameEpoch = (a, b) => a.ref.split(':revision:')[0] === b.ref.split(':revision:')[0];

// Use changes, never the game action description or reward, to learn a
// displacement, a contact that carries a piece and a turn in a local frame.
export function learn(history) {
  const scenes = history.map(visible);
  const motion = [],
    push = [],
    laws = [],
    unresolved = [];
  for (let i = 0; i + 1 < history.length; i++) {
    const a = scenes[i],
      b = scenes[i + 1],
      event = history[i],
      next = history[i + 1];
    if (!a || !b || !sameEpoch(event, next)) continue;
    const proof = { cmd: event.cmd, source: event.ref, result: next.ref };
    const d = b.active - a.active;
    const stable = serialize(a.bodies) === serialize(b.bodies);
    if (
      axes.includes(d) &&
      a.actors.length === b.actors.length &&
      a.actors.filter((x) => x.at !== a.active).every((x) => b.actors.some((y) => x.at === y.at))
    ) {
      if (stable) motion.push({ ...proof, d });
      for (const m of a.marks.filter((x) => x.site === a.active && x.direction === -d)) {
        const body = a.bodies.find((y) => y.at === m.body);
        if (
          !b.bodies.some((x) => x.at === m.body) &&
          b.bodies.some((y) => y.at === m.body + d && y.ink === body.ink) &&
          a.bodies.length === b.bodies.length &&
          a.bodies
            .filter((x) => x.at !== m.body)
            .every((x) => b.bodies.some((y) => x.at === y.at && x.ink === y.ink))
        )
          push.push({ ...proof, d, pattern: m.pattern });
      }
    }
    if (!stable || serialize(a.actors) !== serialize(b.actors) || d) continue;
    const sites = activeSites(a);
    if (sites.length !== 1) continue;
    const [{ at, pattern }] = sites,
      before = marks(a, at),
      after = marks(b, at);
    if (!before.length || signature(before) === signature(after)) continue;
    const rotations = [1, 2, 3].filter((n) => signature(before, n) === signature(after));
    if (rotations.length === 1)
      laws.push({ ...proof, pattern, rotation: rotations[0], parts: before.length });
    else unresolved.push({ ...proof, pattern });
  }
  return { motion, push, laws, unresolved };
}

export function consider(frame, knowledge, withdraw) {
  const s = visible(frame);
  if (!s) return;
  const sites = activeSites(s),
    occupied = s.bodies.map(({ at }) => ({ role: 'body/' + at, kind: 'body', site: at }));
  const risks = [];
  for (const station of sites) {
    const laws = knowledge.laws.filter((x) => x.pattern === station.pattern);
    const k = single(laws.map((x) => x.rotation)),
      command = single(laws.map((x) => x.cmd));
    if (!k || !command) continue;
    const projected = marks(s, station.at).map((t) => ({
      role: 'contact/' + t.site,
      kind: 'contact',
      site: station.at + turn(t.direction, k),
    }));
    const risk = forecast(
      { source: frame.ref, command, projected, occupied, participants: sites.map((t) => 'station/' + t.at) },
      withdraw,
    );
    if (risk) risks.push({ ...risk, support: station.at, projected, proof: laws.map((x) => x.result) });
  }
  if (risks.length !== 1) return;
  const [risk] = risks;
  const candidates = [];
  for (const { resident } of risk.conflicts)
    for (const contact of marks(s, resident.site)) {
      const displacement = -contact.direction;
      const known = knowledge.push.filter((p) => p.d === displacement && p.pattern === contact.pattern);
      const input = single(known.map((p) => p.cmd));
      if (!input) continue;
      const dest = resident.site + displacement;
      // The decoder is limited to an exposed destination and an adjacent
      // contact. Other routes are unmeasured, never declared impossible.
      if (
        !s.floor.includes(dest) ||
        s.bodies.some((b) => b.at === dest) ||
        s.actors.some((a) => a.at === dest)
      )
        continue;
      const distance = contact.site - s.active;
      const approach = distance
        ? single(knowledge.motion.filter((m) => m.d === distance).map((x) => x.cmd))
        : null;
      if (distance && !approach) continue;
      const remaining = s.bodies.map((b) => (b.at === resident.site ? dest : b.at));
      const preserves =
        sites.every((site) => remaining.includes(site.at)) &&
        !risk.projected.some((t) => t.site === dest) &&
        !marks(s, resident.site).some((m) => remaining.includes(m.site + displacement));
      candidates.push({
        approach,
        input,
        proof: known[0].result,
        remaining,
        preserves,
        cost: 1 + Number(!!distance),
        from: resident.site,
        dest,
        contact: contact.site,
      });
    }
  return { risk, candidates };
}

export function alternative(frame, stalled, learned, withdraw) {
  // Identical visible return is necessary to offer a blocked-action test.
  if (!frame.cmd || frame.ref === stalled.ref || serialize(frame.rows) !== serialize(stalled.rows)) return;
  const i = consider(frame, learned, withdraw);
  if (!i || i.risk.command !== frame.cmd) return;
  const answer = prepare(i.risk, stalled.ref, i.candidates, withdraw);
  if (!answer) return;
  return { ...i, answer };
}
