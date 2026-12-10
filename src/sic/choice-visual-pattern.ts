import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { featureValue } from '../logos-engine/v6-visual-sequences.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export interface VisualPatternLaw {
  model?: string; law?: string; period?: number; quarter_turn_step?: number; support_ranks?: readonly number[];
  start?: number; step?: number; lower?: number; upper?: number;
  width_laws?: VisualPatternLaw[]; height_laws?: VisualPatternLaw[]; count_laws?: VisualPatternLaw[];
  fill_laws?: VisualPatternLaw[]; outer_shape_laws?: VisualPatternLaw[];
}
export interface VisualPatternChoiceFacts {
  options: number; missing: number; relation?: string;
  orbit?: { ink: number; period: number; difference: number };
  laws?: { color_laws?: VisualPatternLaw[]; geometry_laws?: VisualPatternLaw[]; layers?: { palette_value: number; laws: VisualPatternLaw[] }[] };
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

function cycleClauses(law: VisualPatternLaw, subject: Term, atCard: (card: Term) => Term,
  facts: VisualPatternChoiceFacts): Clause[] {
  if (!validPeriod(law.period)) return [];
  const clauses=[law.period === 1
    ? action('stay',{subject,state:'unchanged',destination:{preposition:'among',term:noun('card',{modifier:'visible',plural:true})}})
    : action('repeat',{subject,destination:{preposition:'every',term:count('card',law.period)}})];
  const rank=law.support_ranks?.filter(rank => Number.isSafeInteger(rank) && rank>=0 && rank!==facts.missing
    && facts.cards[rank] && (rank-facts.missing) % law.period! === 0)
    .sort((a,b)=>Math.abs(a-facts.missing)-Math.abs(b-facts.missing))[0];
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
    return [action('rotate',{subject,object:count('turn',1,undefined,turn===2?'half':'quarter'),
      destination:{preposition:'between',term:noun('card',{modifier:'adjacent',plural:true})}}),
      ...(turn===2?[]:[action('have',{subject:noun('rotation',{of:subject}),
        object:noun('direction',{modifier:turn===1?'clockwise':'counterclockwise'})})])];
  }
  if(law.model==='center_preserving_solid_rectangle') {
    const missing=atCard(noun('card',{modifier:'missing',location:pixel(facts.target)}));
    return [action('preserve',{subject,object:noun('center')}),
      ...numericClauses(law.width_laws?.[0],noun('width',{of:subject}),noun('width',{of:missing}),'pixel',facts.missing),
      ...numericClauses(law.height_laws?.[0],noun('height',{of:subject}),noun('height',{of:missing}),'pixel',facts.missing)];
  }
  if(law.model==='identical_unit_count_on_measured_lattice'){
    const amount=noun('count',{of:noun('piece',{modifier:'identical',plural:true,of:subject})});
    const missing=atCard(noun('card',{modifier:'missing',location:pixel(facts.target)}));
    const numeric=numericClauses(law.count_laws?.[0],amount,noun('count',{of:noun('piece',{modifier:'identical',plural:true,of:missing})}),'piece',facts.missing);
    return [...(numeric.length?numeric:[action('match',{subject,object:noun('count',{modifier:'measured'})})]),
      action('preserve',{subject,object:noun('spacing',{modifier:'measured'})})];
  }
  if(law.model==='shape_and_enclosed_fill') {
    const outline=(card: Term)=>noun('outline',{of:atCard(card)}), fill=(card: Term)=>noun('fill',{of:atCard(card)});
    return [...geometryClauses(law.outer_shape_laws?.[0],noun('outline',{of:subject}),outline,facts),
      ...(law.fill_laws?.[0] ? cycleClauses(law.fill_laws[0],noun('fill',{of:subject}),fill,facts) : [])];
  }
  return [];
}

export function visualPatternChoiceRationale(facts: VisualPatternChoiceFacts, evidence: readonly string[]) {
  const clauses: Clause[]=[];
  for(const layer of facts.laws?.layers??[]){
    const of=(card: Term)=>noun('shape',{ink:layer.palette_value,of:card});
    clauses.push(...geometryClauses(layer.laws[0],noun('shape',{ink:layer.palette_value}),of,facts));
  }
  const colorLaw=facts.laws?.color_laws?.[0];
  if(colorLaw?.law==='finite_cyclic_value')clauses.push(...cycleClauses(colorLaw,noun('color'),card=>noun('color',{of:card}),facts));
  clauses.push(...geometryClauses(facts.laws?.geometry_laws?.[0],noun('shape'),card=>noun('shape',{of:card}),facts));
  if(facts.orbit)clauses.push(action('move',{subject:noun('mark',{ink:facts.orbit.ink}),destination:{preposition:'around',term:count('position',facts.orbit.period)}}),
    action('increase',{subject:noun('step',{modifier:'clockwise',of:noun('mark',{ink:facts.orbit.ink})}),destination:{preposition:'by',term:count('position',facts.orbit.difference)}}));
  else if(facts.relation==='local_component_rotations')clauses.push(action('rotate',{subject:noun('shape',{modifier:'visible',plural:true}),destination:{preposition:'around',term:noun('center',{modifier:'individual',plural:true})}}));
  else if(facts.relation==='interleaved_patterns')clauses.push(action('compare',{object:noun('card',{modifier:'alternating',plural:true}),destination:{preposition:'with',term:noun('card',{modifier:'earlier',plural:true,of:noun('sequence',{of:noun('color',{modifier:'same'})})})}}));
  const gap=noun('space',{modifier:'missing',location:pixel(facts.target)});
  const option=noun('card',{modifier:'selected',location:pixel(facts.option)});
  clauses.push(action('fit',{subject:count('card',1,facts.options),object:noun('pattern',{modifier:'measured'}),destination:{preposition:'at',term:pixel(facts.target)}}));
  return choiceRationale('patterns.unique_compatible_option',sentences(...clauses),{...facts},evidence,{
    goal:action('select',{object:option,instrument:input(6,center(facts.option))}),
    expected:sentences(check(action('show',{subject:gap,object:option}),'that'),
      check(action('stay',{subject:noun('card',{modifier:'other',plural:true}),state:'unchanged'}),'that'))});
}
