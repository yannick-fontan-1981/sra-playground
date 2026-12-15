import { expectationFor } from './expected-coherences.ts';

// Each axis is proposed by a pair of diagonally opposed marks. Require
// a separate visible off-axis witness and its reflected partner.
export function reflectedOutline(
  source: string,
  center: readonly [number, number],
  sites: readonly (readonly [number, number])[],
) {
  if (
    !source ||
    !sites.length ||
    !center.every(Number.isSafeInteger) ||
    sites.some((p) => p.length !== 2 || !p.every(Number.isSafeInteger))
  )
    return;
  const points = new Set(sites.map((p) => p.join(',')));
  if (points.size !== sites.length) return;
  const partners = [];
  for (const coordinate of [0, 1] as const) {
    const axis = JSON.stringify([coordinate, center[coordinate]]);
    const offAxis = sites.filter((p) => p[coordinate] !== center[coordinate]);
    if (!offAxis.length) return;
    for (const point of offAxis) {
      const entity = point.join(',');
      const question = expectationFor('C03', source, ['axe', axis], ['horsAxe', entity, axis]);
      if (!question) return;
      const reflected = [...point];
      reflected[coordinate] = 2 * center[coordinate] - point[coordinate];
      const other = reflected.join(',');
      if (!points.has(other)) return;
      partners.push({ axis, entity, other });
    }
  }
  return partners;
}

type Site = { site: string; sign: string | false | null };
export type MarkStudy = {
  before: string;
  after: string;
  initial: { site: string; sign: string };
  // The reader enumerates the old site and the physically admissible
  // destinations. false is a measured absence, null is unreadable.
  inspected: readonly Site[];
};

export function attributeMark(study: MarkStudy) {
  const { before, after, initial, inspected } = study;
  const sites = new Set(inspected.map((r) => r.site));
  if (
    !before ||
    !after ||
    before === after ||
    !initial.site ||
    !initial.sign ||
    !sites.has(initial.site) ||
    sites.size < 2 ||
    sites.size !== inspected.length ||
    sites.has('')
  )
    return;
  const hits = inspected.filter((r) => r.sign === initial.sign);
  const matches = hits.filter((r) =>
    expectationFor(
      'C01',
      after,
      ['marque', JSON.stringify([before, initial.site]), initial.sign],
      ['marque', JSON.stringify([after, r.site]), String(r.sign)],
    ),
  );
  const unresolved = (status: 'ambiguous' | 'unknown' | 'contradicted') => ({ status, site: null });
  if (matches.length > 1) return unresolved('ambiguous');
  if (hits.length !== matches.length || inspected.some((r) => r.sign === null || r.sign === ''))
    return unresolved('unknown');
  const candidate = matches[0];
  if (!candidate) return unresolved('contradicted');
  return {
    status: candidate.site === initial.site ? ('fixed' as const) : ('relocated' as const),
    site: candidate.site,
  };
}
