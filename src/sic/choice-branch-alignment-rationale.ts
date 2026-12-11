import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Piece = { shape: 'horizontal' | 'vertical' | 'marked' | 'turn' | 'bar'; from: NativePoint;
  target?: NativePoint; landing?: NativePoint };
export type BranchAlignmentFacts = {
  variant: 'linear' | 'directed' | 'stacked'; phase: 'learn' | 'select' | 'move' | 'launch';
  total: number; projected: number | null; final: number | null; remainingPieces: number; moves: number | null;
  emitting: boolean; deflecting: boolean; measuredControls: number; untestedControls: number; carried: boolean;
  model: unknown; positions: unknown; placements: unknown; projection: unknown; minimumCost: number | null;
  step?: { command: string; untested?: readonly string[]; piece?: Piece; emission?: NativePoint;
    deflection?: { obstacle: NativePoint; exits: NativePoint[] } };
};

/** All sites come from the plan before the individual input. In a multi-step
 * walk, the current and next anchors advance while the final target stays fixed. */
export function branchStepExplanation(f: BranchAlignmentFacts) {
  const step = f.step;
  if (!step) return;
  const command = commandTerm(step.command);
  if (!command) return;
  const at = ([x, y]: NativePoint) => site(x + 1, y + 1, f.variant === 'linear' ? 'pixel' : 'cell');
  const flow = noun('flow'), launch = noun('launch');
  const openings = count('opening', f.total, f.total);
  const goal = action('fill', { object: openings, instrument: flow });
  const complete = action('reach', { subject: noun('flow', { modifier: 'modeled' }), object: openings,
    destination: { preposition: 'in', term: noun('layout', { modifier: 'final' }) } });
  const why: Clause[] = [];
  const first = step.untested?.[0] === step.command && step.untested.length === f.untestedControls;
  if (first && f.untestedControls > 0) {
    why.push(f.untestedControls === 1
      ? action('remain', { subject: command, destination: { preposition: 'as', term: noun('command', { modifier: 'untested' }) } })
      : action('rank', { subject: noun('testOrder'), object: command, state: 'first',
        destination: { preposition: 'among', term: count('command', f.untestedControls, undefined, 'untested') } }));
  }
  if (f.phase === 'launch') {
    if (f.final !== f.total) return;
    why.push(action('reach', { subject: noun('flow', { modifier: 'modeled' }), object: openings,
      destination: { preposition: 'in', term: noun('layout', { modifier: 'current' }) } }),
      action('use', { object: command, purpose: action('release', { object: flow }) }));
    const expected = check(action('fill', { subject: flow, object: openings,
      destination: { preposition: 'during', term: noun('animation') } }));
    return { clause: sentences(...why), goal, expected };
  }
  const p = step.piece;
  if (!p) return;
  const piece = (location?: Term) => p.shape === 'turn'
    ? noun('piece', { with: noun('turn', { article: 'a' }), location })
    : noun('bar', { modifier: p.shape === 'bar' ? undefined : p.shape, location });
  if (f.phase === 'learn') {
    why.push(action('test', { object: command, purpose: action('measure', { object: noun('movement', { of: piece(at(p.from)) }) }) }),
      action('require', { subject: noun('alignment', { with: noun('opening', { plural: true }) }), object: noun('measurement', { article: 'this' }) }));
    const expected = sentences(action('compare', { object: noun('position', { modifier: 'new', of: noun('bar') }),
      destination: { preposition: 'with', term: at(p.from) } }),
      check(action('stay', { subject: noun('highlight'), destination: { preposition: 'on', term: noun('bar', { modifier: 'same' }) } })));
    return { clause: sentences(...why), goal, expected };
  }
  if (!p.target) return;
  const target = at(p.target);
  if (f.phase === 'select') {
    why.push(action('select', { object: piece(at(p.from)), purpose: action('move', { object: such('it'),
      destination: { preposition: 'to', term: target } }) }));
  } else {
    if (!p.landing || f.moves === null) return;
    why.push(action('reach', { subject: piece(at(p.from)), object: target, tense: 'can',
      destination: { preposition: 'in', term: count('move', f.moves) } }));
  }
  if (f.variant === 'directed' && f.remainingPieces > 0) {
    why.push(action('keep', { subject: noun('order', { article: 'this' }), object: noun('route', { article: 'a' }), state: 'open',
      destination: { preposition: 'for', term: count('piece', f.remainingPieces, undefined, 'remaining') } }));
  }
  if (step.emission || f.carried) {
    why.push(action('supply', { subject: noun('bar', { modifier: 'marked' }), tense: 'can',
      object: noun('flow', { article: 'a', modifier: 'second', ...(step.emission ? { location: at(step.emission) } : {}) }),
      destination: { preposition: 'after', term: launch } }));
  }
  const turn = step.deflection;
  if (turn?.exits.length) {
    why.push(action('predict', { subject: noun('model'), content: action('redirect', { subject: piece(), object: flow,
      origin: at(turn.obstacle), destination: { preposition: 'toward', term: termList(...turn.exits.map(at)) } }) }));
  }
  if (f.final === f.total) why.push(complete);
  if (f.minimumCost !== null) {
    why.push(action('require', { subject: noun('plan', { modifier: 'shortest' }), object: count('command', f.minimumCost, undefined, 'remaining') }));
  }
  if (f.phase === 'select') {
    const expected = check(relate('while', action('move', { subject: noun('highlight'), destination: { preposition: 'to', term: piece(at(p.from)) } }),
      action('stay', { subject: noun('piece', { modifier: 'all' }), manner: 'in place' })));
    return { clause: sentences(...why), goal, expected };
  }
  const tests: Clause[] = [check(action('move', { subject: command, object: piece(), destination: { preposition: 'to', term: at(p.landing!) } }))];
  if (f.projected !== null) {
    tests.push(relate('if', action('reach', { subject: flow, object: count('opening', f.projected, f.total), tense: 'would' }),
      action('release', { subject: such('SIC'), object: such('it'), tense: 'past', destination: { preposition: 'after', term: noun('move', { article: 'this' }) } })));
  } else {
    tests.push(check(action('stay', { subject: noun('bar', { modifier: 'other', plural: true }), manner: 'in place' })));
  }
  if (f.moves !== null && f.moves > 1) {
    tests.push(action('need', { subject: piece(), object: count('move', f.moves - 1, undefined, 'additional'),
      destination: { preposition: 'before', term: launch } }));
  } else if (f.remainingPieces > 0) {
    tests.push(action('move', { subject: such('SIC'), tense: 'must', object: count('piece', f.remainingPieces, undefined, 'other'),
      destination: { preposition: 'before', term: launch } }));
  }
  return { clause: sentences(...why), goal, expected: sentences(...tests) };
}
