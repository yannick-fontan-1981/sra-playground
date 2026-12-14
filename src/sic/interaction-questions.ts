import { expectedCoherences } from './expected-coherences.ts';

type Point = readonly [number, number];
type Arrangement = readonly [Point, readonly Point[]];
type Deltas = Readonly<Record<string, Point>>;
export type Transition = { before: string; after: string; input: string };
export type Influence = { from: string; to: string };
export type InteractionQuestion =
  ReturnType<typeof expectedCoherences> extends Generator<infer T> ? T : never;
function questions(source: string, facts: string[][]) {
  return [
    ...expectedCoherences(
      source,
      facts.map((terms) => ({ source, terms })),
    ),
  ];
}

export function continuity(source: string, segments: readonly { id: string; start: string; end: string }[]) {
  return questions(
    source,
    segments.flatMap((s) => [
      ['bout', s.id, s.end],
      ['départ', s.id, s.start],
    ]),
  );
}

export function responses(source: string, effects: readonly Influence[], available: readonly string[]) {
  return questions(source, [
    ...effects.map((e) => ['effet', e.from, e.to]),
    ...available.map((id) => ['peutAgir', id]),
  ]);
}

// The observation references are the two states, not just coordinates.
// A move in the opposite direction is only a candidate for restoration.
export function reversal(
  source: string,
  last: Transition | null,
  opposites: readonly [string, string][],
  available: readonly string[],
) {
  if (!last || last.after !== source) return [];
  return questions(source, [
    ['transition', last.before, last.after, last.input],
    ...opposites.map((pair) => ['opposé', ...pair]),
    ...available.map((input) => ['disponible', input]),
  ]);
}

export function transportQuestions(
  source: string,
  [actor, bodies]: Arrangement,
  directions: Deltas,
  available: readonly string[],
  last: Transition | null,
) {
  const at = 'actor/' + actor.join(',');
  const contacts: string[][] = [];
  const opposite: [string, string][] = [];
  for (const [input, [dx, dy]] of Object.entries(directions)) {
    if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
    if (available.includes(input)) contacts.push(['impulsionPossible', at, input]);
    for (const body of bodies) {
      if (body[0] === actor[0] + dx && body[1] === actor[1] + dy)
        contacts.push(['contactOrienté', at, 'body/' + body.join(','), input]);
    }
    if (last?.input === input)
      for (const [other, [x, y]] of Object.entries(directions))
        if (x === -dx && y === -dy) opposite.push([input, other]);
  }
  return [...questions(source, contacts), ...reversal(source, last, opposite, available)];
}

export function restoration(before: Arrangement, after: Arrangement | null) {
  if (!after) return null;
  const positions = (p: Arrangement) => p[1].map((x) => x.join(',')).sort();
  return {
    actor: before[0].join(',') === after[0].join(','),
    bodies: JSON.stringify(positions(before)) === JSON.stringify(positions(after)),
  };
}
