import { travelQuestion } from './travel-reading.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { BoundWalkingStep } from './verified-walking-series.ts';
import type { ObservedTravel } from './observed-travel-frontier.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, noun, relate, sentences, site, such } from './reasoning-english.ts';

// Bind each command to the already selected walking prefix. A change away
// from both squares interrupts the prefix even when the piece arrived.
export function markApproach(choice: ChoiceRationale | undefined, grid: ObservedTravel['grid'], step: BoundWalkingStep,
  target: NativePoint | undefined, index: number) {
  if (!choice || choice.criterion !== 'travel.reach_mark_before_contact' || !target
    || !grid.pitch || choice.facts.target !== target.join(',')) return;
  const { pitch, phase } = grid;
  const cell = ([x, y]: readonly number[]) => site((x! - phase[0]) / pitch + 1, (y! - phase[1]) / pitch + 1);
  const command = commandTerm(step.command.action_ref);
  const from = cell(step.from), to = cell(step.to), goal = cell(target);
  if (!command || ![from, to, goal].every(c => c.kind === 'site' && Number.isSafeInteger(c.row)
    && Number.isSafeInteger(c.column) && c.row > 0 && c.column > 0)) return;
  const last = step.to[0] === target[0] && step.to[1] === target[1];
  const actor = noun('piece', { modifier: 'controlled' });
  const mark = noun('mark', { modifier: 'visible', location: goal });
  const test = action('reach', { subject: actor, object: last ? mark : to });
  const advance = relate('or', action('change', { subject: noun('contact'), object: noun('access') }),
    action('advance', { subject: noun('level') }));
  const why = last
    ? action('use', { object: command, purpose: action('test', { object: noun('contact'), destination: { preposition: 'with', term: mark } }) })
    : action('move', { subject: command, object: actor, tense: 'can', destination: { preposition: 'to', term: to },
      purpose: action('approach', { object: mark }) });
  const first = action('test', { subject: such('SIC'), object: noun('mark', { modifier: 'reachable' }),
    destination: { preposition: 'before', term: noun('landing', { article: 'a', modifier: 'unconfirmed' }) } });
  const expected = last ? sentences(check(test), check(advance))
    : check(relate('while', test, action('stay', { subject: noun('rest', { of: noun('board') }), state: 'unchanged' })));
  return choiceRationale(choice.criterion, index ? why : sentences(first, why), {
    ...choice.facts, travelGrid:grid, walk: { from: step.from, to: step.to, command: step.command.action_ref, index, pitch, phase }
  }, choice.evidence, { goal: action('reach', { object: mark }), expected });
}

// The first use of a changed tile has no known landing. A later use can
// cite the observed landing but must still check the transfer itself.
export function travelTrial(choice: ChoiceRationale | undefined, grid: ObservedTravel['grid'], moves?: ObservedTravel['moves']) {
  const question=choice && travelQuestion(choice,grid,moves);
  if (question) return question;
  if (!choice || !grid.pitch || !['travel.switch_on_changed_surface','travel.reuse_switch',
    'travel.reach_mark_before_contact'].includes(choice.criterion)) return choice;
  const { actor, target, command, reuse } = choice.facts;
  if (typeof actor !== 'string' || typeof target !== 'string' || typeof command !== 'string') return choice;
  const { pitch, phase } = grid, op = commandTerm(command);
  const cell = (key: string) => {
    const [x,y]=key.split(',').map(Number);
    return site((x! - phase[0]) / pitch + 1, (y! - phase[1]) / pitch + 1);
  };
  const from = cell(actor), to = cell(target), landing = typeof reuse === 'string' ? cell(reuse) : undefined;
  if (!op || ![from,to,...(landing ? [landing] : [])].every(c => c.kind === 'site' && Number.isSafeInteger(c.column)
    && Number.isSafeInteger(c.row) && c.column > 0 && c.row > 0)) return choice;
  const piece = noun('piece',{ modifier:'controlled' });
  const facts = { ...choice.facts, pitch, phase, travelGrid:grid };
  if (choice.criterion === 'travel.switch_on_changed_surface' && actor === target)
    return choiceRationale(choice.criterion,sentences(
      action('change',{ subject:noun('surface',{ location:from }), tense:'past' }),
      action('use',{ object:op, purpose:action('test',{ object:noun('transfer',{ article:'a',modifier:'possible' }),origin:from }) })),
      facts, choice.evidence, { goal:choice.goal, expected:check(relate('or',
        action('leave',{subject:piece,object:from}),action('change',{subject:noun('surface',{location:from})}))) });
  if (choice.criterion === 'travel.reuse_switch' && landing)
    return choiceRationale(choice.criterion,sentences(
      action('move',{subject:op,object:piece,origin:from,destination:{preposition:'to',term:landing},tense:'past'}),
      action('lead',{subject:noun('route',{modifier:'planned'}),origin:landing,destination:{preposition:'toward',term:to}})),
      facts, choice.evidence,{goal:choice.goal,expected:check(action('move',{subject:op,object:piece,origin:from,destination:{preposition:'to',term:landing}}))});
  if (choice.criterion === 'travel.reach_mark_before_contact') {
    const mark = noun('mark',{modifier:'visible',location:to});
    return choiceRationale(choice.criterion,sentences(
      action('lead',{subject:noun('route',{modifier:'planned'}),origin:from,destination:{preposition:'to',term:mark}}),
      action('use',{object:op,purpose:action('approach',{object:noun('mark',{article:'this'})}),
        destination:{preposition:'before',term:noun('test',{of:noun('landing',{article:'a',modifier:'unconfirmed'})})}})),
      facts, choice.evidence,{goal:choice.goal,expected:sentences(check(action('leave',{subject:piece,object:from})),check(action('change',{subject:noun('access',{location:to})})))});
  }
  return choice;
}
