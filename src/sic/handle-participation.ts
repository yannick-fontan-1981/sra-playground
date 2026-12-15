import { axes, onGrid, type HandleScene } from './handle-observations.ts';
import { relation } from './handle-transform.ts';
import { learnRole, transferRole } from './inner-voice-role-transfer.ts';
import {
  contrastParticipation,
  resolveParticipation,
  type Participation,
} from './inner-voice-participation.ts';
import type { HandleStudy, HandleStep, Pose, Contact } from './handle-study.ts';

function role(mark: Contact, body: number, input: string, d: number, source: string) {
  const subject = source + '/grip/' + (body + mark.direction),
    site = source + '/object/' + body;
  return {
    source,
    input,
    subject,
    site,
    appearance: { subject, shape: 'mark', port: 'contact', mark: mark.pattern },
    relations: [
      ['command', input, subject, site],
      ['role/' + relation(mark, d), subject, site],
    ],
  };
}
export function bindMotion(m: HandleStudy, s: HandleStep, before: string, after: string) {
  const i = s.contact!,
    body = s.before.bodies[i]!,
    d = axes[m.commands.indexOf(s.input)];
  const mark = m.marks.find((t) => t.index === i && body + t.direction === s.before.actors[s.actor]);
  if (!mark || !d || relation(mark, d) !== s.test) return;
  const q = role(mark, body, s.input, d, before);
  return { rule: learnRole(before, q, q.relations), appearance: q.appearance, before, after };
}
type GroupTrial = { question: Participation; actors: number[]; delta: number; context: string };
export type { GroupTrial };
const key = (active: number, actors: number[], bodies: string[]) =>
  JSON.stringify([active, [...actors].sort((a, b) => a - b), bodies.sort()]);
function shifted(p: Pose, index: number, actors: number[], d: number, bits: readonly number[]): Pose {
  const candidate = { ...p, actors: [...p.actors], bodies: [...p.bodies] };
  for (const [k, i] of actors.entries()) if (bits[k ? k + 1 : 0]) candidate.actors[i] = p.actors[i]! + d;
  if (bits[1]) candidate.bodies[index] = p.bodies[index]! + d;
  return candidate;
}
// Rebind the effect of each occupied contact separately. A missing
// companion proof limits the prediction to a single observed experiment.
export function supervise(m: HandleStudy, path: HandleStep[]) {
  for (const [k, s] of path.entries()) {
    const i = s.contact,
      p = s.before;
    if (i === undefined || !s.test || p.bodies[i] === s.after.bodies[i] || !m.known[s.test]?.moves) continue;
    const delta = axes[m.commands.indexOf(s.input)],
      at = p.bodies[i]!;
    if (!delta) continue;
    const held = m.marks.filter((t) => t.index === i && p.actors.includes(at + t.direction));
    if (held.length < 2) continue;
    const refs = held.map((t) => {
      const law = m.known[relation(t, delta)];
      return law?.moves && law.binding
        ? transferRole(law.binding, role(t, at, s.input, delta, m.latest))
        : undefined;
    });
    s.proofs = [...new Set([...s.proofs, ...refs.flatMap((r) => r ?? [])])];
    if (refs.every(Boolean)) continue;
    if (k) return path.slice(0, k);
    const actors = [
      s.actor,
      ...held.map((t) => p.actors.indexOf(at + t.direction)).filter((a) => a !== s.actor),
    ];
    if (actors.length !== held.length || new Set(actors).size !== actors.length) return;
    const trial = { source: m.latest, subject: 'participants/' + at, input: s.input };
    const question = contrastParticipation(trial, actors.length + 1, (bits) => {
      const pose = shifted(p, i, actors, delta, bits),
        places = [...pose.actors, ...pose.bodies];
      if (new Set(places).size !== places.length || !places.every((n) => onGrid(m.grid, n))) return;
      return key(
        pose.actors[p.active]!,
        pose.actors,
        pose.bodies.map((v, j) => v + ':' + m.colors[j]),
      );
    });
    if (!question) return;
    s.groupTrial = {
      question,
      actors,
      delta,
      context: JSON.stringify([s.test, held.map((t) => relation(t, delta)).sort()]),
    };
    return [s];
  }
  return path;
}
export function groupReturn(m: HandleStudy, s: HandleStep, result: HandleScene, ref: string) {
  const { question, actors, delta } = s.groupTrial!,
    i = s.contact!;
  const outcome = resolveParticipation(
    question,
    { source: m.latest, subject: 'participants/' + s.before.bodies[i], input: s.input },
    ref,
    key(
      result.active,
      result.actors.map((t) => t.at),
      result.bodies.map((t) => t.at + ':' + t.ink),
    ),
  );
  if (!outcome) return;
  return { outcome, pose: shifted(s.before, i, actors, delta, [...outcome].map(Number)) };
}
