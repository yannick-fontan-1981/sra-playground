import type { NativeBox, NativeCommand, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CodeExample } from './code-demonstration.ts';
import { codeProgramRationale, type CodeProgramFacts } from './choice-program-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, such, termList, type Term } from './reasoning-english.ts';

type Context = {
  command: NativeCommand;
  start?: { at: NativePoint; scale: number };
  scene: { columns: readonly (readonly NativeBox[])[]; button_box: NativeBox; origin: NativePoint;
    size: number; goal: NativePoint; allowed: readonly NativePoint[]; restarts?: readonly NativePoint[]; goalPose?: { hue: number } };
  wait?: { word: string; ref: string };
};
const natural = (x: number) => Number.isSafeInteger(x) && x >= 0;
const point = (p: readonly number[]) => p.length === 2 && p.every(natural);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const clicked = (box: NativeBox, { action_ref, data }: NativeCommand) => action_ref === 'ACTION6'
  && box.every(natural) && box[0] <= box[2] && box[1] <= box[3]
  && data.x === Math.floor((box[0] + box[2]) / 2) && data.y === Math.floor((box[1] + box[3]) / 2);
const piece = noun('piece');
const ordinal = (bit: number, column: number) => action('count', { object: count('setting', bit + 1),
  origin: noun('top'), location: reference('step', column + 1) });
const ordered = (settings: readonly NativeBox[]) => settings.every((box, i) =>
  box.every(natural) && box[1] <= box[3] && (!i || settings[i - 1]![3] < box[1]));

// Every highlighted column tests the same unknown pattern. Staying in place
// is one possible outcome until the run has actually been observed.
function blankMeasurement(f: CodeProgramFacts, evidence: readonly string[], { command, scene }: Context) {
  const box = scene.button_box;
  if (f.columns < 2 || f.program.some(word => word !== '0') || f.unknown.length !== 1 || f.unknown[0] !== '0'
    || !clicked(box, command) || !scene.columns.every(c => c.length && ordered(c)
      && c.every(b => b[3] < box[1] && (b[2] - b[0] + 1) * (b[3] - b[1] + 1) < (box[2] - box[0] + 1) * (box[3] - box[1] + 1)))) return;
  const button = noun('button', { modifier: 'larger', location: site(command.data.x! + 1, command.data.y! + 1) });
  const why = sentences(
    action('repeat', { subject: count('column', f.columns, f.columns), object: noun('pattern', { modifier: 'same',
      with: noun('setting', { article: 'no', modifier: 'active', plural: true }) }) }),
    action('be', { subject: noun('effect', { article: 'its' }), state: 'unknown' }),
    action('use', { object: button, purpose: action('test', { object: noun('sequence'), destination: {
      preposition: 'before', term: noun('edit', { modifier: 'first' }) } }) }));
  const expected = sentences(
    action('compare', { object: pair(noun('position', { of: piece }), noun('shape', { article: 'its' })),
      destination: { preposition: 'after', term: noun('step', { article: 'each', modifier: 'highlighted' }) } }),
    check(action('stay', { subject: piece, manner: 'in place', destination: { preposition: 'through', term: count('step', f.columns, f.columns) } })));
  return choiceRationale('code.unmeasured_sequence', why, { ...f, runControl: box }, evidence, { expected });
}

// Change one switch now. The color effect belongs to the later execution.
function colorSetting(f: CodeProgramFacts, evidence: readonly string[], { command, scene }: Context) {
  const { effect, wanted, bit, column, selected, remainingEdits, goalPose } = f;
  if (!wanted || !effect || !goalPose || effect.hue !== goalPose.hue || scene.goalPose?.hue !== goalPose.hue
    || !natural(goalPose.hue) || !same(effect.motion, [0, 0]) || effect.turn || effect.resize || f.hazard || f.waiting
    || !effect.ref || !evidence.includes(effect.ref) || column !== f.columns - 1 || bit === undefined || !natural(bit)
    || !selected || !point(selected) || !f.nextOn || !remainingEdits || f.routeSelection!.edits < remainingEdits
    || f.program.slice(0, column).some((word, i) => word !== wanted[i])) return;
  const settings = scene.columns[column], box = settings?.[bit];
  if (!settings || !ordered(settings) || !box || settings.length < 2 || settings.length > 24 || !clicked(box, command)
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
  const change = check(relate('while', action('become', { subject: control, state: 'active' }),
    action('stay', { subject: pair(noun('setting', { modifier: 'other', plural: true }), piece), state: 'unchanged' })), 'that');
  const expected = bit > 0 && bit < width - 1 ? sentences(ordinal(bit, column), change) : change;
  return choiceRationale('code.prepare_measured_route', why, { ...f, settingCount: width, settingBox: box }, evidence, { expected });
}

// A single edit can be verified independently of a later launch. Decode
// each column top-down and ensure this click is the first outstanding bit.
function selectedEdit(f: CodeProgramFacts, scene: Context['scene'], command: NativeCommand) {
  const { column, bit, selected, remainingEdits, nextOn, wanted, routeSelection: route } = f;
  if (!wanted || !route || f.phase !== 'edit') return;
  if (column === undefined || bit === undefined || !natural(column) || !natural(bit) || !selected
    || !same(selected, [command.data.x!, command.data.y!]) || typeof nextOn !== 'boolean'
    || !remainingEdits || remainingEdits > route.edits) return;
  const settings = scene.columns[column], box = settings?.[bit];
  if (!box || !settings || !clicked(box, command)) return;
  let differences = 0;
  for (const [i, group] of scene.columns.entries()) {
    const width = group.length, from = Number(f.program[i]), to = Number(wanted[i]);
    if (!width || width > 24 || !ordered(group) || String(from) !== f.program[i] || String(to) !== wanted[i]
      || ![from, to].every(value => natural(value) && value < 2 ** width)) return;
    for (const j of group.keys()) {
      const mask = 2 ** (width - 1 - j);
      if ((from ^ to) & mask) {
        if (!differences && (column !== i || bit !== j || nextOn !== !!(to & mask))) return;
        differences++;
      }
    }
  }
  if (differences !== remainingEdits) return;
  const control = noun('switch', { location: site(selected[0]! + 1, selected[1]! + 1) });
  const change = nextOn ? action('become', { subject: control, state: 'active' })
    : action('become', { subject: control, state: 'inactive' });
  const expected = sentences(ordinal(bit, column), check(relate('while', change,
    action('stay', { subject: pair(noun('setting', { modifier: 'other', plural: true }), piece), state: 'unchanged' })), 'that'));
  return { column, bit, nextOn, settings, box, control, expected };
}

// These measurements can include rotation, motion or a change of scale.
// Only the switch is tested here. No effect on the piece is predicted.
function editOnly(f: CodeProgramFacts, evidence: readonly string[], { command, scene }: Context) {
  const { effect, wanted, column } = f;
  if (f.phase !== 'edit' || !wanted || column === undefined || !effect || f.hazard || f.waiting
    || effect.hue !== undefined || !effect.ref || !evidence.includes(effect.ref)) return;
  const matches = f.effects?.filter(e => e.word === wanted[column]), known = matches?.[0];
  if (!known || matches?.length !== 1 || known.ref !== effect.ref || !same(known.motion, effect.motion)
    || known.turn !== effect.turn || known.resize !== effect.resize || known.hue !== effect.hue) return;
  const edit = selectedEdit(f, scene, command);
  if (!edit) return;
  const base = codeProgramRationale(f, evidence);
  return choiceRationale(base.criterion, base.clause, { ...f, settingCount: edit.settings.length, settingBox: edit.box },
    evidence, { expected: edit.expected });
}

type Demonstration = { command: NativeCommand; rows: NativeRows;
  start: { at: NativePoint; scale: number; hue?: number; rotation?: number };
  scene: { origin: NativePoint; size: number; mask: readonly NativePoint[]; hue: number;
    examples?: readonly CodeExample[]; button_box: NativeBox } };

// Use a visible pixel of the real piece to identify the subject that must
// remain fixed. Never infer the example's effect from the return.
export function codeDemonstrationChoice(f: CodeProgramFacts, evidence: readonly string[], { command, scene, start, rows }: Demonstration) {
  const base = codeProgramRationale(f, evidence), index = f.exampleIndex;
  if (f.phase !== 'demonstrator' || index === undefined || !natural(index) || f.untriedExamples?.[0] !== index
    || !evidence.length || !evidence.every(Boolean) || !f.program.length || !point(start.at) || !point(scene.origin)
    || !natural(start.scale) || !start.scale || !natural(scene.size) || !scene.size || start.rotation) return base;
  const example = scene.examples?.[index];
  if (!example || !clicked(example.box, command) || !clicked(example.box, example.command) || clicked(scene.button_box, command)
    || !f.columns || f.columns !== example.columns.length || !example.columns.every(c => c.length && ordered(c))) return base;
  const [l, t, r, b] = example.stage, ink = start.hue ?? scene.hue;
  const x = scene.origin[0] + start.at[0] * scene.size, y = scene.origin[1] + start.at[1] * scene.size;
  const side = scene.size * start.scale;
  if (!example.stage.every(natural) || l > r || t > b || !natural(ink) || !scene.mask.length
    || !(r < x || b < y || x + side <= l || y + side <= t)) return base;
  const offset = scene.mask.find(p => point(p) && p.every(n => n < scene.size)
    && rows[y + p[1] * start.scale]?.[x + p[0] * start.scale] === ink);
  if (!offset) return base;
  const at: NativePoint = [x + offset[0] * start.scale, y + offset[1] * start.scale];
  const expected = sentences(
    action('record', { before: noun('instruction', { article: 'each', modifier: 'highlighted' }),
      object: pair(noun('position'), noun('appearance', { of: piece })),
      destination: { preposition: 'in', term: noun('example', { modifier: 'selected' }) } }),
    action('compare', { object: noun('observation', { article: 'these', plural: true }),
      destination: { preposition: 'with', term: noun('result', { of: noun('instruction') }) } }),
    check(action('stay', { subject: pair(noun('piece', { ink, location: site(at[0] + 1, at[1] + 1) }),
      noun('setting', { plural: true, article: 'its' })), state: 'unchanged' })));
  return choiceRationale(base.criterion, base.clause, { ...f, exampleButton: example.box, exampleStage: example.stage,
    mainPiece: { at, ink, box: [x, y, x + side - 1, y + side - 1] } }, evidence, { expected });
}

// Rebuild the leg chosen by programPaths from its measured effects. The
// destination can be a relay, not necessarily the final target of the level.
function routeStep(f: CodeProgramFacts, evidence: readonly string[], { command, scene, start, wait }: Context) {
  const { hazard, effects, target, restart, routeSelection: route, wanted } = f;
  if (!route || !wanted || !effects || f.goalPose || scene.goalPose || !start || start.scale !== 1
    || !point(start.at) || !target || !point(target) || !same(scene.goal, target) || !point(scene.origin)
    || !natural(scene.size) || !scene.size || !scene.allowed.some(cell => same(cell, start.at))) return;
  const runs = route.remainingRuns;
  if (restart ? !point(restart) || same(restart, target) || same(restart, start.at)
    || !scene.restarts?.some(at => same(at, restart)) || !hazard || route.kind !== 'fewest_runs_then_edits'
    || !runs || !natural(runs) || runs < 2 : route.kind !== 'fewest_edits') return;
  const pauses = wait && wanted.includes(wait.word) ? wait : undefined;
  if (!pauses && !restart && !(hazard && f.phase === 'edit')) return;
  if (pauses && (!pauses.ref || !evidence.includes(pauses.ref) || effects.some(e => e.word === pauses.word))) return;
  // Timing labels start at one, while the solver indexes columns from zero.
  const blocked = hazard?.steps.map(s => s.instruction).sort((a, b) => a - b) ?? [];
  if (hazard && (!hazard.ref || !evidence.includes(hazard.ref) || blocked.length < 2
    || blocked.some((s, i) => !natural(s) || s >= f.columns || s !== blocked[0]! + i)
    || hazard.steps.some(s => !s.cells.length || !s.cells.every(point)))) return;
  const steps: Term[] = [], path: NativePoint[] = [], holds: Term[] = [];
  let [x, y] = start.at;
  for (const [i, word] of wanted.entries()) {
    if (word === pauses?.word) {
      steps.push(noun('pause', { article: 'a' }));
      holds.push(noun('pause', { location: reference('step', i + 1) }));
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
      hazard?.steps.some(s => s.instruction === i && s.cells.some(cell => same(cell, at)))) return;
    path.push(at);
  }
  if (!same([x, y], restart ?? target) || holds.length === steps.length) return;
  const center = Math.floor((scene.size - 1) / 2) + 1;
  const at = (p: readonly number[]) => site(scene.origin[0] + p[0]! * scene.size + center, scene.origin[1] + p[1]! * scene.size + center);
  const destination = restart ? noun('tile', { modifier: 'marked', location: at(restart) }) : noun('target', { location: at(target) });
  const measured = noun('move', { modifier: 'measured', plural: true });
  const timing = blocked.length ? [action('avoid', { subject: noun('route', { modifier: 'projected' }),
    object: noun('cell', { modifier: 'blocked', plural: true }), origin: reference('step', blocked[0]! + 1),
    destination: { preposition: 'through', term: reference('step', blocked.at(-1)! + 1) } })] : [];
  const facts = { ...f, ...(pauses ? { wait: pauses } : {}), start, path, origin: scene.origin, size: scene.size };
  if (f.phase === 'edit') {
    const edit = selectedEdit(f, scene, command);
    if (!edit || (wanted[edit.column] === pauses?.word) !== !!f.waiting) return;
    const { column, bit, nextOn, settings, box, control, expected } = edit;
    const stage = reference('step', column + 1);
    const why = [];
    if (!f.projected) {
      if (scene.restarts?.some(tile => same(tile, start.at))) why.push(
        action('begin', { subject: noun('run', { modifier: 'next' }), location: noun('tile', { modifier: 'retained', location: at(start.at) }) }));
      if (hazard) {
        const cells = hazard.steps[0]!.cells;
        if (cells.length > 1 && hazard.steps.every(s => s.cells.length === cells.length
          && cells.every(p => s.cells.filter(q => same(p, q)).length === 1))) {
          why.push(action('cover', { subject: noun('band'), object: count('cell', cells.length), tense: 'past',
            origin: reference('step', blocked[0]! + 1), destination: { preposition: 'through', term: reference('step', blocked.at(-1)! + 1) } }));
          const cross = path.findIndex(p => cells.some(q => same(p, q)));
          why.push(cross < 0 ? action('avoid', { subject: noun('route', { modifier: 'new' }), object: noun('band') })
            : action('cross', { subject: piece, tense: 'should', object: at(path[cross]!), location: reference('step', cross + 1) }));
        } else why.push(...timing);
      }
      if (restart) why.push(action('require', { subject: noun('plan'), object: count('run', runs!),
        purpose: action('reach', { object: noun('target', { location: at(target) }) }) }));
    }
    const movement = steps[column]!;
    why.push(action('require', { subject: stage, object: movement.kind === 'noun' && movement.head === 'step'
      ? noun('move', { article: 'a', modifier: movement.modifier }) : movement,
      purpose: action('reach', { object: destination }) }));
    // The first edit alone cannot explain a multi-switch instruction.
    // Reuse the validated order and the same most-significant-bit convention.
    const required = settings.flatMap((_, j) => Number(wanted[column]) & 2 ** (settings.length - 1 - j)
      ? [reference('switch', j + 1)] : []);
    why.push(action('be', { subject: required.length ? termList(...required) : noun('switch', { plural: true, modifier: 'all' }),
      tense: 'must', state: required.length ? 'active' : 'inactive', location: stage }),
      action(nextOn ? 'activate' : 'deactivate', { object: control,
        purpose: action('prepare', { object: noun('instruction', { article: 'this' }) }) }));
    return choiceRationale('code.prepare_measured_route', sentences(...why), { ...facts, settingBox: box }, evidence, { expected });
  }
  if (f.phase !== 'run' || !clicked(scene.button_box, command) || f.program.some((word, i) => word !== wanted[i])) return;
  const why = sentences(restart
    ? action('match', { subject: noun('setting', { plural: true }), object: noun('leg', { modifier: 'first', of: noun('route', { with: count('run', runs!) }) }) })
    : action('match', { subject: noun('setting', { plural: true }), object: noun('route', { with: noun('edit', { modifier: 'fewest', plural: true }) }) }),
    action('bring', { subject: holds.length ? termList(measured, ...holds) : measured, object: piece,
      tense: 'should', destination: { preposition: 'to', term: destination } }),
    ...timing, ...(restart ? [action('serve', { subject: destination, object: noun('origin', { of: noun('run', { modifier: 'next' }) }), tense: 'can' })] : []));
  // Combine consecutive equal moves only after validating every landing.
  const groups: Term[] = [];
  for (let i = 0; i < steps.length;) {
    const step = steps[i]!;
    let end = i + 1;
    while (end < steps.length && wanted[end] === wanted[i]) end++;
    groups.push(end > i + 1 && step.kind === 'noun' ? count(step.head, end - i, undefined, step.modifier) : step);
    i = end;
  }
  const expected = sentences(action('follow', { object: piece, destination: { preposition: 'through', term: termList(...groups) } }),
    restart ? check(relate('and', action('stay', { subject: piece, destination: { preposition: 'on', term: destination } }),
      action('stay', { subject: noun('program'), state: 'unchanged' })))
    : check(relate('and', action('reach', { subject: piece, object: destination }),
      action('record', { subject: noun('game'), object: such('level completion') })), 'that'));
  return choiceRationale('code.run_matching_route', why, { ...facts, runControl: scene.button_box }, evidence, { expected });
}

export function codeRouteStepChoice(f: CodeProgramFacts, evidence: readonly string[], context: Context) {
  if (evidence.length && evidence.every(Boolean) && f.program.length === f.columns && context.scene.columns.length === f.columns) {
    if (f.phase === 'measure') return blankMeasurement(f, evidence, context) ?? codeProgramRationale(f, evidence);
    if (!f.unknown.length && f.routeSelection && natural(f.routeSelection.edits) && f.wanted?.length === f.columns) {
      const color = f.phase === 'edit' && !f.restart && f.routeSelection.kind === 'fewest_edits' && colorSetting(f, evidence, context);
      if (color) return color;
      const choice = routeStep(f, evidence, context) ?? editOnly(f, evidence, context);
      if (choice) return choice;
    }
  }
  return codeProgramRationale(f, evidence);
}
