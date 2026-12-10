import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { slotChoiceRationale, type SlotChoiceFacts } from './choice-family-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, noun, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Projection = {
  modelRef: string;
  source: { point: NativePoint; ink: number };
  focus: { point: NativePoint; before: number; predicted: number };
  marks: { point: NativePoint; wanted: number; before: number; predicted: number }[];
  milestone: { point: NativePoint; wanted: number; clicks: number };
};
const integer = (value: number | undefined): value is number => value !== undefined && Number.isSafeInteger(value) && value >= 0;
const point = (p: NativePoint | undefined): p is NativePoint => !!p && p.length === 2 && p.every(integer);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];

function trial(f: SlotChoiceFacts, evidence: readonly string[]) {
  const s = f.selection;
  if (!s || f.projected !== false || f.alternatives !== 0 || !point(f.target) || !integer(f.targetInk)
    || s.order !== 'left_then_top' || s.unmeasured !== s.alternatives.length + 1
    || s.novelAlignment !== (s.axis !== null && !s.covered.includes(s.axis))
    || ![null, 0, 1].includes(s.axis)
    || s.alternatives.some(a => !point(a.point) || same(a.point, f.control) || !s.novelAlignment && a.newAlignment)) return;
  const eligible = s.alternatives.filter(a => !s.novelAlignment || a.newAlignment);
  if (eligible.some(({ point: [x, y] }) => x < f.control[0] || x === f.control[0] && y < f.control[1])) return;
  const tie = eligible.some(a => a.point[0] === f.control[0]);
  const control = noun('control', { location: at(f.control) });
  const why: Clause[] = [action('need', { subject: noun('mark', { location: at(f.target) }), object: color(f.targetInk) })];
  if (s.novelAlignment) why.push(action('align', { subject: control, destination: { preposition: 'with',
    term: noun(s.axis === 0 ? 'column' : 'row', { article: 'a', modifier: 'untested', of: noun('slot', { plural: true }) }) } }));
  else if (s.unmeasured === 1) why.push(action('be', { subject: control, object: noun('control', { modifier: 'last' }),
    destination: { preposition: 'with', term: noun('effect', { article: 'a', modifier: 'unknown' }) } }));
  else why.push(relate('because', action('rank', { subject: control, state: 'first', destination: { preposition: 'among',
    term: count('control', s.unmeasured, undefined, 'untested') } }),
  action('be', { subject: such('it'), destination: { preposition: 'in', term: noun('column', { modifier: 'leftmost' }) } })));
  if (tie) why.push(action('resolve', { subject: noun('position', { modifier: 'uppermost' }), object: noun('tie'),
    destination: { preposition: 'in', term: noun('column', { article: 'this' }) } }));
  const goal = action('test', { object: noun('control', { article: 'this' }),
    purpose: action('measure', { object: noun('movement', { of: noun('color', { plural: true }) }) }) });
  const expected = action('compare', { object: noun('position', { of: noun('color', { article: 'each' }) }),
    destination: { preposition: 'after', term: noun('click', { location: at(f.control) }) }, instrument: noun('position', { article: 'its', modifier: 'initial' }) });
  return choiceRationale('slots.measure', sentences(...why, goal), { ...f }, evidence, { goal, expected });
}

function distinguish(f: SlotChoiceFacts, evidence: readonly string[], modelRef: string | undefined) {
  const d = f.distinguishing;
  if (!d || f.projected !== false || !modelRef || !evidence.includes(modelRef) || f.alternatives < 2
    || !integer(f.alternatives) || !point(d.position) || d.colors.length !== 2
    || !d.colors.every(integer) || d.colors[0] === d.colors[1]) return;
  const slot = noun('slot', { location: at(d.position) });
  const goal = action('test', { object: noun('control', { location: at(f.control) }),
    purpose: action('distinguish', { object: noun('arrangement', { plural: true }) }) });
  const why = sentences(action('fit', { subject: count('arrangement', f.alternatives), object: noun('return', { modifier: 'earlier' }) }),
    action('predict', { subject: noun('arrangement', { plural: true }), object: count('color', d.colors.length, undefined, 'different'),
      location: at(d.position) }), goal);
  return choiceRationale('slots.distinguish', why, { ...f, modelRef }, evidence, { goal,
    expected: check(relate('or', action('contain', { subject: slot, object: color(d.colors[0]!) }),
      action('contain', { subject: such('it'), object: color(d.colors[1]!) }))) });
}

/** The focus is the immediate projected change. A milestone can be several
 * clicks away, and a necessary shift can serve a different mark entirely. */
function route(f: SlotChoiceFacts, evidence: readonly string[], p: Projection) {
  const { focus, marks, milestone, modelRef } = p;
  const { routeLength, matchesBefore, matchesAfter, targetCount, movement, necessary } = f;
  if (!modelRef || !evidence.includes(modelRef) || f.alternatives !== 1 || !integer(routeLength) || !routeLength
    || !marks.length || targetCount !== marks.length || marks.some(m => !point(m.point) || ![m.wanted, m.before, m.predicted].every(integer))
    || new Set(marks.map(m => m.point.join(','))).size !== targetCount
    || matchesBefore !== marks.filter(m => m.before === m.wanted).length
    || matchesAfter !== marks.filter(m => m.predicted === m.wanted).length
    || (routeLength === 1) !== (matchesAfter === targetCount)
    || !point(focus.point) || !point(p.source.point) || p.source.ink !== focus.predicted || same(p.source.point, focus.point)
    || !integer(focus.before) || !integer(focus.predicted) || focus.before === focus.predicted
    || marks.some(m => same(m.point, focus.point) && (m.before !== focus.before || m.predicted !== focus.predicted))
    || !point(milestone.point) || !integer(milestone.clicks) || !milestone.clicks || milestone.clicks > routeLength
    || !marks.some(m => same(m.point, milestone.point) && m.wanted === milestone.wanted && m.before !== m.wanted
      && (milestone.clicks === 1) === (m.predicted === m.wanted))
    || !!movement === !!necessary || f.compared?.some(o => o.clicks !== null && o.clicks !== routeLength)) return;
  const click = noun('click', { article: 'this' });
  const why: Clause[] = [action('match', { subject: noun('route', { modifier: 'shortest',
    with: noun('control', { modifier: 'measured', plural: true }) }), object: count('mark', targetCount, targetCount > 1 ? targetCount : undefined),
    tense: 'can', destination: { preposition: 'in', term: count('click', routeLength) } })];
  if (f.compared?.length) {
    const tied = f.compared.filter(o => o.clicks === routeLength).length;
    why.push(tied ? action('find', { subject: noun('search'), object: noun('route', { article: 'this' }), tense: 'past', state: 'first',
      destination: { preposition: 'among', term: count('route', tied + 1, undefined, 'tied') } })
      : action('find', { subject: noun('search'), object: noun('route', { article: 'no' }), tense: 'past',
        destination: { preposition: 'within', term: count('click', routeLength) }, instrument: count('opening', f.compared.length, undefined, 'other') }));
  }
  if (movement) {
    if (!point(movement.from) || !point(movement.to) || !point(movement.target) || same(movement.from, movement.to)
      || !same(p.source.point, movement.from) || !same(focus.point, movement.to) || movement.ink !== focus.predicted || movement.ink !== milestone.wanted
      || !same(movement.target, milestone.point) || movement.clicks !== milestone.clicks
      || same(movement.to, movement.target) !== (movement.clicks === 1)) return;
    why.push(action('move', { subject: click, object: color(movement.ink), tense: 'may', origin: at(movement.from),
      destination: { preposition: 'to', term: movement.clicks === 1 ? noun('mark', { location: at(movement.to) }) : at(movement.to) } }));
  } else if (necessary) {
    if (!point(necessary.target) || !marks.some(m => same(m.point, necessary.target) && m.wanted === necessary.wanted)
      || !integer(necessary.without) || necessary.without !== focus.before || necessary.wanted !== focus.predicted) return;
    why.push(action('change', { subject: click, object: noun('slot', { location: at(focus.point) }), tense: 'may',
      origin: color(focus.before), destination: { preposition: 'to', term: color(focus.predicted) } }),
    relate('if', action('contain', { subject: noun('mark', { ink: necessary.wanted, location: at(necessary.target) }),
      object: color(necessary.without), tense: 'would' }),
    action('exclude', { subject: such('SIC'), object: click, tense: 'past' })));
  }
  if (milestone.clicks > 1 || !movement) why.push(action('reach', { subject: color(milestone.wanted), tense: 'may',
    object: noun('mark', { location: at(milestone.point) }), destination: { preposition: 'in', term: count('click', milestone.clicks) } }));
  if (matchesAfter < matchesBefore) why.push(action('reduce', { subject: click, tense: 'may', manner: 'temporarily',
    object: noun('match', { plural: true }), origin: count('match', matchesBefore),
    destination: { preposition: 'to', term: count('match', matchesAfter) } }));
  const allSame = matchesAfter === targetCount && marks.every(m => m.wanted === focus.predicted);
  const immediate = check(action('contain', { subject: noun('slot', { location: at(focus.point) }), object: color(focus.predicted) }));
  const expected = allSame && targetCount > 1
    ? check(action('contain', { subject: count('slot', targetCount, targetCount, 'marked'), object: color(focus.predicted),
      location: termList(...marks.map(m => at(m.point))) }))
    : allSame ? check(action('contain', { subject: noun('slot', { modifier: 'marked', location: at(marks[0]!.point) }), object: color(focus.predicted) }))
    : targetCount === 1 ? sentences(immediate, check(action('remain', {
      subject: noun('mark', { location: at(marks[0]!.point) }), state: 'unmatched' })))
      : sentences(immediate, action('expect', { subject: such('SIC'), object: count('match', matchesAfter),
        destination: { preposition: 'among', term: count('slot', targetCount, undefined, 'marked') } }));
  const goal = action('match', { object: noun('mark', { location: at(milestone.point) }), instrument: color(milestone.wanted) });
  return choiceRationale('slots.route', sentences(...why), { ...f, projection: p }, evidence, { goal, expected });
}

export function slotStepChoice(facts: SlotChoiceFacts, evidence: readonly string[], modelRef?: string, projection?: Projection) {
  if (point(facts.control) && evidence.length && evidence.every(Boolean)) {
    const step = facts.phase === 'measure' ? trial(facts, evidence)
      : facts.phase === 'distinguish' ? distinguish(facts, evidence, modelRef)
        : projection && modelRef === projection.modelRef && route(facts, evidence, projection);
    if (step) return step;
  }
  return slotChoiceRationale(facts, evidence);
}
