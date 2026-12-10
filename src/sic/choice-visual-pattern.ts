import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { featureValue } from '../logos-engine/v6-visual-sequences.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

export interface VisualPatternLaw {
  model?: string; law?: string; period?: number; quarter_turn_step?: number; support_ranks?: readonly number[];
  start?: number; step?: number; lower?: number; upper?: number;
  width_laws?: VisualPatternLaw[]; height_laws?: VisualPatternLaw[]; count_laws?: VisualPatternLaw[];
  fill_laws?: VisualPatternLaw[]; outer_shape_laws?: VisualPatternLaw[];
}
export interface VisualPatternChoiceFacts {
  options: number; missing: number; relation?: string;
  exclusions?: readonly { rank: number; dimension: 'color' | 'shape'; layer?: number; reference: number }[];
  orbit?: { ink: number; period: number; difference: number };
  laws?: { color_laws?: VisualPatternLaw[]; geometry_laws?: VisualPatternLaw[]; layers?: { palette_value: number; laws: VisualPatternLaw[] }[] };
  optionBoxes?: readonly NativeBox[]; click?: NativePoint;
  cards: readonly NativeBox[]; option: NativeBox; target: NativeBox;
}

const center = ([left, top, right, bottom]: NativeBox): NativePoint => [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
const pixel = (box: NativeBox) => { const [x,y]=center(box); return site(x+1,y+1,'pixel'); };
const validPeriod = (value: number | undefined): value is number => Number.isSafeInteger(value) && value! > 0;

/** The source already checked these numeric laws against the candidate. Use
 * the source evaluator on the retained law; do not fit a new sequence. */
function numericPrediction(law: VisualPatternLaw | undefined, missing: number): number | undefined {
  if (!law || !['arithmetic_value','reflected_bounded_value'].includes(law.law ?? '')
    || !Number.isFinite(law.start) || !Number.isFinite(law.step)) return;
  if (law.law === 'reflected_bounded_value' && (!Number.isFinite(law.lower) || !Number.isFinite(law.upper) || law.upper! < law.lower!)) return;
  const value=featureValue({law_ref:law.law!,start:law.start,step:law.step,lower:law.lower,upper:law.upper},missing);
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

// Rank a card only in a single, left-to-right row observed during this
// decision. The row of options and the row containing the gap are separate.
function ordered(row: readonly NativeBox[]) {
  return row.length >= 2 && row.every((box, i) => box.length === 4
    && box.every(n => Number.isSafeInteger(n) && n >= 0 && n < 64)
    && box[0] < box[2] && box[1] < box[3] && box[1] === row[0]![1] && box[3] === row[0]![3]
    && (i === 0 || row[i-1]![2] <= box[0]));
}
const sameBox = (a: NativeBox, b: NativeBox) => a.every((n, i) => b[i] === n);

function choiceRanks(f: VisualPatternChoiceFacts) {
  const options = f.optionBoxes;
  if (!options || options.length !== f.options || !ordered(options) || !ordered(f.cards)
    || !Number.isSafeInteger(f.missing) || !f.cards[f.missing] || !sameBox(f.cards[f.missing]!, f.target)
    || !f.click || f.click.length !== 2 || !center(f.option).every((n,i) => f.click![i] === n)) return;
  const selected = options.findIndex(box => sameBox(box, f.option));
  if (selected < 0 || options[0]![1] === f.target[1]) return;
  return { selected: selected + 1, gap: f.missing + 1 };
}

function cycleClauses(law: VisualPatternLaw, subject: Term, atCard: (card: Term) => Term,
  facts: VisualPatternChoiceFacts): Clause[] {
  if (!validPeriod(law.period)) return [];
  const clauses=[law.period === 1
    ? action('stay',{subject,state:'unchanged',destination:{preposition:'among',term:noun('card',{modifier:'visible',plural:true})}})
    : action('repeat',{subject,destination:{preposition:'every',term:count('card',law.period)}})];
  const rank=law.support_ranks?.filter(rank => Number.isSafeInteger(rank) && rank>=0 && rank!==facts.missing
    && facts.cards[rank] && (rank-facts.missing) % law.period! === 0)
    .sort((a,b)=>Math.abs(a-facts.missing)-Math.abs(b-facts.missing))[0];
  if (rank !== undefined && law.period > 1 && choiceRanks(facts)) {
    const plural = subject.kind === 'list' && subject.items.length > 1;
    return [relate('so', clauses[0]!, action('match', { object: such(plural ? 'them' : 'it'),
      destination: { preposition: 'to', term: noun('card', { rankFromLeft: rank + 1 }) } }), 'comma')];
  }
  if(rank!==undefined && law.period>1) clauses.push(action('match',{
    subject:atCard(noun('card',{modifier:'missing',location:pixel(facts.target)})),
    object:atCard(noun('card',{modifier:'reference',location:pixel(facts.cards[rank]!)})),tense:'should'}));
  return clauses;
}

function numericClauses(law: VisualPatternLaw | undefined, subject: Term, missingSubject: Term,
  unit: 'pixel'|'piece', missing: number): Clause[] {
  if(!law)return [];
  const clauses: Clause[]=[];
  if(law.law==='arithmetic_value' && Number.isFinite(law.step)) clauses.push(law.step===0
    ? action('stay',{subject,state:'unchanged'})
    : action(law.step! < 0 ? 'reduce' : 'increase',{subject:noun('rule',{modifier:'measured'}),object:subject,
      destination:{preposition:'by',term:count(unit,Math.abs(law.step!))}}));
  if(law.law==='reflected_bounded_value' && Number.isFinite(law.lower) && Number.isFinite(law.upper)) {
    clauses.push(action('stay',{subject,destination:{preposition:'between',term:pair(count(unit,law.lower!),count(unit,law.upper!))}}));
    clauses.push(action('reverse',{subject:noun('change',{of:subject}),destination:{preposition:'at',term:pair(noun('limit',{modifier:'lower'}),noun('limit',{modifier:'upper'}))}}));
  }
  const predicted=numericPrediction(law,missing);
  if(predicted!==undefined)clauses.push(action('be',{subject:missingSubject,object:count(unit,predicted),tense:'should'}));
  return clauses;
}

function geometryClauses(law: VisualPatternLaw | undefined, subject: Term, atCard: (card: Term)=>Term,
  facts: VisualPatternChoiceFacts): Clause[] {
  if(!law)return [];
  if(law.model==='mask_cycle')return cycleClauses(law,subject,atCard,facts);
  if(law.model==='rigid_card_rotation' && Number.isFinite(law.quarter_turn_step)){
    const turn=((law.quarter_turn_step!%4)+4)%4;
    if(!turn)return [action('stay',{subject,state:'unchanged',destination:{preposition:'between',term:noun('card',{modifier:'adjacent',plural:true})}})];
    if (choiceRanks(facts)) return [action('rotate', { subject,
      object: noun('turn', { article: 'a', modifier: turn === 2 ? 'half' : 'quarter' }),
      ...(turn === 2 ? {} : { manner: turn === 1 ? 'clockwise' as const : 'counterclockwise' as const }),
      destination: { preposition: 'between', term: noun('card', { article: undefined, modifier: 'adjacent', plural: true }) } })];
    return [action('rotate',{subject,object:count('turn',1,undefined,turn===2?'half':'quarter'),
      destination:{preposition:'between',term:noun('card',{modifier:'adjacent',plural:true})}}),
      ...(turn===2?[]:[action('have',{subject:noun('rotation',{of:subject}),
        object:noun('direction',{modifier:turn===1?'clockwise':'counterclockwise'})})])];
  }
  if(law.model==='center_preserving_solid_rectangle') {
    const w = law.width_laws?.[0], h = law.height_laws?.[0];
    const width = numericPrediction(w, facts.missing), height = numericPrediction(h, facts.missing);
    if (choiceRanks(facts) && w?.law === 'reflected_bounded_value' && h?.law === w.law
      && w.lower === h.lower && w.upper === h.upper && width !== undefined && width === height) {
      const axes = pair(noun('width'), noun('height'));
      return [action('keep', { subject, object: noun('center', { article: 'its' }) }),
        action('reverse', { subject: noun('change', { plural: true, of: axes }),
          destination: { preposition: 'at', term: pair(count('pixel', w.lower!), count('pixel', w.upper!)) } }),
        action('be', { subject: noun('dimension', { article: 'each' }), object: count('pixel', width), tense: 'should' })];
    }
    const missing=atCard(noun('card',{modifier:'missing',location:pixel(facts.target)}));
    return [action('preserve',{subject,object:noun('center')}),
      ...numericClauses(law.width_laws?.[0],noun('width',{of:subject}),noun('width',{of:missing}),'pixel',facts.missing),
      ...numericClauses(law.height_laws?.[0],noun('height',{of:subject}),noun('height',{of:missing}),'pixel',facts.missing)];
  }
  if(law.model==='identical_unit_count_on_measured_lattice'){
    const lawOfCount = law.count_laws?.[0], total = numericPrediction(lawOfCount, facts.missing);
    if (choiceRanks(facts) && lawOfCount?.law === 'arithmetic_value' && lawOfCount.step
      && total !== undefined && Number.isSafeInteger(total) && total > 0) {
      return [action(lawOfCount.step > 0 ? 'increase' : 'reduce', { subject: noun('step', { article: 'each' }),
        object: noun('count', { of: noun('piece', { article: undefined, plural: true, modifier: 'identical' }) }),
        destination: { preposition: 'by', term: count('piece', Math.abs(lawOfCount.step)) } }),
        action('contain', { subject, object: count('piece', total), tense: 'should',
          destination: { preposition: 'with', term: noun('spacing', { modifier: 'same' }) } })];
    }
    const amount=noun('count',{of:noun('piece',{modifier:'identical',plural:true,of:subject})});
    const missing=atCard(noun('card',{modifier:'missing',location:pixel(facts.target)}));
    const numeric=numericClauses(law.count_laws?.[0],amount,noun('count',{of:noun('piece',{modifier:'identical',plural:true,of:missing})}),'piece',facts.missing);
    return [...(numeric.length?numeric:[action('match',{subject,object:noun('count',{modifier:'measured'})})]),
      action('preserve',{subject,object:noun('spacing',{modifier:'measured'})})];
  }
  if(law.model==='shape_and_enclosed_fill') {
    const outline=(card: Term)=>noun('outline',{of:atCard(card)}), fill=(card: Term)=>noun('fill',{of:atCard(card)});
    const bare = choiceRanks(facts) && subject.kind === 'noun' && subject.ink === undefined;
    return [...geometryClauses(law.outer_shape_laws?.[0],bare ? noun('outline') : noun('outline',{of:subject}),outline,facts),
      ...(law.fill_laws?.[0] ? cycleClauses(law.fill_laws[0],bare ? noun('fill') : noun('fill',{of:subject}),fill,facts) : [])];
  }
  return [];
}

export function visualPatternChoiceRationale(facts: VisualPatternChoiceFacts, evidence: readonly string[]) {
  const clauses: Clause[]=[];
  const ranks = evidence.length ? choiceRanks(facts) : undefined;
  // Only combine layers when the same retained law, including its support
  // ranks, applies to every color. Coincident periods alone are insufficient.
  const groups = new Map<string, { law: VisualPatternLaw; inks: number[] }>();
  for (const layer of facts.laws?.layers ?? []) {
    const law = layer.laws[0];
    if (!law) continue;
    const groupable = ranks && (law.model === 'mask_cycle' || law.model === 'rigid_card_rotation')
      && law.support_ranks?.length && !law.support_ranks.includes(facts.missing);
    const key = groupable ? JSON.stringify(law) : 'layer-' + groups.size;
    const group = groups.get(key) ?? { law, inks: [] as number[] };
    group.inks.push(layer.palette_value);
    groups.set(key, group);
  }
  for (const { law, inks } of groups.values()) {
    const shapes = (card?: Term) => {
      const terms = inks.map(ink => noun('shape', { ink, of: card }));
      return terms.length === 1 ? terms[0]! : termList(...terms);
    };
    clauses.push(...geometryClauses(law, shapes(), shapes, facts));
  }
  const colorLaw=facts.laws?.color_laws?.[0];
  if(colorLaw?.law==='finite_cyclic_value')clauses.push(...cycleClauses(colorLaw,noun('color'),card=>noun('color',{of:card}),facts));
  clauses.push(...geometryClauses(facts.laws?.geometry_laws?.[0],noun('shape'),card=>noun('shape',{of:card}),facts));
  if(facts.orbit)clauses.push(action('move',{subject:noun('mark',{ink:facts.orbit.ink}),destination:{preposition:'around',term:count('position',facts.orbit.period)}}),
    action('increase',{subject:noun('step',{modifier:'clockwise',of:noun('mark',{ink:facts.orbit.ink})}),destination:{preposition:'by',term:count('position',facts.orbit.difference)}}));
  else if (ranks && facts.relation === 'local_component_rotations') clauses.push(
    check(action('rotate', {subject:noun('shape',{article:'each'}),destination:{preposition:'around',term:noun('center',{article:'its'})}})));
  else if (ranks && facts.relation === 'interleaved_patterns') clauses.push(
    action('repeat', {subject:noun('sequence',{of:noun('color',{plural:true,article:undefined})})}),
    action('compare', {object:noun('card',{article:'each'}),
      destination:{preposition:'with',term:noun('card',{article:undefined,modifier:'earlier',plural:true,of:such('the same color')})}}));
  else if(facts.relation==='local_component_rotations')clauses.push(action('rotate',{subject:noun('shape',{modifier:'visible',plural:true}),destination:{preposition:'around',term:noun('center',{modifier:'individual',plural:true})}}));
  else if(facts.relation==='interleaved_patterns')clauses.push(action('compare',{object:noun('card',{modifier:'alternating',plural:true}),destination:{preposition:'with',term:noun('card',{modifier:'earlier',plural:true,of:noun('sequence',{of:noun('color',{modifier:'same'})})})}}));
  const gap=noun('space',{modifier:'missing',location:pixel(facts.target)});
  const option=noun('card',{modifier:'selected',location:pixel(facts.option)});
  if (ranks && clauses.length) {
    const position = noun('position', { rankFromLeft: ranks.gap, location: pixel(facts.target) });
    const selected = noun('option', { rankFromLeft: ranks.selected, location: pixel(facts.option) });
    // Each mismatch refers to the retained law, not to every conceivable
    // pattern. Do not assign a reason to an option with incomplete evidence.
    const conflicts = new Map<string, { dimension: 'color' | 'shape'; layer?: number; reference: number; ranks: number[] }>();
    for (const item of facts.exclusions ?? []) {
      if (!Number.isInteger(item.rank) || item.rank < 1 || item.rank > facts.options || item.rank === ranks.selected
        || !Number.isInteger(item.reference) || item.reference === ranks.gap || !facts.cards[item.reference-1]) continue;
      const key = JSON.stringify([item.dimension, item.layer, item.reference]);
      const group = conflicts.get(key) ?? { ...item, ranks: [] };
      group.ranks.push(item.rank);
      conflicts.set(key, group);
    }
    for (const group of conflicts.values()) {
      const options = group.ranks.map(rank => noun('option', { rankFromLeft: rank }));
      const feature = noun(group.dimension, { ink: group.layer, of: noun('card', { rankFromLeft: group.reference }) });
      clauses.push(action('match', { subject: options.length === 1 ? options[0] : termList(...options),
        object: feature, negative: true }));
    }
    clauses.push(relate('so', action('fit', { subject: count('option', 1, facts.options), object: noun('pattern'),
      destination: { preposition: 'at', term: position } }), action('select', { object: selected }), 'comma'));
  } else clauses.push(action('fit',{subject:count('card',1,facts.options),object:noun('pattern',{modifier:'measured'}),destination:{preposition:'at',term:pixel(facts.target)}}));
  return choiceRationale('patterns.unique_compatible_option',sentences(...clauses),{...facts},evidence,{
    goal:action('select',{object:option,instrument:input(6,center(facts.option))}),
    expected:sentences(check(action('show',{subject:gap,object:option}),'that'),
      check(action('stay',{subject:noun('card',{modifier:'other',plural:true}),state:'unchanged'}),'that'))});
}
