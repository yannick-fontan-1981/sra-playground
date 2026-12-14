import { expectedCoherences } from './expected-coherences.ts';

export type ResourceQuestion = ReturnType<typeof expectedCoherences> extends Generator<infer T> ? T : never;
type Reading = { entity: string; quantity: string; value: string; change: string };
type Place = { site: string; candidates: string[]; occupant?: string };
type Balance = { pool: string; stock: string; used: string; variable: boolean };
type Relations = { measurements?: Reading[]; places?: Place[]; balances?: Balance[] };

// A place denotes one delimited contact, never a whole stack. The two
// readings of a balance remain independent until after the intervention.
export function resourceQuestions(
  source: string,
  { measurements = [], places = [], balances = [] }: Relations,
) {
  const facts: string[][] = [];
  for (const { entity, quantity, value, change } of measurements)
    facts.push(['mesuré', entity, quantity, value], ['transformation', change, entity]);
  for (const { site, candidates, occupant } of places) {
    if (occupant !== undefined)
      facts.push(
        ['contact', site],
        ['occupe', occupant, site],
        ...candidates.map((item) => ['compatible', item, site]),
      );
    else facts.push(['ressourceDélimitée', site], ...candidates.map((item) => ['vise', item, site]));
  }
  for (const { pool, stock, used, variable } of balances) {
    facts.push(['borne', pool], ['contribue', stock, pool], ['contribue', used, pool]);
    if (variable) facts.push(['variable', stock]);
  }
  return [
    ...expectedCoherences(
      source,
      facts.map((terms) => ({ source, terms })),
    ),
  ];
}

export function stackQuestions(source: string, stacks: readonly (readonly number[])[]) {
  const free = stacks.flatMap((s, i) =>
    s.length ? [{ i, width: s.at(-1)!, entity: 'piece/' + i + '/' + (s.length - 1) }] : [],
  );
  const places: Place[] = [];
  const movable = new Set<string>();
  for (const [i, s] of stacks.entries()) {
    for (const height of s.length ? [s.length - 1, s.length] : [0]) {
      const below = s[height - 1];
      const fits = free.filter((p) => p.i !== i && (below === undefined || p.width < below));
      const current = free.find((p) => p.i === i);
      const occupied = height < s.length;
      if (!occupied) for (const p of fits) movable.add(p.entity);
      places.push({
        site: 'support/' + i + '/' + height,
        candidates: fits.map((p) => p.entity),
        ...(occupied ? { occupant: current!.entity } : {}),
      });
    }
  }
  const measurements = free
    .filter((p) => movable.has(p.entity))
    .map((p) => ({
      entity: p.entity,
      quantity: 'width',
      value: String(p.width),
      change: 'transfer/' + p.i,
    }));
  return resourceQuestions(source, { measurements, places });
}

export function conservedWidth(questions: readonly ResourceQuestion[], source: number) {
  const forecast = questions.find((q) => q.id === 'C04' && q.probe[1] === 'transfer/' + source);
  if (forecast) return Number(forecast.forecasts[0]![3]);
}

export const tokenBalance = { pool: 'visible-tokens', stock: 'inventory', used: 'placements' } as const;
export const queueBalance = { pool: 'allocation', stock: 'quota', used: 'queue' } as const;

export function tokenQuestions(
  source: string,
  targets: readonly (string | number)[],
  values: readonly (string | number)[],
  available: readonly boolean[],
  contents: readonly (string | number | null)[],
) {
  if (!targets.length || targets.length !== contents.length || values.length !== available.length) return [];
  const movable = new Set<number>();
  const places = targets.map((target, i) => {
    const candidates = values.flatMap((value, j) => {
      if (!available[j] || value !== target) return [];
      if (contents[i] === null) movable.add(j);
      return ['token/' + j];
    });
    return { site: 'slot/' + i, candidates, ...(contents[i] === null ? {} : { occupant: 'contents/' + i }) };
  });
  const measurements = [...movable].map((j) => ({
    entity: 'token/' + j,
    quantity: 'mark',
    value: JSON.stringify(values[j]),
    change: 'place/' + j,
  }));
  const balances = [{ ...tokenBalance, variable: movable.size > 0 }];
  return resourceQuestions(source, { measurements, places, balances });
}

export function queueQuestions(source: string, quota: number | null, controls: readonly string[]) {
  if (quota === null || !Number.isSafeInteger(quota) || quota < 1 || !controls.length) return [];
  return resourceQuestions(source, {
    places: quota === 1 ? [{ site: 'last-unit', candidates: [...controls] }] : [],
    balances: [{ ...queueBalance, variable: true }],
  });
}

// The command supplies an intended debit, independently of any observed
// return. A bounded total only suggests that the other side might rise.
export function projectCompensation(
  source: string,
  questions: readonly ResourceQuestion[],
  roles: Omit<Balance, 'variable'>,
  before: readonly [number | null, number],
  debit: number,
) {
  const [available, placed] = before;
  if (
    !source ||
    available === null ||
    !Number.isSafeInteger(available) ||
    !Number.isSafeInteger(placed) ||
    placed < 0 ||
    !Number.isSafeInteger(debit) ||
    debit <= 0 ||
    debit > available ||
    !Number.isSafeInteger(placed + debit)
  )
    return;
  const { pool, stock, used } = roles;
  const matches = questions.filter(
    (q) =>
      q.id === 'C18' &&
      q.source === source &&
      q.probe[1] === stock &&
      q.forecasts.some(
        ([effect, other, total]) => effect === 'compensation' && other === used && total === pool,
      ),
  );
  if (matches.length !== 1) return;
  const [verified] = expectedCoherences(source, matches[0]!.evidence, 'C18');
  if (
    !verified ||
    verified.probe[1] !== stock ||
    verified.forecasts[0]?.[1] !== used ||
    verified.forecasts[0]?.[2] !== pool
  )
    return;
  return {
    source,
    pool,
    stock,
    used,
    before: [available, placed] as const,
    expected: [available - debit, placed + debit] as const,
  };
}

export function assessCompensation(
  forecast: ReturnType<typeof projectCompensation>,
  observed: readonly [number | null, number] | null,
) {
  if (!forecast || !observed || observed.some((n) => n === null || n < 0 || !Number.isSafeInteger(n)))
    return 'unknown';
  const balanced = compensation(forecast.before, observed);
  if (balanced === null) return 'unknown';
  if (!balanced) return 'contradicted';
  return observed[0] === forecast.expected[0] ? 'confirmed' : 'different_amount';
}

// Compare two independent observations. An unchanged stock is not a test
// of the predicted compensation. A missing counter is not zero.
export function compensation(
  before: readonly [number, number],
  after: readonly [number | null, number] | null,
) {
  if (!after || after[0] === null || after[0] === before[0]) return null;
  return after[0] - before[0] === before[1] - after[1];
}
