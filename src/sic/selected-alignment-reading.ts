import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { patternStepChoiceRationale, type PatternStepChoiceFacts } from './choice-pattern-step-rationale.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { channelPigmentName } from './channel-pigment-name.ts';
import { publicActionLabels } from './public-command-label.ts';

const natural = (n: unknown): n is number => Number.isSafeInteger(n) && Number(n) >= 0;
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);
const distance = ([x, y]: NativePoint, [u, v]: NativePoint) => Math.abs(x - u) + Math.abs(y - v);
const cell = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// A selected supplier can advance immediately. Only claim a shorter distance
// on a direct route, and only compare against an actual unselected supplier.
// All inputs belong to the decision, including the earlier control sample.
export function selectedAlignmentReading(c: CapturedChoiceRationale, palette: readonly string[]) {
  if (c.criterion !== 'layout.current_step_align_move.v1' || c.continuation || c.capturedAt.stepIndex !== 0) return;
  const f = c.facts as unknown as PatternStepChoiceFacts;
  const { from, next, goal, alternative: other, alternativeFrom: start, alternativeGoal: target, controlRef } = f;
  if (f.intent !== 'align' || f.selected !== true || f.stack !== true || f.knownBuried !== false || f.covered
    || other?.selected !== false || !point(start) || !point(target) || !point(from) || !point(next) || !point(goal)
    || !distance(from, start) || !distance(start, target) || !natural(other.routeLength)
    || other.routeLength < distance(start, target) || !natural(f.routeLength) || f.routeLength < 2
    || distance(from, goal) !== f.routeLength || distance(from, next) !== 1 || distance(next, goal) !== f.routeLength - 1
    || !Array.isArray(f.controlDelta) || !controlRef || !c.evidence.includes(c.capturedAt.observationRef)
    || !c.evidence.includes(controlRef) || !Array.isArray(f.goals) || !f.piles || typeof f.piles !== 'object') return;
  const revision = (ref: string) => Number(/:revision:(\d+):frame:/.exec(ref)?.[1]);
  if (!(revision(controlRef) < revision(c.capturedAt.observationRef))) return;
  const piles = f.piles as Record<string, { colors: number[] }>;
  const supplier = (ink: number, origin: NativePoint, end: NativePoint) => {
    const colors = piles[origin.join(',')]?.colors;
    if (!natural(ink) || !/^#[\da-f]{6}$/i.test(palette[ink] ?? '') || !Array.isArray(colors) || colors[0] !== ink) return;
    const matches = (f.goals as {cell: NativePoint; color: number}[]).filter(g => point(g?.cell) && !distance(g.cell, end));
    return matches.length === 1 && matches[0]!.color === ink;
  };
  if (piles[next.join(',')] || !supplier(f.color, from, goal) || !supplier(other.color, start, target)) return;
  const source = patternStepChoiceRationale(f, c.evidence);
  const original = source && captureChoiceRationale(source, c.capturedAt);
  if (!original || !equal(original.clause, c.clause) || !equal(original.expected, c.expected)
    || !equal(original.goal, c.goal) || !equal(original.facts, c.facts)) return;

  const ink = channelPigmentName(f.color, palette), alternative = channelPigmentName(other.color, palette);
  const command = publicActionLabels[f.command];
  const axis = from[0] === next[0] ? `row ${next[1] + 1}` : `column ${next[0] + 1}`;
  const remaining = f.routeLength - 1;
  const rival = alternative === ink ? `the other ${ink} piece` : `the ${alternative} piece`;
  return `The example calls for ${ink} at ${cell(goal)}. Switching to ${rival} at ${cell(start)} would take another click. `
    + `The ${ink} piece at ${cell(from)} is already selected. Based on the earlier move, ${command} should take it to ${axis}, `
    + `leaving ${remaining} ${remaining === 1 ? 'step' : 'steps'} to the target.`;
}
