import { FrameGrid, measureConcentricFrames } from '../logos-engine/v5-concentric-frames.ts';
import { measureDiagramRows, measureEqualRowPairs, type DiagramRow } from '../logos-engine/v5-symbolic-diagrams.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { SymbolConsumer, SymbolStep, SymbolTransaction } from './observed-symbol-transactions.ts';
import type { VisibleInstruction } from './visible-instruction-card.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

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
  guidedRecipeRef?: string;
  consumer?: SymbolConsumer;
  outputRequest?: SymbolStep['outputRequest'];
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
  // Retain the same measured operand pair used by the guided instruction.
  // A button color alone does not identify a recipe or any of its products.
  const matching: DiagramRow[] = [];
  if (instruction === 'apply_indicated_transformation' && measuredDiagram.diagram_point_branch_value_square_count === 1
    && measuredDiagram.diagram_equal_pair_matches_left_group_count === 1) {
    const rows = measureDiagramRows(frame);
    for (const pair of measureEqualRowPairs(frame)) {
      const values = pair.map(entry => frame.rows[entry.center[0]]?.[entry.center[1]]);
      for (const row of rows) if (row.branch_value === clickedValue && row.left_values.length === values.length
        && row.left_values.every((ink, i) => ink === values[i])) matching.push(row);
    }
  }
  return { instruction, transferred: false, target, clickedValue, measuredDiagram, ...(selected ? { selected } : {}),
    ...(matching.length === 1 ? { recipe: matching[0], guidedRecipeRef: observationRef } : {}),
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
    ...(step.outputRequest ? { outputRequest: step.outputRequest } : {}),
    ...('recipe' in step.job && step.job.consumer ? { consumer: step.job.consumer } : {}),
    recipeInput: !!recipe, intermediate: step.intermediate, ...(recipe ? { recipe } : {}), ...(demand ? { demand } : {}) };
}

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
export const quantities = (values: readonly number[]): Term => {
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
  const row = facts.transferred || facts.guidedRecipeRef && evidence.includes(facts.guidedRecipeRef) ? facts.recipe : undefined;
  const consumer = facts.consumer;
  const later: Clause[] = [];
  const out = facts.outputRequest;
  if (facts.transferred && row && out && evidence.includes(out.observationRef) && row.right_values.includes(out.value)) {
    const box = out.box;
    later.push(action('need', { subject: noun('request', { modifier: 'open',
      location: pixel([(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]) }),
      object: noun('symbol', { article: 'a', ink: out.value }) }));
  }
  if (facts.transferred && row && consumer && evidence.includes(consumer.observationRef)
    && Number.isSafeInteger(consumer.alternativeCopies) && consumer.alternativeCopies >= 0
    && consumer.required === consumer.recipe.left_values.filter(ink => ink === consumer.value).length
    && consumer.required > consumer.alternativeCopies
    && consumer.required - consumer.alternativeCopies <= row.right_values.filter(ink => ink === consumer.value).length
    && consumer.recipe.right_values.length) {
    // The direct request and the downstream ingredient cannot consume
    // the same copy. State feasibility only for two independently cited
    // demands with enough output, without pre-assigning stock locations.
    if (out && out.value===consumer.value && evidence.includes(out.observationRef) &&
        row.right_values.filter(ink=>ink===out.value).length >= 1+consumer.required-consumer.alternativeCopies) {
      const applying = facts.instruction === 'apply_indicated_transformation';
      const productCount = row.right_values.filter(ink => ink === out.value).length;
      later.push(action('supply',{subject:applying ? quantities(Array(productCount).fill(out.value)) : noun('recipe',{modifier:'visible'}),tense:'can',
        object:pair(noun('request',{modifier:'open'}),noun('recipe',{article:'a',modifier:'later'}))}));
    }
    if (facts.instruction !== 'apply_indicated_transformation' || later.length < 2) later.push(action('need', { subject: noun('recipe', { article: 'a', modifier: 'later' }),
      object: quantities(consumer.recipe.left_values), purpose: action('produce', { object: quantities(consumer.recipe.right_values) }) }));
  }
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
      // Put the consuming recipe before the stock location when the selected
      // symbol is a measured operand. Keep the later demands in plan order.
      const inStock = action('be', { subject: noun('symbol', { ...(value === undefined ? {} : { ink: value }), location: target }),
        destination: { preposition: 'in', term: noun('stock') } });
      clause = facts.transferred ? facts.recipeInput && row?.left_values.length && row.right_values.length && value !== undefined && row.left_values.includes(value)
        ? sentences(action('need', { subject: recipe, object: quantities(row.left_values), purpose: action('produce', { object: quantities(row.right_values) }) }),
          action('select', { object: noun('symbol', { ink:value, location:target }), origin: noun('stock'),
            purpose: action('supply', { object: noun('inputValue', { article:'a', modifier:'required' }) }) }), ...later)
        : sentences(inStock, action('need', { subject: facts.recipeInput ? recipe : noun('request', { modifier: 'open', ...(facts.demand ? {
          location: pixel([(facts.demand.box[0]+facts.demand.box[2])/2,(facts.demand.box[1]+facts.demand.box[3])/2]) } : {}) }),
          object: noun('symbol', { article: 'this' }) }))
        : sentences(action('mark', { subject: noun('guide'), object: symbol, location: target }),
          action('select', { subject: such('SIC'), object: noun('symbol', { article: 'this' }), tense: 'must',
            purpose: action('use', { object: such('it') }) }));
      expected = check(action('appear', { subject: noun('outline', { modifier: 'selection', of: symbol }), location: target }));
      break;
    case 'load_indicated_operand':
      goal = action('fill', { object: slot, instrument: selected });
      clause = facts.transferred
        ? sentences(action('match', { subject: selected, object: noun('inputValue', { modifier: 'next', of: recipe }) }),
          action('be', { subject: slot, state: 'empty' }))
        : sentences(action('need', { subject: noun('operation', { modifier: 'indicated' }), object: noun('inputValue', { article: 'a' }) }),
          action('fill', { subject: selected, object: slot, tense: 'may' }));
      expected = sentences(check(action('appear', { subject: symbol, destination: { preposition: 'in', term: slot } })),
        check(action('disappear', { subject: outline })));
      break;
    case 'apply_indicated_transformation': {
      const products = row?.right_values.length ? quantities(row.right_values) : noun('symbol', { modifier: 'predicted', plural: true });
      const loaded = row?.left_values.length ? quantities(row.left_values) : noun('inputValue', { modifier: 'loaded', plural: true });
      clause = sentences(action('match', { subject: loaded, object: noun('inputValue', { of: recipe,
        ...(row?.left_values.length === 1 ? {} : { plural: true }) }) }),
        action('produce', { subject: noun('operation', { location: target }), object: products, tense: 'may' }),
        ...(later.length ? later : facts.intermediate ? [action('match', { subject: products, object: noun('request', { modifier: 'open', plural: true }), negative: true })] : []));
      goal = check(action('produce', { subject: recipe, object: products, tense: 'can' }));
      expected = sentences(check(action('clear', { subject: noun('operation', { location: target }), object: noun('slot', {
        of: noun('inputValue', { ...(row?.left_values.length === 1 ? {} : { plural: true }) }),
        ...(row?.left_values.length === 1 ? {} : { plural: true }) }) })),
        row ? check(action('appear', { subject: products, destination: { preposition: 'in', term: noun('stock') } }))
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
      expected = sentences(check(relate('and', action('fill', { subject: symbol, object: request }),
        action('disappear', { subject: outline }))), check(action('advance', { subject: noun('game') })));
      break;
  }
  return choiceRationale(`symbols.${facts.instruction}`, clause, { ...facts }, evidence, { goal, expected });
}
