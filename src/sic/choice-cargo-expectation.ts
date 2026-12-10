import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';
import type { CargoOperationReceipt } from './cargo-operation-evidence.ts';

type Cell = readonly [number, number];
type Intent = 'move' | 'attach' | 'turn' | 'drop';

/** This is the pose already retained by the cargo planner and consumed by its
 * return guard. "Measured" describes the operation, not a guaranteed outcome
 * for this new arrangement. In particular, an attachment may split a group. */
export interface CargoStepForecast {
  readonly guard: 'cargo_pose';
  readonly intent: Intent;
  readonly basis: 'measured_operation' | 'unmeasured_operation';
  readonly input: string;
  readonly grid: { readonly origin: Cell; readonly pitch: number; readonly core: number };
  readonly actor: { readonly ink: number; readonly before: Cell; readonly after: Cell };
  readonly heldBefore: number;
  readonly heldAfter: number;
  readonly subject: number;
  readonly groups: readonly { readonly before: readonly Cell[]; readonly after: readonly Cell[]; readonly freeInk: number }[];
  readonly receivingCells: readonly Cell[];
  readonly operationReceipt?: CargoOperationReceipt;
  readonly requiredGuard?: 'cargo_step_bound' | 'cargo_landing_still_available';
}

const at = (cell: Cell) => site(cell[0] + 1, cell[1] + 1);
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const sameCells = (a: readonly Cell[], b: readonly Cell[]) => a.length === b.length && a.every(cell => b.some(other => same(cell, other)));
const validCell = (cell: Cell) => cell.length === 2 && cell.every(value => Number.isSafeInteger(value) && value >= 0);
const validInk = (ink: number) => Number.isSafeInteger(ink) && ink >= 0;
const sites = (cells: readonly Cell[]): Term => cells.length > 2 ? termList(...cells.map(at))
  : cells.length === 2 ? pair(at(cells[0]!), at(cells[1]!)) : at(cells[0]!);
const tiles = (number: number) => number === 1 ? noun('tile') : count('tile', number, number);
const bareColor: Term = { kind: 'noun', head: 'color' };

function locations(cells: readonly Cell[]) {
  for (const axis of [0, 1] as const) {
    const ordered = [...cells].sort((a, b) => a[axis] - b[axis]);
    if (ordered.length > 2 && ordered.every((cell, index) => cell[1 - axis] === ordered[0]![1 - axis]
      && cell[axis] === ordered[0]![axis] + index)) {
      return { destination: { preposition: 'between' as const, term: pair(at(ordered[0]!), at(ordered.at(-1)!)) } };
    }
  }
  return { location: sites(cells) };
}

function occupy(cells: readonly Cell[], subject?: Term, receiving = false) {
  return action('occupy', { ...(subject ? { subject } : {}), object: noun('cell', {
    ...(cells.length > 1 ? { plural: true } : {}), ...(receiving ? { modifier: 'receiving' } : {}),
  }), ...locations(cells) });
}

function supported(forecast: CargoStepForecast): boolean {
  if (forecast.guard !== 'cargo_pose' || !['measured_operation', 'unmeasured_operation'].includes(forecast.basis)
    || !['move', 'attach', 'turn', 'drop'].includes(forecast.intent) || !/^ACTION[1-7]$/.test(forecast.input)
    || !validInk(forecast.actor.ink) || !validCell(forecast.actor.before) || !validCell(forecast.actor.after)
    || !validCell(forecast.grid.origin) || !Number.isSafeInteger(forecast.grid.pitch) || forecast.grid.pitch < 1 || !validInk(forecast.grid.core)
    || !forecast.groups.length || forecast.groups.some(group => !group.before.length || !group.after.length || !validInk(group.freeInk)
      || [...group.before, ...group.after].some(cell => !validCell(cell)))
    || forecast.receivingCells.some(cell => !validCell(cell))) return false;
  if (![forecast.subject, forecast.heldBefore, forecast.heldAfter].every(index => Number.isSafeInteger(index)
    && index >= -1 && index < forecast.groups.length)) return false;
  if (forecast.groups.some((group, index) => index !== forecast.subject && !sameCells(group.before, group.after))) return false;
  const group = forecast.groups[forecast.subject];
  if (forecast.intent === 'move') {
    if (forecast.subject !== forecast.heldBefore || forecast.heldAfter !== forecast.heldBefore) return false;
    const dx = forecast.actor.after[0] - forecast.actor.before[0], dy = forecast.actor.after[1] - forecast.actor.before[1];
    return Math.abs(dx) + Math.abs(dy) === 1 && (!group || sameCells(group.before.map(([x, y]): Cell => [x + dx, y + dy]), group.after));
  }
  if (!group || !same(forecast.actor.before, forecast.actor.after)) return false;
  if (forecast.intent === 'attach') return forecast.heldBefore === -1 && forecast.heldAfter === forecast.subject && sameCells(group.before, group.after);
  if (forecast.heldBefore !== forecast.subject) return false;
  if (forecast.intent === 'drop') return forecast.heldAfter === -1 && sameCells(group.before, group.after)
    && group.after.every(cell => forecast.receivingCells.some(receiver => same(cell, receiver)));
  const [x, y] = forecast.actor.before;
  return forecast.intent === 'turn' && forecast.heldAfter === forecast.subject
    && !sameCells(group.before, group.after)
    && sameCells(group.before.map(([a, b]): Cell => [x + y - b, y + a - x]), group.after);
}

/** No legacy prose or return board enters this composition. A wrong public
 * return must refute the retained prediction; it cannot rewrite its wording. */
export function cargoExpectedClause(forecast: CargoStepForecast): Clause | undefined {
  if (!supported(forecast)) return;
  const certainty = forecast.basis === 'measured_operation' ? 'that' : 'whether';
  const piece = noun('piece', { ink: forecast.actor.ink });
  const clauses: Clause[] = [check(forecast.intent === 'move'
    ? action('move', { subject: piece, origin: at(forecast.actor.before), destination: { preposition: 'to', term: at(forecast.actor.after) } })
    : action('stay', { subject: piece, location: at(forecast.actor.after) }), certainty)];
  const group = forecast.groups[forecast.subject];
  if (group) {
    const subject = tiles(group.after.length);
    if (forecast.intent === 'move') clauses.push(check(action('move', { subject,
      destination: { preposition: 'with', term: piece }, purpose: occupy(group.after) }), certainty));
    else if (forecast.intent === 'attach') clauses.push(check(relate('while',
      action('change', { subject, object: bareColor, ...locations(group.after) }),
      action('stay', { subject: noun('group'), manner: 'in place' })), certainty));
    else if (forecast.intent === 'turn') clauses.push(check(action('move', { subject: noun('rotation', { modifier: 'clockwise' }),
      object: subject, purpose: occupy(group.after) }), certainty));
    else clauses.push(check(relate('while',
      action('return', { subject, destination: { preposition: 'to', term: noun('color', { ink: group.freeInk }) } }),
      occupy(group.after, noun('group'), true)), certainty));
  }
  const resting = forecast.groups.length - Number(!!group);
  if (resting) clauses.push(check(action('stay', { subject: resting === 1 ? noun('group', group ? { modifier: 'other' } : {})
    : count('group', resting, group ? undefined : resting, group ? 'other' : undefined), manner: 'in place' }), certainty));
  return sentences(...clauses);
}

/** Preserve the existing Why certificate, criterion and evidence. This new
 * channel still requires an independent source/variant review for admission. */
export function withCargoExpectation(choice: ChoiceRationale | undefined, forecast: CargoStepForecast): ChoiceRationale | undefined {
  const known = forecast.basis === 'measured_operation';
  if (!choice || choice.invalid || choice.criterion !== `cargo.${forecast.intent}_${known ? 'measured' : 'modeled'}`
    || choice.facts.intent !== forecast.intent || choice.facts.known !== known || choice.facts.input !== forecast.input) return choice;
  const expected = cargoExpectedClause(forecast);
  const receipt = forecast.operationReceipt;
  const evidence = receipt ? [...choice.evidence, receipt.beforeRef, receipt.afterRef] : choice.evidence;
  return expected ? choiceRationale(choice.criterion, choice.clause, { ...choice.facts, forecast }, evidence,
    { ...(choice.goal ? { goal: choice.goal } : {}), expected }) : choice;
}
