import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import type { ReceptionDisplayFacts } from './choice-reception-clarity.ts';
import { receptionClarityChoice } from './choice-reception-clarity.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { exposureBearings } from './coupled-exposure.ts';
import { color, renderTerm, site } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(natural);
const unique = (ps: readonly Point[]) => ps.every(point) && new Set(ps.map(p => p.join(','))).size === ps.length;
const equalSites = (a: readonly Point[], b: readonly Point[]) => unique(a) && unique(b)
  && a.length === b.length && a.every(p => b.some(q => same(p, q)));

// Read the captured projection only. A replaced occupant can preserve a
// receiver's match without preserving the identity of its earlier piece.
// This wording remains a candidate until its individual signature is admitted.
export function checkBalanceReading(c: Choice, palette: readonly string[], field: 'reason' | 'expectation'): string | undefined {
  try {
    if (field !== 'expectation' || c.invalid || c.continuation || !c.expected
      || !c.criterion.startsWith('reception_detail.reception.')) return;
    const f = c.facts as unknown as ReceptionChoiceFacts & { display: ReceptionDisplayFacts };
    const e = f.exposure, shifts = f.display?.changes;
    if (f.kind !== 'exposure' || !f.measured || !e || !shifts?.length || f.display.startComparison
      || !e.continuedFrom || e.continuedFrom !== c.capturedAt.observationRef || !c.evidence.includes(e.continuedFrom)
      || !point(e.beforeActor) || !point(e.afterActor) || !same(f.actor, e.beforeActor)
      || !exposureBearings[e.beforeFacing] || !exposureBearings[e.afterFacing]
      || ![e.filledBefore, e.filledAfter, e.total].every(natural) || e.total < 1
      || e.filledBefore > e.total || e.filledAfter >= e.total || shifts.length > e.total
      || ![e.newMatches, e.lostMatches, e.moved, e.recolored].every(Array.isArray)
      || !e.newMatches.length || !unique([...e.newMatches, ...e.lostMatches])
      || e.filledBefore < e.lostMatches.length
      || e.filledAfter !== e.filledBefore + e.newMatches.length - e.lostMatches.length
      || !unique(shifts.map(s => s.before.pos)) || !unique(shifts.map(s => s.after.pos))
      || shifts.some(s => !natural(s.before.color) || !palette[s.before.color]
        || !natural(s.after.color) || !palette[s.after.color]
        || s.requiredColor !== undefined && (!natural(s.requiredColor) || !palette[s.requiredColor]))) return;
    const [dx, dy] = exposureBearings[e.afterFacing]!;
    if (dx && dy) return;
    const source = captureChoiceRationale(receptionClarityChoice(f, c.evidence, f.display), c.capturedAt);
    if (!source || source.criterion !== c.criterion || !same(source.facts, c.facts)
      || !same(source.clause, c.clause) || !same(source.expected, c.expected) || !same(source.goal, c.goal)) return;
    const gain: Point[] = [], loss: Point[] = [], arrivals: Point[] = [], recolored: Point[] = [];
    let reoccupied = false, kept = 0;
    const at = (p: Point) => renderTerm(site(p[0] + 1, p[1] + 1), palette);
    const ink = (n: number) => renderTerm(color(n), palette);
    const sites: string[] = [];
    for (const { before, after, requiredColor: required } of shifts) {
      const p = after.pos, old = shifts.find(s => same(s.before.pos, p))?.before;
      if (!same(before.pos, p)) {
        if (Math.abs(before.pos[0] - p[0]) + Math.abs(before.pos[1] - p[1]) !== 1) return;
        if (old) reoccupied = true;
      } else if (before.color === after.color) return;
      const was = required !== undefined && old?.color === required, now = after.color === required;
      if (!old) arrivals.push(p);
      else if (old.color !== after.color) recolored.push(p);
      let effect = '';
      if (was && now) { kept++; effect = 'keeps its match'; }
      else if (now) { gain.push(p); effect = 'gains a match'; }
      else if (was) { loss.push(p); effect = `loses its ${ink(required!)} match`; }
      else if (required !== undefined) effect = `receiver needs ${ink(required)}`;
      sites.push(`${ink(after.color)} at ${at(p)}${effect ? ` (${effect})` : ''}`);
    }
    if (!reoccupied || !equalSites(gain, e.newMatches) || !equalSites(loss, e.lostMatches)
      || !equalSites(arrivals, e.moved) || !equalSites(recolored, e.recolored)) return;
    const other = e.filledBefore - loss.length - kept;
    if (!natural(other)) return;
    const vacant = shifts.map(s => s.before.pos).filter(p => !shifts.some(s => same(s.after.pos, p)));
    const list = new Intl.ListFormat('en', { type: 'conjunction' });
    const heading = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const cursor = same(e.beforeActor, e.afterActor) ? 'still ' : '';
    const lines = [`Check the cursor ${cursor}at ${at(e.afterActor)}, with the beam pointing ${heading}.`,
      `Expected piece colors: ${sites.join('; ')}.`];
    if (vacant.length) lines.push(`No piece should remain at ${list.format(vacant.map(at))}.`);
    if (other) lines.push(`The other ${other} ${other === 1 ? 'match should' : 'matches should'} remain.`);
    lines.push(`Expect ${e.filledAfter} of ${e.total} receivers matched.`);
    return lines.join(' ');
  } catch {
    return;
  }
}
