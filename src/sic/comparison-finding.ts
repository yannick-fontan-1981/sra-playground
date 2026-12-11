import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { observeFinalInputReaction } from './completion-evidence.ts';
import { action, color, count, input, noun, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

/** Only the current return can distinguish two trials or establish a visible change. */
export function comparisonFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards?: { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] }): Clause | undefined {
  const key = choice.criterion;
  if (key !== 'prepared.comparison_control' && key !== 'cavity-access.measured-stop-or-contrasting-control.v1') return;
  const check = receipt.nativeCheck, data = check?.observationFacts, captured = choice.capturedAt;
  if (!check?.observationRef || !captured?.observationRef || check.observationRef === captured.observationRef
    || captured.sequence !== receipt.sequence - 1 || captured.level !== receipt.fromLevel || receipt.restart || receipt.gameOver) return;
  const command = 'ACTION' + receipt.command, facts = choice.facts;
  const bound = data && data.beforeRef === captured.observationRef && data.afterRef === check.observationRef;
  if (key === 'prepared.comparison_control') {
    if (!bound || won || data.schema !== 'sic.preparation-contrast.v1' || data.outcome !== 'differential'
      || check.family !== 'sic_test_prepared_effects' || check.experimentVerdict !== 'supported'
      || facts.phase !== 'control' || facts.b !== command || command !== data.probe || facts.a !== data.preparation
      || typeof facts.a !== 'string' || !/^ACTION[1-5]$/.test(facts.a) || !/^ACTION[1-5]$/.test(command)
      || facts.a === command) return;
    const first = input(Number(facts.a.slice(6))), second = input(receipt.command);
    return action('differ', { subject: noun('effect', { of: second }), tense: 'past',
      object: noun('effect', { modifier: 'recorded', of: second }), destination: { preposition: 'after', term: first } });
  }
  if (!boards?.before.length || !boards.before[0]?.length || check.family !== 'sic_cavity_access'
    || facts.command !== command || facts.strategy !== 'compare_access_to_slot') return;
  const { before, after, frames } = boards;
  if (won) {
    if (!frames?.length || receipt.toLevel === receipt.fromLevel) return;
    const reaction = observeFinalInputReaction(before, frames, { settledNext: after });
    if (!reaction || !('exchange' in reaction) || !Array.isArray(reaction.exchange)) return;
    const frame = reference('frame', reaction.resolutionCompletion.frameIndex + 1);
    return sentences(...reaction.exchange.map(({ from, to, size }) => action('become', {
      subject: { ...count('pixel', size), ink: from }, object: color(to), tense: 'past',
      destination: { preposition: 'in', term: frame } })),
      action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }),
      action('remain', { subject: noun('winningCondition'), state: 'unknown' }));
  }
  if (!bound || data.schema !== 'sic.opening-comparison.v1' || data.command !== command || typeof data.repeated !== 'boolean'
    || typeof data.sameBoard !== 'boolean' || check.experimentVerdict !== 'undecided' || receipt.fromLevel !== receipt.toLevel) return;
  const openings = facts.openings;
  if (!Array.isArray(openings) || !openings.length || openings.length !== facts.slots
    || before.length !== after.length || before.some((row, y) => row.length !== after[y]?.length)) return;
  const changed = [];
  const sites = new Set<string>();
  for (const box of openings) {
    if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isSafeInteger)) return;
    const [l,t,r,b] = box;
    if (l < 0 || t < 0 || l > r || t > b || b >= before.length || r >= before[0]!.length) return;
    // Two opposing pairs may nominate the same visible rectangle.
    const id = box.join(',');
    if (sites.has(id)) continue;
    sites.add(id);
    if (before.slice(t, b + 1).some((row, y) => row.slice(l, r + 1).some((v, x) => v !== after[t+y]![l+x]))) changed.push(box);
  }
  const same = (grid: NativeRows) => grid.length === after.length && grid.every((row,y) =>
    row.length === after[y]!.length && row.every((ink,x) => after[y]![x] === ink));
  if (same(before) !== data.sameBoard || changed.length === sites.size) return;
  // A single public frame equal to the settled board cannot establish the
  // path of a piece. Never substitute the settled image for missing frames.
  const single = frames?.length === 1 && same(frames[0]!);
  if ((!data.repeated || data.sameBoard) && !single) return;
  if (!changed.length && !(data.sameBoard && data.repeated)) return;
  const findings: Clause[] = [];
  if (changed.length) {
    findings.push(action('change', { subject: count('opening', changed.length, undefined, 'candidate'),
      object: noun('appearance', { article:changed.length === 1 ? 'its' : 'their' }), tense: 'past' }));
    findings.push(action('include', { subject: noun('change', { plural:true }), tense:'past',
      object: termList(...changed.slice(0,2).map(([l,t,r,b]) =>
        noun('opening', { location: site(Math.floor((l+r)/2)+1,Math.floor((t+b)/2)+1,'pixel') }))) }));
  }
  findings.push(action('stay', { subject: count('opening', sites.size - changed.length, undefined, 'candidate'), state:'unchanged', tense:'past' }));
  if (data.repeated) findings.push(action('match', { subject: noun('board', { modifier:'settled' }),
    object: noun('arrangement', { modifier:'earlier', article:'a' }), tense:'past' }));
  const entry = noun('entry', { of: noun('piece', { article:'a' }) });
  findings.push(single ? action('confirm', { subject: noun('frame', { modifier:'single' }), object: entry, tense:'past', negative:true })
    : action('remain', { subject: entry, state:'unconfirmed' }));
  return sentences(...findings);
}
