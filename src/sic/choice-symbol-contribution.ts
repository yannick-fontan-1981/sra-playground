import { FrameGrid, measureConcentricFrames } from '../logos-engine/v5-concentric-frames.ts';
import type { DiagramRow } from '../logos-engine/v5-symbolic-diagrams.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { SymbolStep, SymbolTransaction } from './observed-symbol-transactions.ts';
import type { VisibleInstruction } from './visible-instruction-card.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export interface SymbolContributionChoiceFacts {
  instruction: VisibleInstruction;
  transferred: boolean;
  target: NativePoint;
  value?: number;
  valueSource: 'pointed_solid' | 'selected_outline' | 'transaction_step' | 'unavailable';
  clickedValue?: number;
  selected?: { value: number; point: NativePoint; box: NativeBox; observationRef: string };
  recipeInput?: boolean;
  intermediate?: boolean;
  recipe?: DiagramRow;
  demand?: { value: number; box: NativeBox };
  measuredDiagram?: unknown;
}

/** Retain the same unique tight outline counted by measureDiagramCandidate.
 * Its center is the selected symbol; the clicked center may be an empty slot
 * or the background inside a hollow request. Neither is a selected value. */
export function guidedSymbolChoiceFacts(instruction: VisibleInstruction, frame: FrameGrid, target: NativePoint,
  appearance: number, measuredDiagram: Record<string, unknown>, observationRef: string): SymbolContributionChoiceFacts {
  const [x, y] = target, clickedValue = frame.rows[y]?.[x];
  const tight = measuredDiagram.diagram_tight_white_center_count === 1
    ? measureConcentricFrames(frame).filter(candidate => candidate.outer_value === appearance && candidate.maximum_equal_padding === 1)
    : [];
  const selectedFrame = tight.length === 1 ? tight[0] : undefined;
  const selectedValue = selectedFrame && frame.rows[selectedFrame.center[0]]?.[selectedFrame.center[1]];
  const selected = selectedFrame && selectedValue !== undefined ? {
    value: selectedValue, point: [selectedFrame.center[1], selectedFrame.center[0]] as NativePoint,
    box: [selectedFrame.left, selectedFrame.top, selectedFrame.right, selectedFrame.bottom] as NativeBox, observationRef,
  } : undefined;
  const pointed = instruction === 'select_indicated_symbol' && measuredDiagram.diagram_point_full_symbol_count === 1;
  const consumes = instruction === 'load_indicated_operand' || instruction === 'deliver_matching_symbol';
  return { instruction, transferred: false, target, clickedValue, measuredDiagram, ...(selected ? { selected } : {}),
    ...(pointed && clickedValue !== undefined ? { value: clickedValue, valueSource: 'pointed_solid' as const }
      : consumes && selected ? { value: selected.value, valueSource: 'selected_outline' as const }
      : { valueSource: 'unavailable' as const }) };
}

const transferredInstructions: Record<SymbolStep['kind'], VisibleInstruction> = {
  select: 'select_indicated_symbol', load: 'load_indicated_operand', deliver: 'deliver_matching_symbol', transform: 'apply_indicated_transformation',
};

/** The selected transaction already distinguishes ingredients, products and
 * requests, including repeated products. Keep that job, not the activation ink. */
export function transferredSymbolChoiceFacts(step: SymbolStep, transaction: SymbolTransaction): SymbolContributionChoiceFacts {
  const recipe = 'recipe' in step.job ? step.job.recipe : undefined;
  const demand = 'demand' in step.job ? step.job.demand : undefined;
  const consumes = step.kind === 'load' || step.kind === 'deliver';
  const validValue = !consumes || transaction.held === step.value;
  return { instruction: transferredInstructions[step.kind], transferred: true, target: step.point,
    ...(validValue ? { value: step.value, valueSource: 'transaction_step' as const } : { valueSource: 'unavailable' as const }),
    recipeInput: !!recipe, intermediate: step.intermediate, ...(recipe ? { recipe } : {}), ...(demand ? { demand } : {}) };
}

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const quantities = (values: readonly number[]): Term => {
  const totals = new Map<number, number>();
  for (const value of values) totals.set(value, (totals.get(value) ?? 0) + 1);
  const items = [...totals].map(([ink, amount]) => ({ ...count('symbol', amount), ink }));
  return items.length === 1 ? items[0]! : termList(...items);
};

export function symbolContributionChoiceRationale(facts: SymbolContributionChoiceFacts, evidence: readonly string[]) {
  const value = facts.valueSource === 'unavailable'
    || facts.valueSource === 'selected_outline' && (!facts.selected || !evidence.includes(facts.selected.observationRef))
    ? undefined : facts.value;
  const symbol = noun('symbol', { ...(value === undefined ? {} : { ink: value }),
    ...(facts.valueSource === 'pointed_solid' ? { modifier: 'solid' as const } : {}) });
  const selected = noun('symbol', { modifier: 'selected', ...(value === undefined ? {} : { ink: value }),
    ...(facts.selected ? { location: pixel(facts.selected.point) } : {}) });
  const target = pixel(facts.target), recipe = noun('recipe', { modifier: 'visible' });
  const slot = noun('slot', { of: noun('operand'), location: target });
  const measured = facts.measuredDiagram && typeof facts.measuredDiagram === 'object'
    ? facts.measuredDiagram as Record<string, unknown> : undefined;
  const hollowMatchesSelected = !facts.transferred && measured?.diagram_point_hollow_matches_tight_value_count === 1;
  const request = noun('request', { modifier: 'open', location: target,
    ...(hollowMatchesSelected ? { with: noun('outline', { ...(value === undefined ? {} : { ink: value }) }) } : {}) });
  const outline = noun('outline', { modifier: 'selection' });
  let clause: Clause, goal: Clause, expected: Clause;
  switch (facts.instruction) {
    case 'select_indicated_symbol':
      goal = action('select', { object: symbol, instrument: input(6, facts.target) });
      clause = facts.transferred ? sentences(
        action('be', { subject: noun('symbol', { ...(value === undefined ? {} : { ink: value }), location: target }),
          destination: { preposition: 'in', term: noun('stock') } }),
        action('need', { subject: facts.recipeInput ? recipe : noun('request', { modifier: 'open', ...(facts.demand ? {
          location: pixel([(facts.demand.box[0]+facts.demand.box[2])/2,(facts.demand.box[1]+facts.demand.box[3])/2]) } : {}) }),
          object: noun('symbol', { article: 'this' }) }))
        : sentences(action('mark', { subject: noun('guide'), object: symbol, location: target }),
          action('require', { subject: noun('test'), object: noun('selection', { article: 'a' }) }));
      expected = check(action('appear', { subject: noun('outline', { modifier: 'selection', of: symbol }), location: target }));
      break;
    case 'load_indicated_operand':
      goal = action('fill', { object: slot, instrument: selected });
      clause = facts.transferred
        ? sentences(action('match', { subject: selected, object: noun('inputValue', { modifier: 'next', of: recipe }) }),
          action('be', { subject: slot, state: 'empty' }))
        : action('require', { subject: slot, object: selected,
          purpose: action('test', { object: noun('operation', { modifier: 'indicated' }) }) });
      expected = sentences(check(action('appear', { subject: symbol, destination: { preposition: 'in', term: slot } })),
        check(action('disappear', { subject: outline })));
      break;
    case 'apply_indicated_transformation': {
      const products = facts.recipe?.right_values.length ? quantities(facts.recipe.right_values) : noun('symbol', { modifier: 'predicted', plural: true });
      const loaded = facts.recipe?.left_values.length ? quantities(facts.recipe.left_values) : noun('inputValue', { modifier: 'loaded', plural: true });
      clause = sentences(action('match', { subject: loaded, object: noun('inputValue', { of: recipe,
        ...(facts.recipe?.left_values.length === 1 ? {} : { plural: true }) }) }),
        action('produce', { subject: noun('operation', { location: target }), object: products, tense: 'may' }),
        ...(facts.intermediate ? [action('match', { subject: products, object: noun('request', { modifier: 'open', plural: true }), negative: true })] : []));
      goal = check(action('produce', { subject: recipe, object: products, tense: 'can' }));
      expected = sentences(check(action('clear', { subject: noun('operation', { location: target }), object: noun('slot', {
        of: noun('inputValue', { ...(facts.recipe?.left_values.length === 1 ? {} : { plural: true }) }),
        ...(facts.recipe?.left_values.length === 1 ? {} : { plural: true }) }) })),
        facts.recipe ? check(action('appear', { subject: products, destination: { preposition: 'in', term: noun('stock') } }))
          : action('compare', { object: pair(noun('symbol', { modifier: 'returned', plural: true, location: noun('stock') }), noun('product', { of: recipe, plural: true })) }));
      break;
    }
    case 'deliver_matching_symbol':
      goal = action('fill', { object: request, instrument: selected });
      clause = facts.transferred ? relate('so', action('match', { subject: selected, object: request }),
        action('satisfy', { subject: noun('symbol', { article: 'this' }), object: noun('request'), tense: 'can',
          destination: { preposition: 'without', term: noun('operation', { article: 'a', modifier: 'additional' }) } }))
        : sentences(action('match', { subject: selected, object: request }),
          action('test', { subject: input(6, facts.target), object: noun('delivery', { of: noun('symbol', { article: 'this' }) }) }));
      expected = sentences(check(action('fill', { subject: symbol, object: request })),
        check(action('disappear', { subject: outline })), check(action('advance', { subject: noun('game') })));
      break;
  }
  return choiceRationale(`symbols.${facts.instruction}`, clause, { ...facts }, evidence, { goal, expected });
}
