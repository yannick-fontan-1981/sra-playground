import type { NativeBox, NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { layeredFitChoice } from './choice-spatial-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

export type LayeredFitActionFacts = Parameters<typeof layeredFitChoice>[0] & {
  command: NativeCommand;
  currentPane: { color: number; box: NativeBox; points: readonly NativePoint[] };
  marker: NativePoint | null;
  sharedStep: { kind: 'select' | 'reveal' | 'place'; index: number; command: NativeCommand } | null;
  completesOverlap: boolean;
};

const record = (value: unknown): Record<string, unknown> | undefined => value !== null && typeof value === 'object'
  && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = (value: unknown): value is NativePoint => Array.isArray(value) && value.length === 2
  && value.every(n => Number.isInteger(n) && n >= 0);
const box = (value: unknown): value is NativeBox => Array.isArray(value) && value.length === 4
  && value.every(n => Number.isInteger(n) && n >= 0) && value[0] <= value[2] && value[1] <= value[3];
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const word = (value: unknown): value is string[] => Array.isArray(value) && value.every(id => /^ACTION[1-5]$/.test(id));

/** Bind the explanation to the action and pane retained by this producer.
 * Original fit cost and the current route suffix deliberately have separate scopes. */
export function layeredFitActionChoice(f: LayeredFitActionFacts, evidence: readonly string[]) {
  const selected = record(f.selected), scene = record(f.scene), pane = f.currentPane;
  const scenePanes = scene?.panes;
  if (!evidence.length || !selected || !scene || !Array.isArray(scenePanes) || scenePanes.length !== f.panes
    || !Number.isInteger(f.paneIndex) || f.paneIndex < 0 || f.paneIndex >= f.panes
    || record(scenePanes[f.paneIndex])?.color !== pane.color || !Number.isInteger(pane.color) || pane.color < 0
    || !box(pane.box) || !box(scene.canvas) || !box(scene.reference) || !pane.points.length
    || pane.points.some(p => !point(p)) || !same(f.outline, pane.points) || f.marker !== null && !point(f.marker)
    || !Number.isInteger(f.compatibleModels) || f.compatibleModels < 1
    || !Number.isInteger(f.routeLength) || f.routeLength < 0 || !Number.isInteger(f.targetCount) || f.targetCount < 1
    || !Number.isInteger(f.occluded) || f.occluded < 0
    || f.measuredStep !== null && (!Number.isInteger(f.measuredStep) || f.measuredStep < 1)) return;
  const command = Number(f.command.action_ref.slice(6));
  if (!/^ACTION[1-6]$/.test(f.command.action_ref)) return;
  let remaining: string[] | undefined;
  if (f.shared) {
    const step = f.sharedStep, panes = selected.panes;
    if (!step || selected.layer !== pane.color || !same(selected.marker, f.marker) || !Array.isArray(panes)
      || !same(record(panes[step.index])?.box, pane.box) || !same(record(panes[step.index])?.points, pane.points)
      || ({ select: 'select', reveal: 'measure', place: 'fit' } as const)[step.kind] !== f.stage
      || !same(step.command, f.command)) return;
    if (f.stage === 'fit') {
      if (!Array.isArray(selected.plan) || !same(selected.plan[0], step)) return;
      remaining = selected.plan.map(item => String(record(record(item)?.command)?.action_ref));
    }
  } else {
    if (f.sharedStep || !same(selected.pane, pane) || !same(selected.marker, f.marker)) return;
    if (f.stage === 'fit' && word(selected.remaining)) remaining = selected.remaining;
  }
  const base = record(f.fitBasis);
  let selectionCommands = 0;
  if (f.stage === 'fit') {
    if (!remaining || !word(remaining) || !remaining.length || remaining.length !== f.routeLength
      || remaining[0] !== f.command.action_ref || !base || base.cost !== f.minimumCost
      || !Number.isInteger(f.minimumCost) || f.minimumCost! < remaining.length) return;
    if (Array.isArray(base.evidence) && base.evidence.some(ref => typeof ref !== 'string' || !evidence.includes(ref))) return;
    if (f.shared) {
      if (!Array.isArray(base.plan) || !same(base.plan.slice(-remaining.length), selected.plan)) return;
      selectionCommands = f.minimumCost! - base.plan.length;
      if (selectionCommands < 0 || selectionCommands > 2) return;
    } else {
      if (!Array.isArray(base.models) || !base.models.length || base.models.some(model => {
        const route = record(model)?.route;
        return !word(route) || route.length !== f.minimumCost || !same(route.slice(-remaining!.length), remaining);
      })) return;
    }
  } else if (f.stage === 'select') {
    const target: NativePoint = [f.command.data.x!, f.command.data.y!];
    if (command !== 6 || !point(target) || !pane.points.some(p => same(p, target))) return;
  } else if (command < 1 || command > 4 || !f.marker) return;

  const layer = noun('layer', { ink: pane.color });
  const moving = f.shared ? f.stage === 'select'
    ? noun('piece', { ink: pane.color, location: at([f.command.data.x!, f.command.data.y!]) })
    : noun('piece', { modifier: 'selected', ink: pane.color }) : layer;
  const fitted = count('layer', f.paneIndex, undefined, 'fitted');
  const pieces = noun('piece', { modifier: 'both', plural: true, ink: pane.color });
  const commandTerm = input(command, command === 6 ? [f.command.data.x!, f.command.data.y!] : undefined);
  const mark = noun('mark', { modifier: 'selection', ...(f.marker ? { location: at(f.marker) } : {}) });
  const why: Clause[] = [], expected: Clause[] = [];
  if (f.stage === 'select') {
    why.push(action('fit', { subject: noun('plan'), object: f.shared ? pieces : layer,
      destination: { preposition: 'to', term: noun('pattern', { article: f.shared ? 'their' : 'its', modifier: 'reference' }) } }),
    action('test', { subject: commandTerm, object: noun('selection', { modifier: 'independent', of: moving }), tense: 'can' }));
    expected.push(check(action('appear', { subject: noun('mark', { modifier: 'selection' }),
      destination: { preposition: 'on', term: moving } })),
    check(action('stay', { subject: noun('layer', { modifier: 'other', plural: true }), manner: 'in place' })));
    if (f.shared) expected.push(check(action('stay', { subject: noun('piece', { modifier: 'other', ink: pane.color }), manner: 'in place' })));
  } else if (f.stage === 'measure') {
    why.push(action('use', { object: commandTerm, purpose: action('measure', { object: noun('displacement', { of: moving }) }) }),
      action('give', { subject: mark, object: noun('position', { modifier: 'tracked' }) }));
    if (f.clipped) why.push(action('reveal', { subject: noun('movement', { article: 'this' }),
      object: noun('outline', { modifier: 'clipped', of: moving }), tense: 'may' }));
    expected.push(action('compare', { object: pair(mark, noun('outline', { modifier: 'visible', of: moving })),
      destination: { preposition: 'between', term: pair(noun('board', { modifier: 'current' }), noun('board', { modifier: 'return' })) } }));
  } else {
    why.push(action('use', { object: commandTerm, purpose: action('continue', { object: noun('route', { modifier: 'measured' }),
      destination: { preposition: 'for', term: moving } }) }),
    ...(command === 5 ? [action('be', { subject: noun('transform', { modifier: 'projected' }),
      object: noun('rotation', { article: 'a', modifier: 'clockwise', of: moving }) })] : []),
    action('support', { subject: count('model', f.compatibleModels, undefined, 'compatible'), object: noun('fit', { modifier: 'projected' }) }),
    action('match', { subject: noun(f.shared ? 'combination' : 'outline', { modifier: 'projected', of: f.shared ? pieces : layer }),
      object: count('pixel', f.targetCount, undefined, 'required'), destination: { preposition: 'on', term: noun('canvas') },
      ...(f.occluded ? { tense: 'may' as const } : {}) }),
    relate('and', action('minimize', { subject: noun('plan', { modifier: 'initial' }), object: noun('cost'),
      destination: { preposition: 'among', term: noun('placement', { modifier: 'compatible', plural: true }) }, tense: 'past' }),
    action('require', { subject: such('it'), object: count('command', f.minimumCost!), tense: 'past' })),
    ...(selectionCommands ? [action('include', { subject: noun('cost', { modifier: 'initial' }),
      object: count('selection', selectionCommands), tense: 'past' })] : []),
    action('remain', { subject: count('transform', f.routeLength), destination: { preposition: 'in', term: noun('route', { modifier: 'current' }) } }));
    if (f.completesOverlap) why.push(action('use', { subject: noun('plan'), object: noun('layer', { modifier: 'final' }),
      purpose: action('match', { object: noun('color', { modifier: 'combined', plural: true }),
        destination: { preposition: 'to', term: noun('reference') } }) }));
    expected.push(check(command === 5 ? action('rotate', { subject: moving,
      destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: 'quarter' }) } })
      : action('follow', { subject: moving, object: noun('transform', { modifier: 'predicted' }) })));
    if (f.marker && f.measuredStep && command < 5) {
      const delta = command === 1 ? [0, -1] : command === 2 ? [0, 1] : command === 3 ? [-1, 0] : [1, 0];
      const destination: NativePoint = [f.marker[0] + delta[0]! * f.measuredStep, f.marker[1] + delta[1]! * f.measuredStep];
      if (point(destination)) expected.push(check(action('move', { subject: noun('mark', { modifier: 'selection' }),
        origin: at(f.marker), destination: { preposition: 'to', term: at(destination) } })));
    }
    const colors = noun('color', { modifier: 'combined', plural: true, location: noun('canvas') });
    if (f.routeLength === 1 && f.paneIndex === f.panes - 1) expected.push(check(action('match', { subject: colors, object: noun('reference') })));
    else expected.push(action('compare', { object: colors, destination: { preposition: 'with', term: noun('reference') } }));
    // These are unobserved outline positions retained at planning time, not a
    // set of currently visible pixels whose colors can already be checked.
    if (f.occluded) why.push(action('remain', { subject: count('position', f.occluded, undefined, 'occluded'), state: 'unconfirmed' }));
  }
  if (f.paneIndex > 0) {
    why.push(action('preserve', { subject: noun('plan'), object: fitted }));
    expected.push(check(action('stay', { subject: fitted, manner: 'in place' })));
  }
  return choiceRationale('layered-fit.action-and-retained-route.v1', sentences(...why), { ...f }, evidence,
    { expected: sentences(...expected) });
}
