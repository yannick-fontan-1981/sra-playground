import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Cell = { col: number; row: number };
type Grid = { x: number; y: number; pitch: number };
type Move = { train: number; rail: Cell; col: number; travel: number };
type Train = Cell & { length: number };
export type RailTransferEffect = { source: Cell; arm: Cell; destination: Cell; load: string; fills: boolean; exposes: boolean };
type Rank = { filled: number; exposed: number; disturbed: number; transfers: number };
export interface RailChoiceFacts {
  grid: Grid;
  sourceBoard: { trains: unknown[]; arms: unknown[]; rails: Cell[]; stock: unknown[] };
  before: Train;
  after: Train;
  move: Move;
  selection: 'retained' | 'immediate' | 'preparation';
  prediction: Rank & { arms: Cell[] };
  effect: RailTransferEffect | null;
  alternatives: (Rank & { move: Move })[];
  continuation: { purpose: 'fill' | 'expose'; moves: Move[]; nextBefore: Train; nextAfter: Train; terminalEffect: RailTransferEffect | null } | null;
  retainedReturn: string | null;
}

const point = (grid: Grid, cell: Cell): readonly [number, number] =>
  [grid.x + cell.col * grid.pitch + Math.floor(grid.pitch / 2), grid.y + cell.row * grid.pitch + Math.floor(grid.pitch / 2)];
const position = (grid: Grid, cell: Cell) => {
  const [x, y] = point(grid, cell);
  return site(x + 1, y + 1, 'pixel');
};
const carrierCenter = (grid: Grid, train: Train) => site(
  grid.x + train.col * grid.pitch + Math.floor(train.length * grid.pitch / 2) + 1,
  grid.y + train.row * grid.pitch + Math.floor(grid.pitch / 2) + 1, 'pixel');
const carrierAt = (grid: Grid, train: Train) => noun('carrier', { location: carrierCenter(grid, train) });
const receiverAt = (grid: Grid, effect: RailTransferEffect) => noun('slot', {
  modifier: effect.fills ? 'matching' : 'receiving', location: position(grid, effect.destination),
});

/** The cell sites in an effect belong to the projected alignment, not necessarily
 * to the current picture. Keep that distinction in the text and in the facts. */
function transferProjection(grid: Grid, effect: RailTransferEffect): Clause {
  return action('move', {
    subject: noun('transfer', { modifier: 'projected', location: position(grid, effect.arm) }),
    object: noun('load'), tense: 'should', origin: position(grid, effect.source),
    destination: { preposition: 'to', term: receiverAt(grid, effect) },
    purpose: effect.fills ? action('fill', { object: noun('slot', { modifier: 'matching' }) })
      : action('expose', { object: noun('slot', { location: position(grid, effect.source) }) }),
  });
}

function movement(grid: Grid, before: Train, after: Train, travel: number, command?: Term): Clause {
  return action('move', { subject: command, object: carrierAt(grid, before),
    destination: { preposition: 'to', term: carrierCenter(grid, after) },
    extent: count('cell', travel), ...(command ? { tense: 'should' as const } : {}) });
}

function preference(facts: RailChoiceFacts): { criterion: string; clause: Clause } {
  const other = facts.alternatives[0], current = facts.prediction;
  const selected = noun('alignment', { modifier: 'selected' }), rival = noun('alignment', { modifier: 'next' });
  const contrast = (field: 'filled' | 'exposed' | 'disturbed' | 'transfers', head: 'slot' | 'load' | 'transfer',
    modifier: 'filled' | 'exposed' | 'displaced' | undefined) => {
    const quantity = (amount: number) => modifier === 'displaced'
      ? noun('displacement', { of: count(head, amount) }) : count(head, amount, undefined, modifier);
    return relate('while', action('project', { subject: selected, object: quantity(current[field]) }),
      action('project', { subject: rival, object: quantity(other![field]) }), 'comma');
  };
  if (!other) return { criterion: 'only_available_alignment',
    clause: action('have', { subject: noun('board'), object: count('alignment', 1, undefined, 'available') }) };
  if (current.filled !== other.filled) return { criterion: 'fill_more_slots', clause: contrast('filled', 'slot', 'filled') };
  if (current.exposed !== other.exposed) return { criterion: 'expose_more_slots', clause: contrast('exposed', 'slot', 'exposed') };
  if (current.disturbed !== other.disturbed) return { criterion: 'preserve_placed_loads', clause: contrast('disturbed', 'load', 'displaced') };
  if (current.transfers !== other.transfers) return { criterion: 'prefer_more_transfers', clause: contrast('transfers', 'transfer', undefined) };
  if (facts.move.travel !== other.move.travel) return { criterion: 'prefer_shorter_shift', clause: sentences(
    action('project', { subject: pair(selected, rival), object: noun('effect', { modifier: 'same', plural: true }) }),
    relate('while', action('require', { subject: selected, object: noun('shift', { of: count('cell', facts.move.travel) }) }),
      action('require', { subject: rival, object: noun('shift', { of: count('cell', other.move.travel) }) }), 'comma')) };
  return { criterion: 'retain_search_order', clause: sentences(
    action('have', { subject: pair(selected, rival), object: pair(noun('effect', { modifier: 'same', plural: true }), noun('distance', { modifier: 'same' })) }),
    action('select', { subject: noun('search'), object: noun('alignment', { modifier: 'earlier' }), instrument: noun('order', { of: noun('search') }) })) };
}

/** The selector passes its exact ranking and retained route. No outcome or
 * inherited prose is used to construct this pre-command certificate. */
export function railTransferChoice(facts: RailChoiceFacts, evidence: readonly string[]) {
  const { grid, before, after, move, prediction, effect, continuation } = facts;
  const command = input(6, point(grid, move.rail));
  const shift = movement(grid, before, after, move.travel, command);
  const orientation = action('be', { subject: noun('movement', { modifier: 'projected' }),
    object: noun('shift', { article: 'a', modifier: after.col < before.col ? 'leftward' : 'rightward', of: count('cell', move.travel) }) });
  const physical = effect ? transferProjection(grid, effect) : prediction.transfers
    ? action('predict', { subject: noun('model'), object: count('transfer', prediction.transfers) })
    : action('stay', { subject: noun('load', { article: 'each' }), state: 'unchanged',
      destination: { preposition: 'on', term: noun('carrier', { article: 'its' }) }, tense: 'should' });
  let criterion: string, selectedBecause: Clause;
  if (facts.selection === 'retained') {
    criterion = facts.retainedReturn ? 'continue_confirmed_route' : 'continue_available_route';
    selectedBecause = facts.retainedReturn ? action('confirm', {
      subject: noun('return', { of: noun('action', { evidenceActionRef: facts.retainedReturn, modifier: 'earlier' }) }),
      object: noun('placement', { modifier: 'predicted' }), tense: 'past' })
      : action('have', { subject: noun('route', { modifier: 'retained' }),
        object: noun('alignment', { modifier: 'available' }), destination: { preposition: 'at', term: noun('step', { modifier: 'next' }) } });
  } else if (facts.selection === 'preparation') {
    criterion = 'prepare_later_transfer';
    selectedBecause = sentences(
      action('predict', { subject: noun('model'), object: noun('slot', { modifier: 'filled' }), negative: true,
        destination: { preposition: 'after', term: count('shift', 1) } }),
      action('predict', { subject: noun('model'), object: noun('slot', { modifier: 'exposed' }), negative: true,
        destination: { preposition: 'after', term: count('shift', 1) } }));
  } else {
    const ranked = preference(facts);
    criterion = ranked.criterion;
    selectedBecause = ranked.clause;
  }
  const routeClauses: Clause[] = [];
  if (continuation?.moves[0]) {
    const next = continuation.moves[0];
    routeClauses.push(action('require', { subject: noun('route', { modifier: 'prepared' }),
      object: count('move', continuation.moves.length, undefined, 'remaining'),
      purpose: action(continuation.purpose === 'fill' ? 'fill' : 'expose', { object: noun('slot') }) }));
    routeClauses.push(movement(grid, continuation.nextBefore, continuation.nextAfter, next.travel,
      noun('move', { modifier: 'next' })));
    if (continuation.terminalEffect) routeClauses.push(transferProjection(grid, continuation.terminalEffect));
  }
  const why = sentences(selectedBecause, shift, orientation, ...routeClauses, ...(effect ? [physical] : []));
  const returnedLoad = effect ? sentences(
    check(action('occupy', { subject: noun('load', { modifier: 'matching' }), object: receiverAt(grid, effect) })),
    ...(effect.exposes ? [check(action('be', { subject: noun('slot', { location: position(grid, effect.source) }), state: 'visible' }))] : []),
    action('predict', { subject: noun('model'), object: count('transfer', prediction.transfers) }))
    : prediction.transfers ? check(action('match', {
      subject: noun('position', { of: noun('load', { plural: true }), plural: true }),
      object: noun('prediction', { of: count('transfer', prediction.transfers) }) }))
      : check(action('stay', { subject: noun('load', { article: 'each' }), state: 'unchanged',
        destination: { preposition: 'on', term: noun('carrier', { article: 'its' }) } }));
  const firstArm = prediction.transfers > 0 ? prediction.arms[0] : undefined;
  const expected = sentences(check({ ...(shift as Extract<Clause, { kind: 'action' }>), tense: 'present' }), orientation, returnedLoad,
    ...(firstArm ? [action('predict', { subject: noun('model'),
      object: noun('transfer', { article: 'a', location: position(grid, firstArm) }) })] : []));
  return choiceRationale('rail.' + criterion, why, facts as unknown as Record<string, unknown>, evidence, {
    goal: action('fill', { object: noun('slot', { modifier: 'matching', plural: true }), instrument: noun('load', { plural: true }) }),
    expected,
  });
}
