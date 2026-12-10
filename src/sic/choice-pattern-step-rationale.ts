import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { PatternLayoutFacts } from './choice-structure-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

export interface PatternStepChoiceFacts extends PatternLayoutFacts {
  readonly command: string;
  readonly controlDelta?: NativePoint;
  readonly alternativeFrom?: NativePoint;
  readonly alternativeGoal?: NativePoint;
}
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const point = (p: readonly number[]) => p.length === 2 && p.every(v => Number.isSafeInteger(v) && v >= 0);
const at = (p: NativePoint) => site(p[0] + 1, p[1] + 1);

/** The selected native step supplies both the immediate destination and the
 * later parking/alignment goal. Neither is inferred from the action's return. */
export function patternStepChoiceRationale(f: PatternStepChoiceFacts, evidence: readonly string[]) {
  if (!['align', 'park'].includes(f.intent) || !evidence.length
    || ![f.from, f.next, f.goal].every(point) || same(f.from, f.next)
    || !Number.isSafeInteger(f.routeLength) || f.routeLength < 1
    || (f.routeLength === 1) !== same(f.next, f.goal) || !/^ACTION[1-4]$/.test(f.command)
    || !f.controlRef || !evidence.includes(f.controlRef) || !f.controlDelta
    || !same(f.controlDelta, [f.next[0] - f.from[0], f.next[1] - f.from[1]])
    || f.covered && !same(f.covered.cell, f.next)) return;
  if (!f.goals || typeof f.goals !== 'object') return;
  const goals = Array.isArray(f.goals) ? f.goals : Object.entries(f.goals as Record<string, NativePoint>)
    .map(([color, cell]) => ({ color: Number(color), cell }));
  if (!goals.some(g => g && Array.isArray(g.cell) && same(g.cell, f.goal)
    && (f.intent === 'park' || g.color === f.color))) return;
  const piece = noun('piece', { ink: f.color, location: at(f.from), ...(f.selected ? { modifier: 'selected' as const } : {}) });
  const destination = noun('cell', { modifier: f.intent === 'park' ? 'temporary' : 'required', location: at(f.goal) });
  const why: Clause[] = [];
  if (f.intent === 'align') why.push(action('need', { subject: noun('example'), object: noun('piece', { ink: f.color }), location: at(f.goal) }));
  else {
    why.push(action('have', { subject: noun('board'), object: noun('piece', { modifier: 'surplus', ink: f.color, location: at(f.from) }) }));
    why.push(action('cover', { subject: noun('piece', { modifier: 'required' }), object: noun('piece', { modifier: 'surplus', ink: f.color }),
      location: at(f.goal), tense: 'may', destination: { preposition: 'after', term: noun('arrival', { of: noun('piece', { modifier: 'surplus' }) }) } }));
  }
  why.push(action('require', { subject: noun('route', { modifier: 'measured', location: at(f.goal) }), object: count('move', f.routeLength) }));
  if (f.selected) {
    why.push(action('predict', { subject: noun('return', { modifier: 'earlier', of: input(Number(f.command.slice(6))), evidenceActionRef: f.controlRef }),
      content: action('move', { subject: piece, destination: { preposition: 'to', term: at(f.next) } }) }));
    if (!same(f.next, f.goal)) why.push(action('approach', { subject: noun('move', { modifier: 'immediate' }), object: destination }));
  } else why.push(action('select', { object: piece, purpose: action('prepare', { object: noun('move', { modifier: 'next', location: at(f.next) }) }) }));
  const other = f.alternative;
  if (other) {
    if (!Number.isSafeInteger(other.routeLength) || other.routeLength < 1 || !f.alternativeFrom || !f.alternativeGoal
      || !point(f.alternativeFrom) || !point(f.alternativeGoal)) return;
    if (f.selected && !other.selected) why.push(action('avoid', { subject: noun('choice', { modifier: 'current' }), object: noun('selection', { modifier: 'new', of: noun('piece', { ink: other.color, location: at(f.alternativeFrom) }) }) }));
    else if (f.selected === other.selected && f.routeLength <= other.routeLength) {
      why.push(relate('while', action('require', { subject: noun('route', { modifier: 'selected', location: at(f.goal) }), object: count('move', f.routeLength) }),
        action('require', { subject: noun('route', { modifier: 'other', location: at(f.alternativeGoal) }), object: count('move', other.routeLength) })));
      if (f.routeLength === other.routeLength) why.push(action('use', { subject: noun('tie'), object: noun('order', { of: noun('search') }) }));
    } else return;
  }
  const expected: Clause[] = !f.selected ? [check(action('appear', { subject: noun('outline', { modifier: 'selection' }),
    destination: { preposition: 'around', term: noun('piece', { ink: f.color, location: at(f.from) }) } })),
  check(action('stay', { subject: noun('piece', { modifier: 'all', plural: true }), manner: 'in place' }))]
    : f.covered ? [check(action('appear', { subject: noun('color', { of: noun('piece', { modifier: 'top' }) }), location: at(f.next) })),
      check(action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' }))]
      : [check(action('move', { subject: piece, destination: { preposition: 'to', term: at(f.next) } })),
        check(action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' }))];
  return choiceRationale(`layout.current_step_${f.intent}_${f.selected ? 'move' : 'select'}.v1`, sentences(...why), { ...f }, evidence,
    { expected: sentences(...expected), goal: action('match', { object: noun('layout', { of: noun('example') }) }) });
}
