import { expectationFor } from './expected-coherences.ts';
import { usefulExperiment } from './inner-voice-information.ts';

export type Patch = { cell: number; pixels: number[] };
type Problem = {
  source: string;
  group: string;
  contacts: (Patch & { occupied: boolean })[];
  body: Patch;
  neighbors: number[];
  controls: Patch[];
  background: number[];
};

// The visual difference between two otherwise identical interfaces
// identifies a possible link. The shared mark need not be their centre.
// Keep the part of the body which cannot be explained by either interface.
export function indirectContact(problem: Problem) {
  const { source, group, contacts, body, controls, neighbors, background } = problem;
  const held = contacts.filter((t) => t.occupied),
    gaps = contacts.filter((t) => !t.occupied);
  const gap = gaps[0];
  if (
    !held.length ||
    gaps.length !== 1 ||
    !gap ||
    !neighbors.includes(gap.cell) ||
    body.cell === gap.cell ||
    new Set(contacts.map((t) => t.cell)).size !== contacts.length ||
    !gap.pixels.length ||
    body.pixels.length !== gap.pixels.length ||
    new Set(gap.pixels).size < 2
  )
    return;
  const candidates = controls.flatMap((control) => {
    if (
      control.pixels.length !== gap.pixels.length ||
      control.cell === body.cell ||
      contacts.some((t) => t.cell === control.cell)
    )
      return [];
    const different = control.pixels.flatMap((v, i) => (v === gap.pixels[i] ? [] : [i]));
    if (different.length !== 1) return [];
    const mark = control.pixels[different[0]!]!;
    if (background.includes(mark) || gap.pixels.includes(mark) || !body.pixels.includes(mark)) return [];
    const mask = body.pixels.flatMap((v, i) =>
      background.includes(v) || control.pixels.includes(v) || gap.pixels.includes(v) ? [] : [i],
    );
    if (mask.length < 2 || new Set(mask.map((i) => body.pixels[i])).size < 2) return [];
    return [{ control, mark, mask }];
  });
  if (candidates.length !== 1) return;
  const { control, mark, mask } = candidates[0]!;
  const preserved = held.map((t) => t.cell);
  if (
    !preserved.every((n) =>
      expectationFor(
        'C27',
        source,
        ['satisfaite', group, String(n)],
        ['insatisfaite', group, String(gap.cell)],
      ),
    ) ||
    !expectationFor(
      'C01',
      source,
      ['marque', String(control.cell), String(mark)],
      ['marque', String(body.cell), String(mark)],
    ) ||
    !expectationFor(
      'C04',
      source,
      ['mesuré', String(body.cell), 'motif', mask.map((i) => i + '=' + body.pixels[i]).join('/')],
      ['transformation', 'translation', String(body.cell)],
    )
  )
    return;
  return { source, control, body, gap, mask, preserved, mark };
}
export type ContactLink = NonNullable<ReturnType<typeof indirectContact>>;
export function distinguishContact(link: ContactLink, input: string, cost: number, remaining: number) {
  const use = usefulExperiment(link.source, input, remaining, [
    {
      id: 'contact',
      cost,
      feasible: true,
      forecasts: [
        { model: 'inert', effect: 'stationary' },
        { model: 'translation', effect: 'body-at-gap/actor-at-control' },
        { model: 'exchange', effect: 'actor-at-origin/body-at-control' },
        { model: 'appearance', effect: 'changed-without-arrival' },
      ],
    },
  ]);
  return typeof use === 'object' ? use : undefined;
}
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
export function assessContact(
  link: ContactLink,
  actor: number,
  origin: number[],
  target: number[],
  control: number[],
) {
  const { mask, body, gap } = link;
  if ([origin, target, control].some((tile) => tile.length !== body.pixels.length)) return 'unknown';
  const matches = (pixels: number[]) => mask.every((i) => body.pixels[i] === pixels[i]);
  if (actor === body.cell && matches(control) && !matches(origin) && !matches(target)) return 'exchange';
  if (actor !== link.control.cell || matches(control)) return 'unknown';
  if (same(origin, body.pixels) && same(target, gap.pixels)) return 'stationary';
  if (!matches(origin) && matches(target)) return 'translation';
  if (matches(target)) return 'unknown';
  return 'changed-without-arrival';
}
