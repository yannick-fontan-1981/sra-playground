import type { NativeBox, NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { SURFACE_RAYS, type SurfaceState } from '../logos-engine/v6-surface-program.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, compareTerms, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

export interface SurfaceCopyChoiceFacts {
  phase: 'swatch' | 'stamp' | 'control'; color: number; active: number; pose: number; desired: number; models: number;
  agreed: boolean; gain: number | null; variants: number | null;
  alternative: null | { command: NativeCommand; gain: number; variants: number };
  beforeMismatch: number; afterMismatch: number | null;
  attachment: boolean; commandsCompared: number; remainingStrokes: number;
  command: NativeCommand; current: SurfaceState; expected: SurfaceState | null; predictions: readonly SurfaceState[];
  goal: readonly number[]; referenceBox: NativeBox; workBox: NativeBox;
  swatchBox: NativeBox | null; attachmentBox: NativeBox | null; initialObservation: boolean;
}

const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const pixel = (box: NativeBox) => { const [x, y] = center(box); return site(x + 1, y + 1, 'pixel'); };
const commandTerm = (command: NativeCommand) => input(Number(command.action_ref.slice(6)),
  command.data?.x !== undefined && command.data?.y !== undefined ? [command.data.x, command.data.y] : undefined);
const difference = (before: readonly number[], after: readonly number[]) => after.filter((ink, index) => ink !== before[index]).length;

/** Pose is an observed angular sector, not a measured pixel distance. With unit
 * ray components, relativeTo renders only above/below/left/right of the surface. */
function toolPosition(pose: number, surface: Term): Term {
  const [dx, dy] = SURFACE_RAYS[pose]!;
  return noun('position', { relativeTo: { anchor: surface, dx, dy, unit: 'cell' } });
}

/** Every field comes from the selected stroke, its command and its predicted
 * states before input. No game ID, level number, inherited prose or return is read. */
export function surfaceCopyChoice(facts: SurfaceCopyChoiceFacts, evidence: readonly string[]) {
  const selected = commandTerm(facts.command);
  const surface = noun('surface', { location: pixel(facts.workBox) });
  const reference = noun('reference', { location: pixel(facts.referenceBox) });
  const tool = noun('tool');
  const nextMark = noun('mark', { modifier: 'next', with: noun('pigment', { ink: facts.color }) });
  const workStill = action('stay', { subject: surface, state: 'unchanged' });
  const models = facts.models === 1 ? noun('model', { modifier: 'compatible' }) : count('model', facts.models, facts.models, 'compatible');
  const initial = facts.initialObservation ? [
    action('prepare', { subject: such('SIC'), object: surface, purpose: action('match', { object: reference }) }),
    action('differ', { subject: count('pixel', facts.beforeMismatch, facts.goal.length), destination: { preposition: 'from', term: reference } }),
  ] : [];
  const wanted = action('need', { subject: nextMark, object: tool, location: toolPosition(facts.desired, surface) });
  const expectedChange = facts.expected ? difference(facts.current[2], facts.expected[2]) : 0;

  function returnedState(next: SurfaceState): Clause {
    const changed = difference(facts.current[2], next[2]);
    if (changed) return relate('and',
      action('change', { subject: count('pixel', changed), location: surface }),
      action('differ', { subject: count('pixel', difference(facts.goal, next[2]), facts.goal.length),
        destination: { preposition: 'from', term: reference } }));
    if (next[0] !== facts.pose) return relate('while',
      action('reach', { subject: tool, object: toolPosition(next[0], surface) }), workStill);
    if (next[1] !== facts.active) return relate('while',
      action('become', { subject: tool, object: color(next[1]) }), workStill);
    return action('stay', { subject: pair(tool, surface), state: 'unchanged' });
  }

  let why: Clause;
  let expected: Clause | undefined;
  if (facts.phase === 'swatch') {
    const swatch = noun('swatch', { ink: facts.color, ...(facts.swatchBox ? { location: pixel(facts.swatchBox) } : {}) });
    why = sentences(...initial,
      action('need', { subject: noun('mark', { modifier: 'next' }), object: noun('pigment', { ink: facts.color }) }),
      action('differ', { subject: noun('pigment', { modifier: 'active', ink: facts.active }), destination: { preposition: 'from', term: noun('pigment', { ink: facts.color }) } }),
      action('select', { object: swatch, purpose: action('prepare', { object: nextMark }) }));
    expected = check(relate('while', action('become', { subject: tool, object: color(facts.color) }), workStill));
  } else if (facts.phase === 'stamp' || expectedChange > 0) {
    const part = noun('piece', { modifier: 'smaller', of: tool, ...(facts.attachmentBox ? { location: pixel(facts.attachmentBox) } : {}) });
    const marking = facts.attachment
      ? action(facts.agreed ? 'use' : 'test', { object: part,
        purpose: action('produce', { object: nextMark, location: surface }) })
      : action('use', { object: selected, purpose: action('produce', { object: nextMark,
        origin: noun('position', { modifier: 'current', of: tool }), location: surface }) });
    const projectedMismatch = facts.afterMismatch === null ? [] : [
      action('predict', { subject: noun('model', { modifier: 'compatible' }),
        content: facts.afterMismatch < facts.beforeMismatch
          ? action('reduce', { subject: noun('mark'), object: noun('mismatch', { plural: true, with: reference }),
            origin: count('pixel', facts.beforeMismatch), destination: { preposition: 'to', term: count('pixel', facts.afterMismatch) } })
          : action('leave', { subject: noun('mark'), object: count('mismatch', facts.afterMismatch), destination: { preposition: 'with', term: reference } }) }),
      ...(facts.afterMismatch >= facts.beforeMismatch ? [
        action('use', { subject: noun('plan', { modifier: 'modeled' }), object: noun('mark'),
          destination: { preposition: 'before', term: noun('mark', { modifier: 'remaining', plural: true }) } }),
      ] : []),
    ];
    why = sentences(...initial, marking, ...projectedMismatch,
      action('require', { subject: noun('plan', { modifier: 'modeled' }), object: count('mark', facts.remainingStrokes),
        purpose: action('match', { object: reference }) }));
    if (facts.expected) expected = check(returnedState(facts.expected));
  } else {
    const alternative = facts.alternative;
    const ranking: Clause[] = [];
    if (alternative && facts.gain !== null) {
      const other = commandTerm(alternative.command);
      ranking.push(compareTerms(noun('progress', { modifier: 'projected', of: selected }),
        facts.gain === alternative.gain ? 'equals' : facts.gain > alternative.gain ? 'exceeds' : 'is less than', noun('progress', { modifier: 'projected', of: other })));
      if (facts.gain === alternative.gain) ranking.push(facts.variants !== alternative.variants
        ? relate('while', action('distinguish', { subject: selected, object: count('return', facts.variants ?? 0, undefined, 'different'), tense: 'can' }),
          action('distinguish', { subject: other, object: count('return', alternative.variants, undefined, 'different'), tense: 'can' }))
        : action('rank', { subject: noun('order', { of: noun('command', { plural: true }) }), object: selected, state: 'first' }));
    }
    const prepare = facts.expected && facts.expected[0] !== facts.pose
      ? action('predict', { subject: models, content: action('move', { subject: selected, object: tool,
        destination: { preposition: 'to', term: toolPosition(facts.expected[0], surface) },
        purpose: action('prepare', { object: nextMark }) }) })
      : action('test', { object: selected, purpose: action('prepare', { object: nextMark }) });
    why = sentences(...initial, wanted, prepare,
      ...(!alternative ? [action('rank', { subject: noun('search'), object: selected, state: 'first',
        destination: { preposition: 'among', term: count('control', facts.commandsCompared, undefined, 'available') } })] : []),
      ...ranking,
      ...(!facts.agreed && facts.variants !== null
        && !(alternative && facts.gain === alternative.gain && facts.variants !== alternative.variants) ? [action('distinguish', { subject: noun('test'),
        object: count('return', facts.variants, undefined, 'different'), tense: 'can' })] : []));
    const possibilities = facts.expected ? [facts.expected] : facts.predictions;
    const alternatives = [...new Map(possibilities.map(next => {
      const clause = returnedState(next); return [JSON.stringify(clause), clause] as const;
    })).values()];
    if (alternatives.length) expected = check(alternatives.reduce((a, b) => relate('or', a, b)));
  }
  return choiceRationale('surface-copy.stroke-fit-and-control-information.v1', why, { ...facts }, evidence,
    { goal: check(action('match', { subject: surface, object: reference })), ...(expected ? { expected } : {}) });
}
