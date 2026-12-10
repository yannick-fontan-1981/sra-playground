import { crossingChoiceRationale, type CrossingChoiceFacts as Facts } from './choice-delivery-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Point = Facts['cell'];
export type CrossingScene = {
  side: -1 | 1;
  point: Point;
  ink: number | null;
  peerColor: number;
  reference: readonly (readonly number[])[];
  pending?: { proof: string; state: string; completed: number; centers: readonly (readonly (number | null)[])[] };
  // Only measured before a single stroke at the end of a line.
  otherMatches?: number;
};
const cell = ([x, y]: Point) => site(x + 1, y + 1);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const valid = (p: Point) => p.length === 2 && p.every(natural);
const command = (name: string) => input(Number(name.slice(6)));
const directional = (name: string) => /^ACTION[1-5]$/.test(name);

function crossingStep(f: Facts, evidence: readonly string[], scene: CrossingScene) {
  const { axis, lane, progress, length, experiment, interaction, swatch } = f;
  const { point, side, reference, peerColor } = scene;
  const [x, y] = f.cell, height = reference.length, width = reference[0]?.length ?? 0;
  const inGrid = (p: Point) => valid(p) && p[0] < width && p[1] < height;
  const onLine = (p: Point) => inGrid(p) && p[axis === 0 ? 1 : 0] === lane;
  if (!evidence.length || !evidence.every(Boolean) || !valid(point) || !onLine(f.cell)
    || !natural(progress) || progress >= length || length !== (axis === 0 ? width : height)
    || (side !== -1 && side !== 1) || f.cell[axis] !== (side < 0 ? progress : length - 1 - progress)
    || !reference.every(row => row.length === width && row.every(natural)) || reference[y]![x] !== f.desired
    || !natural(f.color) || !natural(peerColor) || ![f.color, peerColor].includes(f.desired)
    || (interaction && (interaction.peerColor !== peerColor || interaction.expected !== f.desired || !directional(interaction.command)))) return;

  const line = axis === 0 ? 'row' : 'column', peer = axis === 0 ? 'column' : 'row';
  const active = noun(line, { ink: f.color });
  const at = cell(f.cell);
  const reasons: Clause[] = [];
  const emit = (criterion: string, goal: Clause, expected: Clause) =>
    choiceRationale(criterion, sentences(...reasons, goal), { ...f, scene }, evidence, { goal, expected });

  if (f.selecting) {
    if (f.command !== 'ACTION6' || scene.ink !== f.color || f.measured) return;
    const pixel = site(point[0] + 1, point[1] + 1, 'pixel');
    const select = action('use', { object: noun('control', { ink: f.color, location: pixel }),
      purpose: action('select', { object: noun(line, { article: 'this' }),
        ...(experiment && !experiment.peerReady ? { state: 'first' as const } : {}) }) });
    // The click may leave the square unchanged. Only a later directional
    // test can demonstrate that this particular line advances.
    const next = check(action('advance', { subject: noun('direction', { modifier: 'next' }), object: active,
      destination: { preposition: 'to', term: at } }));
    if (experiment) {
      const { cell: anchor, other, peerReady } = experiment;
      if (!onLine(anchor) || experiment.peerColor === f.color || peerReady !== (axis === 1)
        || anchor[axis] !== f.cell[axis] || peerColor !== experiment.peerColor || peerReady !== !!interaction) return;
      if (peerReady) {
        reasons.push(action('reach', { subject: noun(peer, { ink: peerColor }), object: at, tense: 'past' }),
          check(action('stay', { subject: color(peerColor), state: 'visible',
            destination: { preposition: 'after', term: noun('crossing') } })));
      } else {
        reasons.push(action('meet', { subject: pair(active, noun(peer, { ink: peerColor })), location: at, tense: 'would' }));
        if (other) {
          if (!inGrid(other) || other[0] + other[1] < x + y) return;
          if (other[0] + other[1] === x + y) {
            if (other[1] <= y) return;
            reasons.push(action('precede', { subject: at, object: cell(other), destination: { preposition: 'in', term: noun('testOrder') } }));
          } else reasons.push(action('be', { subject: noun('crossing', { location: cell(other) }), state: 'farther', origin: site(1, 1) }));
        }
        reasons.push(action('compare', { subject: noun('test'), object: noun('color', { modifier: 'both' }) }));
      }
      return emit('crossings.prepare_distinguishing_colors', select, next);
    }
    const explainProgress = () => reasons.push(
      action('have', { subject: noun(line, { modifier: 'unfinished' }), object: count('square', length - progress, undefined, 'remaining') }),
      action('be', { subject: noun('square', { modifier: 'next' }), location: at }));
    const pending = scene.pending;
    const allMatch = pending && pending.proof === evidence[0] && pending.state === 'NOT_FINISHED'
      && natural(pending.completed) && width * height > 1 && pending.centers.length === height
      && reference.every((row, y) => pending.centers[y]?.length === width
        && row.every((ink, x) => pending.centers[y]![x] === ink));
    if (allMatch) {
      reasons.push(relate('but',
        action('match', { subject: count('center', width * height, width * height),
          object: noun('color', { modifier: 'reference', plural: true }) }),
        action('remain', { subject: noun('level'), state: 'open' }), 'comma'));
      explainProgress();
    }
    if (swatch) {
      if (swatch.selected !== f.color || !natural(swatch.changes) || !swatch.supplied.every(p => onLine(p) && reference[p[1]]![p[0]] === f.color)
        || !f.pair || !evidence.includes(f.pair.proof)) return;
      if (swatch.supplied.length) {
        reasons.push(action('require', { subject: noun('reference'), object: color(f.color),
          location: termList(...swatch.supplied.map(cell)) }));
      } else {
        reasons.push(action('supply', { subject: noun(peer, { plural: true }), object: noun('color', { modifier: 'reference', plural: true }),
          tense: 'should', along: noun(line, { article: 'this' }) }));
      }
      reasons.push(action('include', { subject: noun('plan'), object: count('change', swatch.changes, undefined, 'swatch') }));
      return emit('crossings.select_compatible_swatch', select, check(action('show', {
        subject: noun('control', { of: noun(line) }), object: color(f.color),
        destination: { preposition: 'before', term: noun('move', { modifier: 'next' }) } })));
    }
    if (!allMatch) explainProgress();
    return emit('crossings.select_unfinished_contributor', select, next);
  }

  if (!directional(f.command) || f.tried.includes(f.command) || f.contrary.includes(f.command)) return;
  const stroke = command(f.command);
  const reach = action('reach', { subject: noun(line), object: at });
  const center = (ink: number) => action('show', { subject: noun('center'), object: color(ink) });
  if (interaction && peerColor !== f.color) {
    const other = command(interaction.command);
    const source = f.desired === f.color ? line : peer;
    reasons.push(action('bring', { subject: other, object: noun(peer, { ink: peerColor }), tense: 'past',
      destination: { preposition: 'to', term: at } }));
    if (interaction.known) {
      // The earlier result identifies an axis. Its actual color may have
      // changed completely on this board, so bind the ink to today's line.
      const prior = f.pair;
      if (!prior || !prior.proof || !evidence.includes(prior.proof) || prior.commands.length !== 2
        || prior.commands[axis] !== f.command || prior.commands[1 - axis] !== interaction.command
        || prior.owner !== interaction.owner || (prior.owner === axis ? f.color : peerColor) !== f.desired) return;
      reasons.push(action('preserve', { subject: stroke, object: noun('color', { of: noun(source) }), tense: 'past',
        destination: { preposition: 'after', term: other }, location: noun('crossing', { article: 'a', modifier: 'earlier' }) }));
    } else {
      if (f.order.find(key => !f.tried.includes(key)) !== f.command || !f.tried.every(directional)) return;
      if (f.tried.length) reasons.push(action('advance', { subject: termList(...f.tried.map(command)), object: noun(line), negative: true, tense: 'past' }));
      reasons.push(action('rank', { subject: noun('testOrder'), object: stroke, state: 'first',
        destination: { preposition: 'among', term: noun('command', { modifier: 'untried', plural: true }) } }));
    }
    reasons.push(action('require', { subject: noun('reference'), object: color(f.desired), origin: noun(source) }));
    const goal = interaction.known ? action('use', { object: stroke,
      purpose: action(progress + 1 === length ? 'complete' : 'extend', { object: active }) })
      : action('use', { object: stroke, purpose: check(action('show', { subject: noun('crossing'), object: color(f.desired) })) });
    const checks = [check(reach), relate('if', check(center(f.desired)), action('reach', { subject: noun(line), object: noun('crossing') }))];
    if (progress + 1 === length && scene.otherMatches === width * height - 1) {
      checks.push(check(action('match', { subject: count('center', width * height, width * height), object: noun('reference'),
        destination: { preposition: 'in', term: noun('frame', { modifier: 'same' }) } })));
    }
    return emit(interaction.known ? 'crossings.reuse_measured_color_owner' : 'crossings.measure_color_owner', goal, sentences(...checks));
  }

  if (f.measured) reasons.push(action('advance', { subject: stroke, object: noun(line, { article: 'a' }), tense: 'past' }));
  else {
    if (f.order.find(key => !f.tried.includes(key)) !== f.command || !f.tried.every(directional)) return;
    if (f.tried.length) reasons.push(action('advance', { subject: termList(...f.tried.map(command)), object: active, tense: 'past', negative: true }));
    reasons.push(action('rank', { subject: noun('testOrder'), object: stroke, state: 'first',
      destination: { preposition: 'among', term: noun('command', { modifier: 'untried', plural: true }) } }));
  }
  if (f.color !== f.desired) reasons.push(action('supply', { subject: noun(peer), object: color(f.desired), tense: 'must',
    location: noun('crossing', { modifier: 'later' }) }));
  const goal = action(f.measured ? 'use' : 'test', { object: stroke, purpose: action('extend', { object: active,
    destination: { preposition: 'to', term: at } }) });
  return emit(f.measured ? 'crossings.reuse_line_advance' : 'crossings.measure_line_advance', goal,
    check(relate('and', reach, center(f.color))));
}

export function crossingStepChoice(f: Facts, evidence: readonly string[], scene: CrossingScene) {
  return crossingStep(f, evidence, scene) ?? crossingChoiceRationale(f, evidence);
}
