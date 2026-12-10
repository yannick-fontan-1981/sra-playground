import type { NativeBox, NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { codeProgramRationale, type CodeProgramFacts } from './choice-program-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, such, termList, type Term } from './reasoning-english.ts';

type Context = {
  command: NativeCommand;
  start: { at: NativePoint; scale: number };
  scene: { columns: readonly (readonly NativeBox[])[]; button_box: NativeBox; origin: NativePoint;
    size: number; goal: NativePoint; allowed: readonly NativePoint[]; goalPose?: { hue: number } };
  wait?: { word: string; ref: string };
};
const natural = (x: number) => Number.isSafeInteger(x) && x >= 0;
const point = (p: readonly number[]) => p.length === 2 && p.every(natural);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const clicked = (box: NativeBox, { action_ref, data }: NativeCommand) => action_ref === 'ACTION6'
  && box.every(natural) && box[0] <= box[2] && box[1] <= box[3]
  && data.x === Math.floor((box[0] + box[2]) / 2) && data.y === Math.floor((box[1] + box[3]) / 2);
const piece = noun('piece');

// Change one switch now. The color effect belongs to the later execution.
function colorSetting(f: CodeProgramFacts, evidence: readonly string[], { command, scene }: Context) {
  const { effect, wanted, bit, column, selected, remainingEdits, goalPose } = f;
  if (!wanted || !effect || !goalPose || effect.hue !== goalPose.hue || scene.goalPose?.hue !== goalPose.hue
    || !natural(goalPose.hue) || !same(effect.motion, [0, 0]) || effect.turn || effect.resize || f.hazard || f.waiting
    || !effect.ref || !evidence.includes(effect.ref) || column !== f.columns - 1 || bit === undefined || !natural(bit)
    || !selected || !point(selected) || !f.nextOn || !remainingEdits || f.routeSelection!.edits < remainingEdits
    || f.program.slice(0, column).some((word, i) => word !== wanted[i])) return;
  const settings = scene.columns[column], box = settings?.[bit];
  if (!settings || !box || settings.length < 2 || settings.length > 24 || !clicked(box, command)
    || !same(selected, [command.data.x!, command.data.y!])) return;
  const width = settings.length, word = wanted[column], current = Number(f.program[column]);
  const matches = f.effects?.filter(e => e.word === word);
  if (word !== String(2 ** width - 1) || !natural(current) || current >= 2 ** width
    || matches?.length !== 1 || matches[0]!.ref !== effect.ref || matches[0]!.hue !== effect.hue
    || !same(matches[0]!.motion, effect.motion) || matches[0]!.turn || matches[0]!.resize) return;
  const bits = current.toString(2).padStart(width, '0');
  if (bits.indexOf('0') !== bit || bits.split('0').length - 1 !== remainingEdits) return;
  const control = noun('switch', { modifier: bit === 0 ? 'top' : bit === width - 1 ? 'last' : 'next',
    location: site(selected[0]! + 1, selected[1]! + 1) });
  const pattern = noun('pattern', { modifier: 'measured', with: count('setting', width, width, undefined, 'active') });
  const stage = reference('step', column + 1), target = noun('target', { ink: goalPose.hue });
  const why = remainingEdits === width ? sentences(
    action('change', { subject: pattern, object: noun('color', { of: piece }), tense: 'would',
      purpose: action('match', { object: target }) }),
    action('remain', { subject: count('edit', remainingEdits), destination: { preposition: 'in',
      term: noun('instruction', { location: stage }) } }),
    action('activate', { object: control, state: 'first' })) : sentences(
    action('be', { subject: count('setting', width - remainingEdits, width), state: 'active', location: stage }),
    action('activate', { object: control, purpose: action(remainingEdits === 1 ? 'complete' : 'prepare',
      { object: noun('pattern', { modifier: 'measured' }), destination: { preposition: 'for', term: target } }) }));
  const expected = check(relate('while', action('become', { subject: control, state: 'active' }),
    action('stay', { subject: pair(noun('setting', { modifier: 'other', plural: true }), piece), state: 'unchanged' })), 'that');
  return choiceRationale('code.prepare_measured_route', why, { ...f, settingCount: width, settingBox: box }, evidence, { expected });
}

// Reconstruct the already chosen sequence in instruction order. A missing
// effect does not mean a pause. Only the witnessed wait can supply one.
function timedRun(f: CodeProgramFacts, evidence: readonly string[], { command, scene, start, wait }: Context) {
  const { hazard, effects, target } = f;
  if (!wait?.ref || !evidence.includes(wait.ref) || !hazard?.ref || !evidence.includes(hazard.ref)
    || !hazard.steps.length || !effects || f.goalPose || scene.goalPose || start.scale !== 1
    || !point(start.at) || !target || !point(target) || !same(scene.goal, target) || !point(scene.origin)
    || !natural(scene.size) || !scene.size || !clicked(scene.button_box, command)
    || f.program.some((word, i) => word !== f.wanted![i]) || !f.program.includes(wait.word)
    || effects.some(e => e.word === wait.word) || hazard.steps.some(({ instruction, cells }) =>
      !natural(instruction) || instruction >= f.columns || !cells.length || !cells.every(point))
    || new Set(hazard.steps.map(s => s.instruction)).size !== hazard.steps.length) return;
  // Program timing indexes the first highlighted column at zero.
  const blocked = hazard.steps.map(s => s.instruction).sort((a, b) => a - b);
  if (blocked.length < 2 || blocked.some((s, i) => s !== blocked[0]! + i)) return;
  const steps: Term[] = [], path: NativePoint[] = [], pauses: Term[] = [];
  let [x, y] = start.at;
  for (const [i, word] of f.program.entries()) {
    if (word === wait.word) {
      steps.push(noun('pause', { article: 'a' }));
      pauses.push(noun('pause', { location: reference('step', i + 1) }));
    } else {
      const matches = effects.filter(e => e.word === word), effect = matches[0];
      if (matches.length !== 1 || !effect?.ref || !evidence.includes(effect.ref) || effect.hue !== undefined
        || effect.turn || effect.resize || effect.motion.length !== 2 || !effect.motion.every(Number.isInteger)) return;
      const [dx, dy] = effect.motion as NativePoint;
      if (Math.abs(dx) + Math.abs(dy) !== 1) return;
      steps.push(noun('step', { article: 'a', modifier: dx < 0 ? 'leftward' : dx > 0 ? 'rightward' : dy < 0 ? 'upward' : 'downward' }));
      x += dx; y += dy;
    }
    const at: NativePoint = [x, y];
    if (!scene.allowed.some(cell => same(cell, at)) ||
      hazard.steps.some(s => s.instruction === i && s.cells.some(cell => same(cell, at)))) return;
    path.push(at);
  }
  if (!same([x, y], target) || pauses.length === steps.length) return;
  const center = Math.floor((scene.size - 1) / 2) + 1;
  const destination = noun('target', { location: site(scene.origin[0] + x * scene.size + center, scene.origin[1] + y * scene.size + center) });
  const why = sentences(
    action('match', { subject: noun('setting', { plural: true }), object: noun('route', { with: noun('edit', { modifier: 'fewest', plural: true }) }) }),
    action('bring', { subject: pair(noun('move', { modifier: 'measured', plural: true }), termList(...pauses)), object: piece,
      tense: 'should', destination: { preposition: 'to', term: destination } }),
    action('avoid', { subject: noun('route', { modifier: 'projected' }), object: noun('cell', { modifier: 'blocked', plural: true }),
      origin: reference('step', blocked[0]! + 1), destination: { preposition: 'through', term: reference('step', blocked.at(-1)! + 1) } }));
  const expected = sentences(action('follow', { object: piece, destination: { preposition: 'through', term: termList(...steps) } }),
    check(relate('and', action('reach', { subject: piece, object: destination }),
      action('record', { subject: noun('game'), object: such('level completion') })), 'that'));
  return choiceRationale('code.run_matching_route', why, { ...f, wait, start, path, origin: scene.origin,
    size: scene.size, runControl: scene.button_box }, evidence, { expected });
}

export function codeRouteStepChoice(f: CodeProgramFacts, evidence: readonly string[], context: Context) {
  if (evidence.length && evidence.every(Boolean) && !f.unknown.length && !f.restart && f.routeSelection?.kind === 'fewest_edits'
    && natural(f.routeSelection.edits) && f.wanted?.length === f.columns && f.program.length === f.columns
    && context.scene.columns.length === f.columns) {
    const choice = f.phase === 'edit' ? colorSetting(f, evidence, context) : f.phase === 'run' && timedRun(f, evidence, context);
    if (choice) return choice;
  }
  return codeProgramRationale(f, evidence);
}
