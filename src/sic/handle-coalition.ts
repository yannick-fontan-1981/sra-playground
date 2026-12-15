import { axes } from './handle-observations.ts';
import type { Contact, HandleStudy, Pose, HandleStep } from './handle-study.ts';
import { relation } from './handle-transform.ts';
import { admitGroup, shift } from './handle-crew.ts';
import { expectationFor } from './expected-coherences.ts';
import { movementTrial } from './inner-voice-paired-movement.ts';

export function jointMotion(m: HandleStudy, marks: Contact[], d: number) {
  const roles = new Map<string, number>();
  for (const t of marks) {
    const name = relation(t, d);
    roles.set(name, (roles.get(name) ?? 0) + 1);
  }
  const parts = [...roles].map(([name, n]) => (n === 1 ? name : name + ':group/' + n));
  if (!parts.length || !parts.every((k) => m.known[k]?.moves)) return;
  const aim = JSON.stringify([marks[0]!.index, d]);
  if (
    parts.length > 1 &&
    !expectationFor(
      'C07',
      m.latest,
      ...parts.flatMap((k) => [
        ['partie', aim, k],
        ['offre', m.known[k]!.source, k],
      ]),
    )
  )
    return;
  return parts;
}

export function mixedMotion(m: HandleStudy, marks: Contact[]) {
  return (
    marks.length > 1 &&
    new Set(marks.map((t) => t.pattern)).size > 1 &&
    axes.some((d) => jointMotion(m, marks, d))
  );
}

export function tryCoalition(
  m: HandleStudy,
  p: Pose,
  ground: Set<number>,
  index: number,
  d: number,
): HandleStep | undefined {
  const marks = m.marks.filter((t) => t.index === index);
  const roles = jointMotion(m, marks, d);
  if (!roles || roles.length < 2 || !admitGroup(m, p, index, m.latest)) return;
  const slots = marks.map((t) => p.bodies[index]! + t.direction);
  if (!slots.every((n) => p.actors.includes(n)) || !slots.includes(p.actors[p.active]!)) return;
  const after = { active: p.active, actors: p.actors.slice(), bodies: p.bodies.slice() };
  if (!shift(m, p, after, index, d, ground)) return;
  if (m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))) return;
  const input = m.commands[axes.indexOf(d)]!;
  const subject = [p, after].map((q) => [q.active, ...q.actors, -1, ...q.bodies].join()).join('>');
  return {
    before: p,
    after,
    input,
    actor: p.active,
    selection: false,
    contact: index,
    proofs: roles.map((k) => m.known[k]!.source),
    trial: movementTrial({ source: m.latest, input, subject }),
  };
}
