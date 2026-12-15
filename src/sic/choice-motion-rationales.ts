import { trackedPixel, trackedPrediction } from './tracked-choice.ts';
import type { RouteReview } from './pursuit-revision.ts';
import type { RetreatTrial } from './tracked-reactions.ts';
import { branchStepExplanation, type BranchAlignmentFacts } from './choice-branch-alignment-rationale.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import { commandTerm, inputChoiceRationale } from './choice-input-rationale.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import type { NativeBox } from '../logos-engine/v6-native-types.ts';

const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);
const list = (...clauses: (Clause | null | undefined | false)[]) => sentences(...clauses.filter((clause): clause is Clause => !!clause));
const numericChange = (head: Parameters<typeof count>[0], before: number, after: number) => compareTerms(c(head, after, 'projected'),
  after < before ? 'is less than' : after === before ? 'equals' : 'exceeds', c(head, before, 'observed'));

export function jointSlideChoice(facts: {
  goal: 'contact' | 'settle'; multiple: boolean; vacates: boolean; crossesSeam: boolean; seamEvidence: string | null;
  moved: number; phaseChanges: boolean; distance: number; beforeOccupied: number; afterOccupied: number;
  obstacleCount: number; rejectedContact: string | null; nextPlacement: unknown; before: unknown; projected: unknown; model?: unknown;
}, evidence: readonly string[]) {
  const terminal = facts.multiple
    ? action('occupy', { subject: c('piece', 2), object: c('opening', 2), destination: { preposition: 'on', term: n('return', 'same') }, tense: 'may' })
    : check(action(facts.goal === 'contact' ? 'cross' : 'stop', { subject: n('piece'),
      destination: { preposition: facts.goal === 'contact' ? 'through' : 'in', term: n('opening', 'matching') } }));
  const cause = facts.vacates
    ? relate('because', action('leave', { subject: n('piece', 'placed'), object: n('opening', 'occupied'), tense: 'may' }),
      action('need', { subject: noun('approach', { of: n('piece', 'other') }), object: n('opening', 'free') }))
    : facts.crossesSeam ? facts.seamEvidence
      ? action('show', { subject: n('return', 'earlier'), object: noun('crossing', { of: n('border', 'opposite') }), tense: 'past' })
      : check(action('cross', { subject: n('slide', 'projected'), object: n('border', 'opposite') }))
      : !facts.moved && facts.phaseChanges
        ? relate('while', action('stay', { subject: facts.multiple ? c('piece', 2) : n('piece', 'controlled'), manner: 'in place' }),
          action('change', { subject: n('obstacle'), object: pair(n('position'), n('orientation')), tense: 'may' }))
        : facts.multiple ? numericChange('opening', facts.beforeOccupied, facts.afterOccupied)
          : action('support', { subject: n('model', 'current'), object: n('route'), extent: c('command', facts.distance) });
  const revised = facts.rejectedContact && facts.goal === 'settle' ? relate('so',
    action('advance', { subject: n('contact', 'earlier'), object: n('level'), tense: 'past', negative: true }),
    check(action('stop', { subject: n('piece'), destination: { preposition: 'in', term: n('opening') } }))) : null;
  return choiceRationale('cavity-access.joint-stop-and-obstacle-phase.v1', list(cause, terminal,
    facts.obstacleCount > 0 && action('advance', { subject: c('obstacle', facts.obstacleCount, 'modeled'),
      destination: { preposition: 'before', term: n('slide') } }), revised), facts,
    [...evidence, ...(facts.seamEvidence ? [facts.seamEvidence] : []), ...(facts.rejectedContact ? [facts.rejectedContact] : [])]);
}

export interface CavityAccessChoiceFacts {
  strategy: string; distance: number | null; priorTests: number; firstTests: number; unmeasured: number;
  slots: number; revised: boolean; openingEvidence: string | null; stoppingEvidence: string | null;
  candidates: unknown; temporal: unknown; geometry: unknown;
  command?: string; tracked?: { box: NativeBox; ink: number } | null; openings?: readonly NativeBox[];
  replayFrame?: string | null;
  frontier?: { comparison: ObservedCommandChoice; depth: number; previousChange?: { action: string; evidence: string } | null };
}
// Only a complete direct comparison identifies every remaining input here.
// The counts concern the retained graph, while the untried set is local.
function directOpeningComparison(facts: CavityAccessChoiceFacts, control: CavityAccessChoiceFacts['frontier']) {
  if (facts.strategy !== 'compare_access_to_slot' || facts.replayFrame || facts.tracked
      || facts.slots < 1 || facts.slots > 3 || facts.openings?.length !== facts.slots
      || control?.depth !== 0) return;
  const c = control.comparison;
  if (c.probe !== facts.command || !c.alternative || c.nearestAlternatives?.length !== c.otherInputs
      || c.nearestAlternatives[0]?.action !== c.alternative || c.nearestAlternatives[0]?.returns !== c.alternativeReturns
      || c.nearestAlternatives.some(item => item.deferred)) return;
  const keys = [c.probe, ...c.nearestAlternatives.map(a=>a.action)];
  if (new Set(keys).size !== keys.length || !keys.every(k=>/^ACTION[1-4]$/.test(k))) return;
  const selected = commandTerm(c.probe)!, next = commandTerm(c.alternative)!;
  const options = action('be', {subject:termList(...keys.map(k=>commandTerm(k)!)),
    object:noun('command',{modifier:'untested',plural:true}), destination:{preposition:'in',term:noun('arrangement',{article:'this'})}});
  // Each recorded transition is keyed by its starting board. A command
  // untried on the current board can only have counts on other boards.
  const scope = (tests: number) => ({preposition:'in' as const, term:tests
    ? noun('arrangement',{modifier:'earlier',plural:true,article:undefined})
    : noun('comparison',{article:'this'})});
  if (c.criterion === 'encounter_order' && c.witnessedReturns === c.alternativeReturns) {
    return sentences(options,
      action('have',{subject:pair(selected,next),object:count('test',c.witnessedReturns,undefined,'recorded'),manner:'each',destination:scope(c.witnessedReturns)}),
      action('rank',{subject:n('testOrder'),object:selected,state:'first',purpose:action('resolve',{object:n('tie')})}));
  }
  if (c.criterion === 'fewer_returns' && c.witnessedReturns < c.alternativeReturns) {
    return sentences(options,
      relate('because',action('rank',{subject:selected,state:'first',destination:{preposition:'before',term:next}}),
        relate('while',action('have',{subject:selected,object:count('test',c.witnessedReturns,undefined,'recorded'),destination:scope(c.witnessedReturns)}),
          action('have',{subject:next,object:count('test',c.alternativeReturns,undefined,'recorded'),destination:scope(c.alternativeReturns)}))));
  }
}

export function cavityAccessChoice(facts: CavityAccessChoiceFacts, evidence: readonly string[], sourceFrontier?: ChoiceRationale) {
  // The family uses no target/peer classifier for this frontier. Recompose its
  // captured comparison rather than keeping an opaque, prewritten clause.
  const frontier = sourceFrontier ?? (facts.frontier && inputChoiceRationale(facts.frontier.comparison,
    facts.frontier.depth, facts.frontier.previousChange, undefined, evidence));
  const direction = facts.command && commandTerm(facts.command);
  if (direction) {
    const center = ([left, top, right, bottom]: NativeBox) => site(Math.floor((left + right) / 2) + 1, Math.floor((top + bottom) / 2) + 1, 'pixel');
    const piece = facts.tracked
      ? noun('piece', { modifier: 'tracked', ink: facts.tracked.ink, location: center(facts.tracked.box) })
      : noun('piece', { article: 'a', modifier: 'matching' });
    // Opposite sides can identify the same box on both axes. Keep both
    // hypotheses in the facts, but count each visible opening only once.
    const visible = facts.openings?.length === facts.slots
      ? [...new Map(facts.openings.map(box => [box.join(','), box])).values()] : facts.openings;
    const sites = visible?.length && facts.openings?.length === facts.slots ? visible.length : facts.slots;
    const opening = visible?.length === 1
      ? noun('opening', { modifier: facts.slots ? 'candidate' : 'matching', location: center(visible[0]!) })
      : noun('opening', { article: 'a', modifier: 'candidate' });
    const control = frontier?.facts as CavityAccessChoiceFacts['frontier'];
    const probe = control && commandTerm(control.comparison.probe);
    const why: Clause[] = [];
    let expected: Clause;
    if (facts.strategy === 'follow_timed_slide' || facts.strategy === 'follow_measured_slide') {
      const timed = facts.strategy === 'follow_timed_slide';
      const temporal = facts.temporal as { stop?: readonly number[] } | null;
      const geometry = facts.geometry as { open_cavity_predicted_first_stop?: readonly number[] } | null;
      // Temporal stops are [x,y]; the geometry measurement stores [row,column].
      const stop = timed ? temporal?.stop : geometry?.open_cavity_predicted_first_stop?.slice().reverse();
      // Both are bounding-box origins. Name the same center used to locate the
      // tracked piece, without mixing its center with a top-left stop coordinate.
      const trackedBox = facts.tracked?.box;
      const stopSite = trackedBox && stop?.length === 2 && stop.every(Number.isFinite)
        ? site(stop[0]! + Math.floor((trackedBox[2] - trackedBox[0]) / 2) + 1,
          stop[1]! + Math.floor((trackedBox[3] - trackedBox[1]) / 2) + 1, 'pixel') : undefined;
      why.push(timed
        ? action('agree', { subject: c('hypothesis', 2, 'compatible'), destination: { preposition: 'on', term: noun('stop', { modifier: 'projected', ...(stopSite ? { location: stopSite } : {}) }) } })
        : action('support', { subject: pair(n('direction', 'measured'), n('surface', 'observed')), object: n('route', 'projected') }),
      action('follow', { subject: direction, object: noun('route', { with: c('command', facts.distance!, 'remaining') }),
        destination: { preposition: 'toward', term: opening } }));
      expected = list(check(action('stop', { subject: piece, destination: { preposition: 'at', term: stopSite ?? (facts.distance === 1 && facts.openings?.length === 1 ? opening : noun('stop', { modifier: 'projected' })) } })),
        timed && action('compare', { object: noun('position', { modifier: 'next', of: n('obstacle') }), destination: { preposition: 'with', term: n('forecast') } }),
        (stopSite || facts.distance !== 1 || facts.openings?.length !== 1) && action('compare', { object: noun('stop', { of: piece }), destination: { preposition: 'with', term: opening } }));
    } else if (facts.strategy === 'learn_slide_control') {
      if (facts.priorTests) {
        why.push(action('establish', { subject: c('test', facts.priorTests, 'earlier'), object: noun('slide', { of: direction }), tense: 'past', negative: true }),
          action('change', { subject: n('arrangement'), tense: 'past' }));
      } else if (facts.firstTests === 1) {
        why.push(action('be', { subject: direction, object: n('direction', 'last untried') }));
      } else {
        why.push(action('rank', { subject: n('testOrder'), object: direction, state: 'first',
          destination: { preposition: 'among', term: c('direction', facts.firstTests, 'untried') } }));
      }
      why.push(action('test', { object: direction, purpose: action('identify', {
        object: facts.tracked ? noun('stop', { of: piece }) : pair(n('piece', 'controlled'), n('stop')) }) }));
      expected = facts.priorTests
        ? action('compare', { object: pair(noun('piece', { modifier: 'matching', plural: true }), noun('position', { modifier: 'resting', plural: true })),
          destination: { preposition: 'between', term: pair(n('board', 'current'), n('return', 'next')) } })
        : list(check(action('move', { subject: piece })), action('compare', {
          object: pair(n('position', 'initial'), n('position', 'resting')), destination: { preposition: 'after', term: direction } }));
    } else {
      if (facts.slots) {
        const locations = visible?.length === sites && sites <= 3
          ? termList(...visible.map(center)) : undefined;
        why.push(action('mark', { subject: n('border', 'paired'), object: c('opening', sites, 'candidate'),
          ...(locations ? { location: locations } : {}) }));
        if (!locations && visible?.length) why.push(action('include', { subject: noun('opening', { modifier: 'candidate', plural: true }),
          object: termList(...visible.slice(0, 3).map(center)) }));
      } else why.push(action('change', { subject: n('obstacle'), object: noun('stop', { of: piece }), tense: 'may' }));
      const comparison = directOpeningComparison(facts, control);
      if (comparison) {
        why.push(comparison,
          action('test',{subject:direction,object:noun('entry',{of:piece})}),
          action('identify',{subject:direction,object:n('piece','controlled'),tense:'may'}));
      } else {
        if (control?.depth && probe) why.push(action('repeat', { subject: direction, object: n('transition', 'observed'),
          purpose: action('prepare', { object: noun('test', { of: probe }) }) }));
        else why.push(facts.slots
          ? action('test', { subject: direction, object: noun('entry', { of: piece }), destination: { preposition: 'into', term: opening } })
          : action('measure', { subject: direction, object: noun('stop', { of: piece }), destination: { preposition: 'after', term: noun('movement', { of: n('obstacle') }) } }));
        if (!control?.depth && !facts.tracked) why.push(action('identify', { subject: direction, object: n('piece', 'controlled'), tense: 'may' }));
        if (facts.slots) why.push(action('remain', { subject: noun('role', { of: noun('opening', { article: facts.slots === 1 ? 'this' : 'these', ...(facts.slots > 1 ? { plural: true } : {}) }) }), state: 'unknown' }));
        if (frontier) why.push(frontier.clause);
      }
      if (facts.revised) why.push(action('repeat', { subject: n('return', 'earlier'), object: n('arrangement', 'known'), tense: 'past' }));
      expected = control?.depth
        ? check(action('repeat', { subject: direction, object: n('arrangement', 'known') }))
        : facts.slots ? action('use', { object: direction, purpose: check(relate('or', relate('or',
          action('cross', { subject: piece, destination: { preposition: 'through', term: opening } }),
          action('stop', { subject: piece, destination: { preposition: 'in', term: opening } })),
          action('stay', { subject: piece, destination: { preposition: 'outside', term: opening } }))) })
          : action('compare', { object: noun('stop', { of: piece }), destination: { preposition: 'with', term: noun('position', { of: n('obstacle') }) } });
      if (comparison && facts.openings && facts.slots > 1) {
        // The test already names the candidate opening. Point to the two
        // centers first, so a crossing is checked before the board settles.
        const centers = termList(...facts.openings.map(center));
        const sites = facts.slots === 2 ? centers
          : noun('opening', { modifier: 'candidate', plural: true, location: centers });
        expected = sentences(action('compare', { object: sites,
          destination: { preposition: 'during', term: n('animation') } }), expected);
      }
    }
    // Multiple edges can point to the same gap. Only a later movement
    // can distinguish an actual passage from a stopping point.
    const gapHypothesis = sites < facts.slots
      ? [action('establish', { subject: noun('border', { modifier: 'matching', plural: true }),
        object: noun('passage', { article: 'a' }), negative: true })] : [];
    // A complete comparison of four directions supplies the tie-break directly.
    // Keep preparation, replay and tracked-piece explanations on their own paths.
    const cmp = control?.comparison, rival = cmp?.alternative && commandTerm(cmp.alternative);
    if (facts.strategy === 'compare_access_to_slot' && !facts.tracked && !facts.revised
      && sites > 1 && visible && facts.openings?.length === facts.slots && control?.depth === 0
      && cmp && cmp.probe === facts.command && rival && cmp.witnessedReturns > 0 && cmp.otherInputs === 3
      && new Set([cmp.probe, ...(cmp.nearestAlternatives ?? []).map(a => a.action)].filter(k => /^ACTION[1-4]$/.test(k))).size === 4
      && (cmp.criterion === 'encounter_order' && cmp.witnessedReturns === cmp.alternativeReturns
        || cmp.criterion === 'fewer_returns' && cmp.witnessedReturns < cmp.alternativeReturns)) {
      const trials = cmp.witnessedReturns === cmp.alternativeReturns
        ? sentences(relate('and', action('have', { subject: direction, object: c('test', cmp.witnessedReturns, 'recorded') }),
          action('have', { subject: rival, object: c('test', cmp.alternativeReturns) })),
          action('rank', { subject: n('testOrder'), object: direction, state: 'first' }))
        : relate('while', action('have', { subject: direction, object: c('test', cmp.witnessedReturns, 'recorded') }),
          action('have', { subject: rival, object: c('test', cmp.alternativeReturns) }), 'comma');
      why.splice(0, why.length,
        action('mark', { subject: n('border', 'paired'), object: c('opening', sites, 'possible') }),
        action('include', { subject: noun('opening', { article: 'these', plural: true }),
          object: termList(...visible.slice(0, 2).map(center)) }),
        ...gapHypothesis, trials, check(action('move', { subject: direction, object: piece,
          destination: { preposition: 'into', term: opening } })));
    }
    // A two-dimensional opening gives us a centre to inspect, not a proven
    // destination. Name the closest rival only when the ordering is complete.
    else if (facts.strategy === 'compare_access_to_slot' && !facts.tracked && !facts.replayFrame
      && sites > 1 && visible && facts.openings?.length === facts.slots
      && facts.openings.every(([l,t,r,b]) => l < r && t < b)
      && control?.depth === 0 && !control.previousChange && cmp && rival && cmp.probe === facts.command
      && cmp.nearestAlternatives?.length === cmp.otherInputs && cmp.nearestAlternatives[0]?.action === cmp.alternative
      && cmp.nearestAlternatives[0].returns === cmp.alternativeReturns
      && cmp.nearestAlternatives.every(a => !a.deferred && /^ACTION[1-4]$/.test(a.action) && a.action !== cmp.probe)
      && (cmp.criterion === 'encounter_order' && cmp.witnessedReturns === cmp.alternativeReturns
        || cmp.criterion === 'fewer_returns' && cmp.witnessedReturns < cmp.alternativeReturns)) {
      const tried = (command: typeof direction, total: number) =>
        action('have', { subject: command, object: total ? c('test', total, 'recorded') : noun('test', { article: 'no', modifier: 'recorded' }) });
      const reason = cmp.criterion === 'encounter_order'
        ? sentences(cmp.witnessedReturns
          ? relate('and', tried(direction, cmp.witnessedReturns), tried(rival, cmp.alternativeReturns))
          : action('have', { subject: pair(direction, rival), object: noun('test', { article: 'no', modifier: 'recorded' }) }),
          action('rank', { subject: n('testOrder'), object: direction, state: 'first' }))
        : relate('while', tried(direction, cmp.witnessedReturns), tried(rival, cmp.alternativeReturns), 'comma');
      why.splice(0, why.length,
        action('mark', { subject: n('border', 'paired'), object: c('opening', sites, 'possible') }),
        action('include', { subject: noun('opening', { article: 'these', plural: true }),
          object: termList(...visible.slice(0, 3).map(center)) }),
        ...(facts.revised ? [action('repeat', { subject: n('return', 'earlier'), object: n('arrangement', 'known'), tense: 'past' })] : []),
        ...gapHypothesis, reason, check(action('move', { subject: direction, object: piece, destination: { preposition: 'into', term: opening } })));
    }
    return choiceRationale('cavity-access.measured-stop-or-contrasting-control.v1', sentences(...why),
      { ...facts, ...(frontier ? { frontier: frontier.facts } : {}) }, [...evidence, ...(frontier?.evidence ?? [])], { expected });
  }
  let clause: Clause;
  if (facts.strategy === 'follow_timed_slide') clause = list(
    action('agree', { subject: c('hypothesis', 2, 'compatible'), destination: { preposition: 'on', term: n('landing', 'projected') } }),
    action('support', { subject: n('timing', 'modeled'), object: n('route'), extent: c('command', facts.distance!) }));
  else if (facts.strategy === 'follow_measured_slide') clause = relate('so',
    action('support', { subject: pair(n('direction', 'measured'), n('surface', 'observed')), object: n('landing', 'projected') }),
    action('reach', { subject: n('route'), object: n('opening', 'matching'), extent: c('command', facts.distance!), tense: 'may' }));
  else if (facts.strategy === 'learn_slide_control') clause = list(facts.priorTests > 0
    ? relate('so', action('establish', { subject: c('test', facts.priorTests, 'earlier'), object: n('slide'), tense: 'past', negative: true }),
      check(action('move', { subject: n('command', 'selected'), object: n('piece', 'matching'), location: n('arrangement', 'changed') })))
    : relate('so', action('require', { subject: n('direction', 'unmeasured'), object: n('measurement') }),
      check(action('move', { subject: n('command', 'selected'), object: n('piece', 'matching') }))),
    action('rank', { subject: n('command', 'selected'), state: 'first', instrument: noun('order', { of: n(facts.firstTests > 0 ? 'inputValue' : 'test') }),
      destination: { preposition: 'among', term: c('direction', facts.firstTests || facts.unmeasured, 'unmeasured') } }));
  else clause = list(facts.slots ? relate('so',
    action('mark', { subject: n('border', 'paired'), object: c('opening', facts.slots, 'candidate') }),
    check(action('enter', { subject: n('piece'), object: n('opening', 'candidate') })))
    : action('change', { subject: n('obstacle'), object: n('landing', 'projected'), tense: 'may' }),
    frontier?.clause,
    facts.revised && action('repeat', { subject: n('return', 'earlier'), object: n('arrangement', 'known'), tense: 'past' }));
  return choiceRationale('cavity-access.measured-stop-or-contrasting-control.v1', clause,
    { ...facts, ...(frontier ? { frontier: frontier.facts } : {}) }, [...evidence, ...(frontier?.evidence ?? [])]);
}

export { connectedMaterialChoice } from './choice-connected-material-rationale.ts';

export function branchAlignmentChoice(facts: BranchAlignmentFacts, evidence: readonly string[]) {
  const explained = branchStepExplanation(facts);
  if (explained) return choiceRationale('branch-alignment.flow-geometry-and-placement-access.v1', explained.clause,
    facts, evidence, { goal: explained.goal, expected: explained.expected });
  // Earlier captures have no per-command spatial witness.
  const geometry = facts.emitting || facts.carried
    ? action('supply', { subject: n('bar', 'marked'), object: n('source', 'second'), tense: 'may' })
    : facts.deflecting ? action('redirect', { subject: n('piece', 'selected'), object: n('flow'), destination: { preposition: 'toward', term: n('opening', 'lateral') }, tense: 'may' })
      : action('align', { subject: n('placement', 'planned'), object: n('branch'), destination: { preposition: 'with', term: n('opening') }, tense: 'may' });
  const phase = facts.phase === 'launch' ? relate('so',
    action('reach', { subject: n('flow', 'modeled'), object: count('opening', facts.final ?? facts.total, facts.total) }),
    check(action('fill', { subject: n('flow'), object: c('opening', facts.total) })))
    : facts.phase === 'learn' ? relate('so', action('require', { subject: n('alignment'), object: n('movement', 'measured') }),
      action('rank', { subject: n('order', 'observed'), object: n('control', 'untested'), state: 'first',
        destination: { preposition: 'among', term: c('control', facts.untestedControls, 'untested') } }))
      : facts.phase === 'select' ? relate('because', action('require', { subject: n('movement', 'planned'), object: n('selection') }), geometry)
        : geometry;
  return choiceRationale('branch-alignment.flow-geometry-and-placement-access.v1', list(phase,
    facts.variant === 'directed' && facts.phase !== 'launch' && facts.phase !== 'learn' && facts.remainingPieces > 0
      && action('preserve', { subject: n('order', 'selected'), object: n('access'), destination: { preposition: 'for', term: c('piece', facts.remainingPieces, 'remaining') } }),
    facts.phase === 'move' && facts.moves !== null && action('require', { subject: n('placement', 'planned'), object: c('move', facts.moves, 'remaining') }),
    facts.minimumCost !== null && action('minimize', { subject: n('layout', 'selected'), object: n('cost'), extent: c('command', facts.minimumCost) }),
    facts.projected !== null && facts.phase === 'move' && action('reach', { subject: n('flow', 'projected'), object: count('opening', facts.projected, facts.total),
      destination: { preposition: 'after', term: n('move', 'selected') } })), facts, evidence);
}

export function cuePreparationChoice(facts: {
  variant: 'plain' | 'remote' | 'linked'; kind: string; work: 'resize' | 'launch' | 'transfer' | null;
  visible: boolean; remainingMarks: number; requiredMarks: number; learnedMotion: boolean; reaches: boolean;
  beforeDistance: number | null; afterDistance: number | null; pathLength: number | null; alternateLength: number | null;
  opened: number; openingRefs: readonly string[]; oldSize: number | null; nextSize: number | null; size: string | null;
  selectedSample: unknown; panelCell: unknown; pattern: unknown; route: unknown; source: unknown; nextUse: 'transfer' | 'refill' | 'alignment';
}, evidence: readonly string[]) {
  const purpose: Clause = facts.work === 'resize'
    ? action('require', { subject: n(facts.nextUse), object: n('footprint', facts.size === 'small' ? 'wider' : 'smaller') })
    : facts.work === 'transfer' ? action('reach', { subject: n('transfer', 'measured'), object: n('region', 'other'), tense: 'can' })
      : check(action('clear', { subject: n('effect', 'remote'), object: n('passage', 'closed') }));
  let cause: Clause;
  if (facts.kind === 'observe') cause = relate('so', action('have', { subject: n('panel'), object: c('square', 9, 'alternating') }),
    check(action('show', { subject: n('square', 'first'), object: n('demonstration') })));
  else if (facts.kind === 'copy' || facts.kind === 'reproduce') cause = list(
    action('mark', { subject: n(facts.visible ? 'example' : 'demonstration', facts.visible ? 'visible' : 'earlier'),
      object: n('position', 'matching'), tense: facts.visible ? 'present' : 'past' }),
    action('remain', { subject: c('cell', facts.remainingMarks, 'marked'), state: 'unchanged' }),
    action('rank', { subject: n('order', 'observed'), object: n('cell', 'first'), state: 'first' }),
    facts.variant !== 'plain' && purpose);
  else if (facts.kind === 'select') cause = relate('because', action('supply', { subject: n('example', 'selected'), object: n('pattern', 'required') }), purpose);
  else if (facts.kind === 'resize' || facts.kind === 'apply' && facts.work === 'resize') cause = list(
    action('require', { subject: n(facts.nextUse), object: n('footprint', facts.size === 'small' ? 'wider' : 'smaller') }),
    action('have', { subject: n('pattern'), object: c('cell', facts.remainingMarks, 'remaining') }),
    check(action('resize', { subject: n('recipe', 'measured'), object: n('piece') })));
  else if (facts.kind === 'launch' || facts.kind === 'apply' && facts.work === 'launch') cause = list(
    action('align', { subject: n('piece'), destination: { preposition: 'with', term: n('inset', 'matching') } }),
    action('remain', { subject: c('cell', facts.remainingMarks), state: 'unchanged' }),
    purpose);
  else if (facts.kind === 'apply' && facts.work === 'transfer') cause = relate('because',
    check(action('transfer', { subject: n('recipe', 'measured'), object: n('piece'), destination: { preposition: 'to', term: n('region', 'other') } })),
    action('need', { subject: n('route', 'next'), object: n('region', 'other') }));
  else if (facts.kind === 'recover') cause = relate('so', action('match', { subject: noun('appearance', { of: n('piece', 'selected') }),
    object: noun('appearance', { of: n('budget') }) }), check(action('restore', { subject: n('contact'), object: n('budget') })));
  else if (facts.kind === 'exit') cause = relate('so', action('confirm', { subject: n('return', 'earlier'), object: c('opening', facts.opened), tense: 'past' }),
    action('reach', { subject: n('route'), object: n('exit'), destination: { preposition: 'through', term: n('passage', 'open') }, tense: 'can' }));
  else if (facts.kind === 'aim') cause = list(
    relate('because', action('require', { subject: n('effect', 'remote'), object: n('line', 'open') }),
      action('connect', { subject: n('appearance', 'matching'), object: pair(n('inset'), n('passage', 'closed')) })),
    facts.pathLength !== null && action('reach', { subject: n('route'), object: n('alignment', 'required'), extent: c('move', facts.pathLength), tense: 'can' }),
    facts.alternateLength !== null && compareTerms(c('move', facts.pathLength!), facts.alternateLength === facts.pathLength ? 'equals' : 'is less than', c('move', facts.alternateLength)),
    facts.alternateLength !== null && facts.alternateLength === facts.pathLength && action('rank', { subject: n('order', 'search'), object: n('inset', 'selected'), state: 'first' }));
  else cause = facts.learnedMotion ? list(
    action('support', { subject: n('return', 'earlier'), object: n('displacement', 'measured'), tense: 'past' }),
    facts.reaches ? check(action('open', { subject: n('contact'), object: n('access') }))
      : facts.beforeDistance !== null && facts.afterDistance !== null && numericChange('pixel', facts.beforeDistance, facts.afterDistance))
    : relate('so', action('require', { subject: n('route'), object: n('direction', 'measured') }),
      check(action('move', { subject: n('command', 'selected'), object: n('piece', 'prepared') })));
  return choiceRationale('reproduce-cue.pattern-evidence-and-route-prerequisites.v1', cause, facts, [...evidence, ...facts.openingRefs]);
}

export function reactiveApproachChoice(facts: {
  retreat?: RetreatTrial;
  objection?: RouteReview;
  kind: 'sampled' | 'chase' | 'grip' | 'tracked'; mechanism: string; verified: boolean; contact: boolean;
  beforePeers: number; afterPeers: number; routeLength: number | null; alternatives: number; rejected: number;
  held: boolean; projectedHeld: boolean; blocksRetreat: boolean; freeExits: number | null; occupiedExits: number | null;
  beforeDistance: number | null; afterDistance: number | null; previousEdge: string | null; revision: string | null;
  routeGoal: 'contact' | 'probe' | null; visits: number | null; rank: unknown; before: unknown; projected: unknown;
  forecast: unknown; milestone: string | null; selectionScore: number | null; alternateScore: number | null;
}, evidence: readonly string[]) {
  let cause: Clause;
  if (facts.kind === 'sampled') cause = list(
    facts.contact ? check(action('change', { subject: n('contact'), object: n('sprite', 'other') })) : facts.mechanism === 'all_measured_escape_directions'
      ? action('allow', { subject: c('reply', facts.alternatives, 'projected'), object: n('contact', 'later') })
      : action('support', { subject: n('response', 'measured'), object: n('model', 'fitted') }),
    action('reach', { subject: n('route', 'modeled'), object: n('contact'), extent: c('command', facts.routeLength!), tense: 'may' }));
  else if (facts.mechanism === 'release') cause = relate('so', action('leave', { subject: n('release'), object: n('obstacle', 'stationary') }),
    facts.blocksRetreat ? action('prevent', { subject: n('obstacle', 'modeled'), object: n('retreat', 'next'), tense: 'may' })
      : action('continue', { subject: n('piece', 'controlled'), destination: { preposition: 'without', term: n('obstacle', 'held') }, tense: 'can' }));
  else if (facts.mechanism === 'pick') cause = relate('because', check(action('carry', { subject: n('piece'), object: n('obstacle', 'adjacent') })),
    action('require', { subject: n('route', 'modeled'), object: n('obstacle', 'held') }));
  else if (facts.contact) cause = list(
    facts.kind === 'grip' ? action('lack', { subject: n('sprite', 'other'), object: n('retreat', 'free'), destination: { preposition: 'under', term: n('model', 'current') } })
      : action('reach', { subject: n('piece', 'controlled'), object: n('tile', 'occupied'), tense: 'can' }),
    check(action('change', { subject: n('contact'), object: noun('count', { of: n('piece', 'remaining') }) })));
  else if (facts.mechanism === 'push') cause = relate('so', action('occupy', { subject: n('obstacle'), object: n('landing', 'planned') }),
    action('free', { subject: n('push', 'modeled'), object: n('landing'), tense: 'may' }));
  else if (facts.projectedHeld) cause = action('have', { subject: n('route', 'modeled'), object: n('capacity'),
    destination: { preposition: 'for', term: pair(n('piece', 'controlled'), n('obstacle', 'held')) } });
  else if (facts.previousEdge) cause = action('repeat', { subject: n('inputValue', 'selected'), object: noun('displacement', { of: c('piece', 2) }),
    destination: { preposition: 'from', term: n('arrangement', 'same') }, tense: 'can' });
  else if (facts.mechanism === 'first_untested') cause = relate('so',
    action('require', { subject: n('response', 'unmeasured'), object: n('test'), location: n('arrangement', 'current') }),
    action('rank', { subject: n('order', 'observed'), object: n('direction', 'untested'), state: 'first' }));
  else cause = facts.routeGoal === 'probe' && facts.visits !== null ? list(
    action('compare', { subject: n('search'), object: pair(noun('length', { of: n('route') }), n('occurrence', 'earlier')) }),
    action('have', { subject: n('arrangement', 'projected'), object: c('occurrence', facts.visits, 'earlier') }))
    : action('support', { subject: n(facts.verified ? 'pattern' : 'hypothesis', facts.verified ? 'measured' : 'current'), object: n('route', 'shortest') });
  const projection = trackedPrediction(facts);
  const t = facts.retreat;
  if (t?.comparison.selected.distinguishes && t.comparison.default !== t.forecast.input) {
    cause = list(
      action('predict', { subject: c('model', 2), object: n('position', 'same'),
        destination: { preposition: 'with', term: n('inputValue', 'other') } }),
      action('predict', { subject: n('model', 'conditional'), object: trackedPixel(t.forecast.conditional[0]!) }),
      action('predict', { subject: n('model', 'autonomous'), object: trackedPixel(t.forecast.independent[0]!) }),
      check(action('reach', { subject: n('target', 'moving'), object: trackedPixel(t.forecast.conditional[0]!) })));
  }
  if (facts.objection) {
    const { predicted, observed } = facts.objection;
    cause = list(
      action('predict', { subject: n('route', 'earlier'), object: trackedPixel(predicted), tense: 'past' }),
      action('predict', { subject: n('model', 'autonomous'), object: trackedPixel(facts.objection.independent[0]!), tense: 'past' }),
      action('predict', { subject: n('model', 'conditional'), object: trackedPixel(observed), tense: 'past' }),
      relate('so', action('reach', {subject: n('target','moving'), object: trackedPixel(observed), tense:'past'}),
        action('support', {subject: n('return','measured'),object: n('model','conditional')})));
  }
  return choiceRationale('reactive-target.response-hypotheses-and-contact-prerequisites.v1', projection?.why ?? list(cause,
    facts.kind !== 'sampled' && facts.routeLength !== null && action('reach', { subject: n('route', 'modeled'), object: facts.kind === 'grip' ? c('sprite', facts.beforePeers, 'remaining') : n(facts.routeGoal === 'probe' ? 'test' : 'contact'),
      extent: c('command', facts.routeLength), tense: 'may' }),
    facts.beforeDistance !== null && facts.afterDistance !== null && facts.beforeDistance !== facts.afterDistance
      && numericChange('cell', facts.beforeDistance, facts.afterDistance),
    !!facts.revision && !facts.objection && relate('so', action('contradict', { subject: n('return', 'earlier'), object: n('response', 'predicted'), tense: 'past' }),
      action('revise', { subject: n('observation', 'current'), object: n('route', 'projected') })),
    facts.selectionScore !== null && facts.alternateScore !== null && compareTerms(c('score', facts.selectionScore, 'selected'),
      facts.selectionScore === facts.alternateScore ? 'equals' : 'is less than', c('score', facts.alternateScore, 'other')),
    facts.kind === 'sampled' && action('combine', { subject: n('score'), object: pair(noun('length', { of: n('route') }),
      noun('cost', { of: pair(n('hypothesis'), n('test', 'repeated')) })) }),
    !!facts.milestone && action('prepare', { subject: n('movement', 'selected'), object: n(facts.milestone === 'release' ? 'release' : facts.milestone === 'pickup' ? 'pickup' : 'contact', 'next') }),
    facts.rejected > 0 && action('exclude', { subject: n('search'), object: c('forecast', facts.rejected, 'failed') })), facts,
    [...evidence, ...(facts.previousEdge ? [facts.previousEdge] : []), ...(facts.revision ? [facts.revision] : [])], projection ? {expected:projection.expected} : {});
}

export function mergeDemandChoice(facts: {
  variant: 'single' | 'split' | 'protect' | 'contact' | 'mixed' | 'joint'; intent: string; criterion: string;
  recipeKnown: boolean; recipeInduced: boolean; matchingDemand: boolean; compatibleInputs: boolean;
  gap: number | null; reach: number | null; beforeClearance: number | null; projectedClearance: number | null;
  reserved: number; excluded: number; requested: number; available: number; affected: number; totalPieces: number;
  completeIn: number | null; selectedCost: number | null; alternateCost: number | null;
  before: unknown; projected: unknown; selection: unknown; recipe: unknown; demand: unknown;
}, evidence: readonly string[]) {
  const selection = facts.selection && typeof facts.selection === 'object' ? facts.selection as Readonly<Record<string, unknown>> : {};
  const recipe = facts.recipe && typeof facts.recipe === 'object' ? facts.recipe as Readonly<Record<string, unknown>> : {};
  const demand = facts.demand && typeof facts.demand === 'object' ? facts.demand as Readonly<Record<string, unknown>> : {};
  const recipeMatchesDemand = typeof recipe.output === 'number' && typeof recipe.outputSide === 'number'
    && recipe.output === demand.color && recipe.outputSide === demand.side;
  if (facts.variant === 'protect' && facts.intent === 'divert' && facts.criterion === 'maximum_clearance'
    && facts.beforeClearance !== null && facts.projectedClearance !== null
    && Number.isFinite(facts.beforeClearance) && Number.isFinite(facts.projectedClearance)
    && facts.projectedClearance > Math.max(0, facts.beforeClearance)) {
    // With several moving pieces the baseline is the *planned* click, not a measurement.
    // With one piece it is the current distance. Never rank by the rounded figures.
    const reserved = facts.reserved > 0;
    const between = pair(noun('piece', { modifier: 'moving', ...(reserved ? { plural: true } : {}) }),
      n('material', reserved ? 'reserved' : 'required'));
    const from = Number(facts.beforeClearance.toFixed(1)), to = Number(facts.projectedClearance.toFixed(1));
    const showValues = from < to && to > 0 && (from > 0 || facts.beforeClearance <= 0);
    const click = noun('click', { article: 'this' });
    const why = list(
      reserved && action('require', { subject: n('request', 'remaining'), object: c('piece', facts.reserved, 'reserved') }),
      showValues && reserved && action('leave', { subject: n('click', 'planned'), tense: 'would',
        object: from <= 0 ? noun('clearance', { article: 'no' }) : noun('gap', { article: 'a', of: c('pixel', from) }),
        destination: { preposition: 'between', term: between } }),
      !showValues && action('increase', { subject: click, tense: 'should', object: n('gap'),
        destination: { preposition: 'between', term: between } }),
      showValues && !reserved && action('pull', { subject: click, tense: 'should', object: n('piece', 'moving'),
        manner: 'away', origin: n('material', 'required') }),
      showValues && action('increase', { subject: reserved ? click : n('clearance'), tense: 'should',
        ...(reserved ? { object: n('clearance') } : { origin: c('pixel', from) }),
        destination: { preposition: 'to', term: c('pixel', to) } }));
    return choiceRationale('merge-for-demand.material-compatibility-and-preservation.v1', why, facts, evidence);
  }
  let cause: Clause;
  if (facts.variant === 'protect') cause = list(
    facts.reserved > 0 && action('require', { subject: n('request', 'remaining'), object: c('piece', facts.reserved, 'reserved') }),
    relate('because', action('preserve', { subject: n('click', 'selected'), object: n('stock') }),
      facts.projectedClearance === null ? action('have', { subject: n('stock'), object: n('material', 'surplus') })
        : facts.beforeClearance === null ? action('predict', { subject: n('model'), object: c('pixel', facts.projectedClearance),
          destination: { preposition: 'between', term: pair(n('sprite', 'autonomous'), n('material', 'reserved')) } })
          : numericChange('pixel', facts.beforeClearance, facts.projectedClearance)));
  else if (facts.variant === 'joint' || facts.variant === 'contact' && facts.intent === 'deliver') cause = list(
    action('match', { subject: c('piece', facts.totalPieces), object: n('request', 'visible') }),
    facts.affected === 0 ? action('leave', { subject: n('click'), object: n('piece', 'autonomous'),
      destination: { preposition: 'beyond', term: n('radius', 'measured') } })
      : action('pull', { subject: n('click', 'modeled'), object: count('piece', facts.affected, facts.totalPieces) }),
    facts.completeIn === null ? action('minimize', { subject: n('search'), object: pair(noun('distance', { of: n('receiver') }), noun('length', { of: n('route') })) })
      : action('occupy', { subject: c('piece', facts.totalPieces, 'modeled'), object: n('receiver', 'assigned'),
        destination: { preposition: 'on', term: n('return', 'same') }, extent: c('click', facts.completeIn), tense: 'may' }));
  else if (facts.intent === 'advance') cause = relate('while',
    action('advance', { subject: n('piece', 'autonomous'), destination: { preposition: 'toward', term: n('material', 'required') }, tense: 'may' }),
    action('avoid', { subject: n('click'), object: noun('radius', { of: c('piece', 2) }) }));
  else if (facts.variant === 'contact' || facts.intent === 'redirect_contact') cause = relate('so',
    action('differ', { subject: noun('rank', { of: n('square', 'available') }), destination: { preposition: 'from', term: noun('rank', { of: n('request') }) } }),
    check(action('change', { subject: n('contact'), object: noun('rank', { of: n('square') }) })));
  else if (facts.intent === 'merge' || facts.intent === 'produce_square' || facts.intent === 'produce_glyph') cause = list(
    facts.intent === 'produce_glyph' ? action('lack', { subject: n('stock'), object: n('shape', 'required') })
      : facts.compatibleInputs && action('match', { subject: c('piece', 2), object: pair(n('color'), n('size')) }),
    facts.recipeKnown ? relate('so', action('produce', { subject: n('effect', 'earlier'), object: n('material', recipeMatchesDemand ? 'required' : 'next'), tense: 'past' }),
      action(recipeMatchesDemand ? 'supply' : 'prepare', { subject: n('recipe', 'measured'), object: n('request', 'remaining'), tense: 'can' }))
      : check(action('produce', { subject: n('pair', 'matching'), object: n('material', 'next') })),
    typeof selection.selectedRank === 'number' && typeof selection.demandRank === 'number'
      && selection.selectedRank < selection.demandRank && compareTerms(c('rank', selection.selectedRank, 'selected'), 'is less than', c('rank', selection.demandRank, 'required')),
    facts.recipeInduced && action('repeat', { subject: n('recipe', 'measured'), object: pair(noun('change', { of: n('rank') }), noun('change', { of: n('size') })) }),
    facts.gap !== null && facts.reach !== null && compareTerms(c('pixel', facts.gap), 'is at most', c('pixel', facts.reach)));
  else if (facts.intent === 'approach' || facts.intent === 'gather_pair') cause = relate('because',
    action('prepare', { subject: n('movement'), object: noun('test', { of: n('pair', 'matching') }) }),
    facts.gap !== null && facts.reach !== null && facts.gap > facts.reach
      ? compareTerms(c('pixel', facts.gap), 'exceeds', c('pixel', facts.reach))
      : action('lack', { subject: c('piece', 2, 'matching'), object: n('click', 'shared') }));
  else cause = relate('so', action('match', { subject: n('piece', 'selected'), object: facts.intent === 'deliver_glyph' ? noun('shape', { of: n('request') }) : pair(noun('color', { of: n('request') }), noun('size', { of: n('request') })) }),
    action('prepare', { subject: n('click'), object: n('delivery') }));
  const rank = facts.criterion === 'nearest_assignment' || facts.criterion === 'distance_order_preserve_supply' || facts.criterion === 'rank_then_gap'
    ? action('minimize', { subject: n(facts.intent === 'deliver' ? 'assignment' : 'pair', 'selected'), object: n('distance'),
      destination: { preposition: 'among', term: n(facts.intent === 'deliver' ? 'assignment' : 'pair', 'eligible') } })
    : facts.criterion === 'stock_order_farthest_click' ? action('rank', { subject: n('order', 'observed'), object: n('piece', 'matching'), state: 'first' })
      : facts.criterion === 'isolated_closest_click' ? action('minimize', { subject: n('click', 'selected'), object: n('distance'),
        destination: { preposition: 'to', term: n('destination', 'planned') } }) : null;
  return choiceRationale('merge-for-demand.material-compatibility-and-preservation.v1', list(cause,
    facts.criterion === 'rank_then_gap' && action('rank', { subject: n('search'), object: n('rank', 'highest'), state: 'first',
      destination: { preposition: 'among', term: n('inputValue', 'eligible') } }),
    facts.criterion === 'maximum_clearance' && action('rank', { subject: n('search'), object: n('clearance', 'highest'), state: 'first' }), rank,
    facts.variant !== 'protect' && facts.reserved > 0 && action('preserve', { subject: n('choice', 'selected'), object: c('piece', facts.reserved, 'reserved') }),
    facts.excluded > 0 && action('exclude', { subject: n('radius', 'modeled'), object: c('piece', facts.excluded, 'other') }),
    facts.selectedCost !== null && facts.alternateCost !== null && compareTerms(c('score', facts.selectedCost, 'selected'),
      facts.selectedCost === facts.alternateCost ? 'equals' : 'is less than', c('score', facts.alternateCost, 'other'))), facts, evidence);
}
