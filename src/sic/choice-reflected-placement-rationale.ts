import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { ReflectionChoiceFacts } from './choice-route-rationales.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export interface ReflectedSubject {
  readonly kind: 'piece' | 'horizontal_axis' | 'vertical_axis';
  readonly color: number;
  readonly point: NativePoint;
}
export interface ReflectionReturnFacts {
  readonly observationRef: string;
  readonly selection?: { readonly requested: ReflectedSubject; readonly observed: ReflectedSubject };
  readonly targets?: { readonly before: number; readonly after: number; readonly revealed: readonly NativePoint[] };
}
export interface ReflectionDisplayFacts {
  readonly returned?: ReflectionReturnFacts;
  readonly selected: ReflectedSubject | null;
  readonly requested: ReflectedSubject | null;
  readonly projected: ReflectedSubject | null;
  readonly required: ReflectedSubject | null;
  readonly newlyCoveredTarget: NativePoint | null;
  readonly retainedTarget: NativePoint | null;
  readonly newTargetCount: number;
  readonly lostTargetCount: number;
}

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
function subject(value: ReflectedSubject | null): Term {
  if (!value) return noun('contributor', { modifier: 'selected' });
  return value.kind === 'piece' ? noun('piece', { ink: value.color, location: at(value.point) })
    : noun('line', { modifier: value.kind === 'horizontal_axis' ? 'horizontal' : 'vertical',
      of: noun('reflection', { article: undefined }), location: at(value.point) });
}

/** The selected native reflection family supplies these display facts. This
 * composer does not decode legacy prose, rerank controls or modify the plan. */
export function reflectedPlacementChoice(f: ReflectionChoiceFacts, d: ReflectionDisplayFacts, evidence: readonly string[]) {
  const selected = subject(d.selected), requested = subject(d.requested ?? d.selected);
  const command = input(Number(f.input.slice(6)));
  const selection = f.strategy === 'select_reflected_contributor';
  const pieces = noun('piece', { plural: true });
  const copies = noun('reflection', { plural: true });
  const cover = pair(pieces, copies);
  const required: Clause[] = d.required ? [action('require', {
    subject: noun('plan', { modifier: 'selected' }), content: action('be', {
      subject: requested, location: at(d.required.point),
    }),
  })] : [];
  let why: Clause, expected: Clause, criterion: string;
  if (selection) {
    criterion = 'select_named_contributor';
    why = sentences(...required, action('require', { subject: noun('movement', { modifier: 'next' }),
      object: noun('selection', { of: requested }) }),
    check(action('transfer', { subject: command, object: noun('selection'),
      destination: { preposition: 'to', term: requested } })));
    const selectionCheck = check(relate('and', f.orthogonal ? action('change', { subject: noun('selection') })
      : action('transfer', { subject: noun('selection'), destination: { preposition: 'to', term: requested } }),
    action('stay', { subject: noun('arrangement'), manner: 'in place' })));
    expected = f.orthogonal ? sentences(selectionCheck, action('identify', {
      object: noun('recipient', { of: noun('selection') }), destination: { preposition: 'after', term: command },
    })) : selectionCheck;
  } else if (!d.projected || f.coveredAfter === null) {
    criterion = 'measure_named_contributor';
    why = sentences(action('rank', { subject: command, state: 'first',
      destination: { preposition: 'among', term: count('command', f.unknown.length, undefined, 'unmeasured') } }),
    action('measure', { object: noun('movement', { of: selected }),
      purpose: action('predict', { object: noun('coverage', { of: noun('cell', { modifier: 'marked', plural: true }) }) }) }));
    expected = check(relate('and', action('move', { subject: selected }),
      action('change', { subject: noun('position', { of: copies, plural: true }) })));
  } else {
    criterion = f.confirmed ? 'move_named_contributor' : 'verify_named_transferred_control';
    const position = action('reach', { subject: selected, object: at(d.projected.point), tense: 'should' });
    const coverage = action('cover', { subject: cover, object: count('cell', f.coveredAfter, f.total, 'marked'), tense: 'should' });
    const observedBasis = f.confirmed
      ? action('support', { subject: noun('displacement', { modifier: 'measured' }), object: noun('movement', { of: selected }) })
      : check(action('move', { subject: command, object: selected, destination: { preposition: 'to', term: at(d.projected.point) } }));
    const result: Clause = f.coveredAfter === f.coveredBefore
      ? action('keep', { subject: noun('movement', { modifier: 'projected' }),
        object: noun('count', { of: noun('cell', { modifier: 'covered', plural: true }) }), state: 'unchanged' })
      : action('change', { subject: noun('movement', { modifier: 'projected' }), object: noun('coverage'),
        origin: count('cell', f.coveredBefore, f.total, 'marked'),
        destination: { preposition: 'to', term: count('cell', f.coveredAfter, f.total, 'marked') } });
    const sample: Clause[] = d.newlyCoveredTarget ? [action('cover', {
      subject: cover, object: noun('cell', { modifier: 'marked', location: at(d.newlyCoveredTarget) }), tense: 'should',
    })] : [];
    const exchanged: Clause[] = f.coveredAfter === f.coveredBefore && d.newTargetCount > 0 && d.lostTargetCount > 0
      ? [relate('and', action('lose', { subject: cover, object: noun('coverage', { article: undefined, of: count('cell', d.lostTargetCount, undefined, 'marked') }), tense: 'should' }),
        action('cover', { subject: cover, object: count('target', d.newTargetCount, undefined, 'other'), tense: 'should' }))] : [];
    const priority: Clause[] = [];
    const controls = (f.eligibleControls ?? []).flatMap(value => value && typeof value === 'object'
      && 'role' in value && (value.role === 'axis' || value.role === 'piece')
      ? [{ role: value.role, action: 'action' in value && typeof value.action === 'string' ? value.action : null }] : []);
    if (controls.length > 1) {
      if (f.orthogonal) priority.push(action('rank', { subject: command, state: 'first',
        destination: { preposition: 'among', term: count('control', controls.length, undefined, 'compatible') },
        instrument: noun('order', { modifier: 'observed' }) }));
      else {
        const selectedRole = f.focus === 'axis' ? 'axis' : 'piece';
        // The native sort prefers measurements on this contributor role, then
        // transferred piece effects, then command order. Two effect records can
        // name the SAME button; they must not become two different commands.
        if (controls[0]!.role === selectedRole && controls.some(control => control.role !== selectedRole))
          priority.push(action('rank', { subject: noun('displacement', { modifier: 'measured', of: selected }),
            destination: { preposition: 'before', term: noun('displacement', { modifier: 'transferred', of: pieces }) } }));
        const preferred = controls.filter(control => control.role === controls[0]!.role);
        const commands = new Set(preferred.flatMap(control => control.action === null ? [] : [control.action]));
        if (commands.size > 1) priority.push(action('rank', { subject: command, state: 'first',
          destination: { preposition: 'among', term: count('command', commands.size, undefined, 'compatible') },
          instrument: noun('order', { of: noun('command', { plural: true }) }) }));
      }
    }
    const preparation: Clause[] = d.required && f.coveredAfter <= f.coveredBefore
      ? [action('prepare', { subject: noun('movement', { modifier: 'projected' }),
        object: noun('alignment', { modifier: 'planned', location: at(d.required.point) }) })] : [];
    why = sentences(...required, observedBasis, position, result, ...exchanged, ...preparation, ...sample, ...priority);
    const fixed = d.selected?.kind === 'piece' ? noun('line', { of: noun('reflection', { article: undefined }), plural: true }) : pieces;
    expected = sentences(check(relate('and', action('reach', { subject: selected, object: at(d.projected.point) }),
      action('stay', { subject: fixed, manner: 'in place' }))),
    check(action('match', { subject: noun('position', { of: copies, plural: true }),
      object: noun('position', { modifier: 'projected', plural: true }) })), coverage, ...sample);
  }
  const returned: Clause[] = [];
  if (d.returned?.selection) {
    const actual = d.returned.selection;
    returned.push(action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: d.returned.observationRef }),
      content: relate('and', action('receive', { subject: subject(actual.observed), object: noun('selection'), tense: 'past' }),
        action('receive', { subject: subject(actual.requested), object: noun('selection'), tense: 'past', negative: true })), tense: 'past' }));
  }
  if (d.returned?.targets?.revealed.length) {
    const targets = d.returned.targets;
    const revealed = targets.revealed.map(point => noun('cell', { modifier: 'marked', location: at(point) }));
    returned.push(action('reveal', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: d.returned.observationRef }),
      object: revealed.length <= 2 ? (revealed.length === 2 ? pair(revealed[0]!, revealed[1]!) : revealed[0]!)
        : count('cell', revealed.length, undefined, 'marked'), tense: 'past' }),
    action('change', { subject: noun('count', { of: noun('cell', { modifier: 'marked', plural: true }) }),
      origin: count('cell', targets.before), destination: { preposition: 'to', term: count('cell', targets.after) }, tense: 'past' }));
  }
  return choiceRationale('reflection_detail.' + criterion, returned.length ? sentences(...returned, why) : why, { ...f, display: d }, evidence,
    { goal: action('cover', { object: count('cell', f.total, f.total, 'marked'), instrument: cover }), expected });
}

