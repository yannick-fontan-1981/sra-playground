import examples from './witnesses.json' with { type: 'json' };
import { abstractEpisode, probeByAnalogy, relationalMemory, type Episode } from '../sic/algebra/analogy.ts';
import { fact, type Evidence } from '../sic/algebra/inference.ts';
import type { Fields } from '../sic/algebra/terms.ts';

// One shared vocabulary for a move into a neighbour and a move between
// paired stations. Sites, directions and occupants are local to a scene.
export type Contact = {
  rear: string;
  middle: string;
  front: string;
  actor: string;
  body: string;
  axis: string;
  input: string;
};
export function contact(c: Contact, source: string) {
  const { rear, middle, front, actor, body, axis, input } = c;
  return [
    fact('drives', { actor, input, axis }, source),
    fact('stands', { actor, at: rear }, source),
    fact('occupies', { body, at: middle }, source),
    fact('next', { from: rear, to: middle, axis }, source),
    fact('next', { from: middle, to: front, axis }, source),
    fact('vacant', { at: front }, source),
  ];
}
export function ports(entry: string, exit: string, actor: string, input: string, source: string) {
  return [
    fact('engages', { actor, input, entry }, source),
    fact('paired', { entry, exit }, source),
    fact('vacant', { at: exit }, source),
  ];
}
type Sample = (typeof examples)[number];
const site = (p: number) => 'site/' + p;
function episode(x: Sample): Episode {
  const receipt = x.from + '>' + x.to;
  const identity = { receipt, group: String(x.group), basis: 'observed' as const };
  const actor = 'carrier/' + x.from,
    input = 'operation/' + x.ticket;
  if (x.kind === 'pair') {
    const entry = site(x.entry!),
      exit = site(x.exit!);
    return {
      ...identity,
      premises: ports(entry, exit, actor, input, x.from),
      result: fact('arrives', { actor, input, at: exit }, x.to),
    };
  }
  const rear = site(x.actor!),
    middle = site(x.body!),
    front = site(x.dest!),
    body = 'piece/' + x.from,
    axis = 'axis/' + (x.end! - x.actor!);
  const c = { actor, body, axis, rear, middle, front, input };
  if (x.end === x.body)
    return {
      ...identity,
      premises: contact(c, x.from),
      result: fact('displaces', { actor, input, body, stand: site(x.end!), at: site(x.dest!) }, x.to),
    };
  // Pulling has the opposite incidence. A rear attachment cannot justify a push.
  return {
    ...identity,
    premises: [
      fact('drives', { actor, input, axis }, x.from),
      fact('stands', { actor, at: rear }, x.from),
      fact('occupies', { body, at: middle }, x.from),
      fact('next', { from: middle, to: rear, axis }, x.from),
      fact('next', { from: rear, to: site(x.end!), axis }, x.from),
      fact('vacant', { at: site(x.end!) }, x.from),
    ],
    result: fact('displaces', { actor, input, body, stand: site(x.end!), at: site(x.dest!) }, x.to),
  };
}
export type Projection = {
  receipt: string;
  group: string;
  values: Fields;
  roles: Fields;
  support: number;
  varied: string[];
};
export function compile(fold: number, records: Sample[] = examples) {
  if (!Number.isInteger(fold) || fold < 0) throw Error('Missing family exclusion');
  // A qualifier on a bound role survives iff all aligned examples agree.
  // Remove it only after seeing real variation inside the training fold.
  const qualifiers = new Map<string, Set<string>>();
  const templates = new Map<string, Episode>(),
    counts = new Map<string, number>();
  for (const x of records) {
    if (x.group === fold) continue;
    const e = episode(x),
      t = abstractEpisode(e);
    // Quotient by renaming of local roles, preserving operator and outcome.
    // One representative per source family and shape prevents vote inflation.
    const shape = JSON.stringify([e.group, t.body, t.outcome]);
    if (!templates.has(shape)) templates.set(shape, e);
    const id = templates.get(shape)!.receipt;
    const label =
      x.kind === 'pair' ? x.carrier! : Math.abs(x.end! - x.actor!) === 1 ? 'horizontal' : 'vertical';
    if (!qualifiers.has(id)) qualifiers.set(id, new Set());
    qualifiers.get(id)!.add(label);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const cases = [...templates.values()].map((e) => {
    const labels = [...qualifiers.get(e.receipt)!];
    return labels.length === 1
      ? { ...e, premises: [...e.premises, fact(labels[0]!, { actor: e.result.values.actor! }, e.receipt)] }
      : e;
  });
  const recall = relationalMemory(cases);
  return {
    cases,
    project(
      current: Evidence[],
      predicate: 'arrives' | 'displaces',
      input: string,
      limit = 512,
    ): Projection | undefined {
      const r = probeByAnalogy(
        recall,
        current,
        { predicate, pattern: { input: { variable: 'action' } }, input: 'action' },
        [input],
        limit,
      );
      if (r.status !== 'probe' || r.proofs.length !== 1) return;
      const proof = r.proofs[0]!,
        match = proof.matches[0]!;
      const labels = [...qualifiers.get(match.receipt)!];
      return {
        varied: labels.length === 1 ? [] : labels,
        receipt: match.receipt,
        group: proof.supporting[0]!,
        values: proof.values,
        roles: match.bindings,
        support: counts.get(match.receipt)!,
      };
    },
  };
}
