import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { bridgeTerms } from './choice-bridge-carry.ts';
import { observeFieldCarryCompletion, readBridgeFrame, type FieldCarryPlan } from './observed-field-carry.ts';
import { action, noun, reference, sentences, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };

// A one-frame transition confirms a score, not the predicted final contact.
// Retain the location from the question as a prediction only.
function unseenContact(choice: CapturedChoiceRationale, receipt: DirectionalReturn, complete: Clause) {
  const { step, terminal, walk } = choice.facts as {
    step?: { op: string; to: number }; terminal?: { op: string }; walk?: { command: string };
  };
  const command = choice.criterion === 'travel.reach_mark_before_contact' ? walk?.command
    : choice.criterion === 'prepared.test_terminal_contact' ? terminal?.op
    : choice.criterion === 'prepared.reuse_witnessed_access' && step?.to === choice.facts.target ? step?.op : undefined;
  if (command !== 'ACTION' + receipt.command) return;
  const expected = choice.expected;
  const question = expected?.kind === 'sentences' ? expected.clauses[0] : expected;
  if (question?.kind !== 'test') return;
  const arrival = question.prediction.kind === 'link' ? question.prediction.lead : question.prediction;
  if (arrival.kind !== 'action' || arrival.verb !== 'reach' || arrival.object?.kind !== 'noun'
    || arrival.object.location?.kind !== 'site') return;
  return sentences(complete, action('show', { subject: noun('frame', { modifier: 'returned' }),
    object: reference('level', receipt.toLevel) }), action('remain', {
    subject: noun('contact', { modifier: 'projected', location: arrival.object.location }), state: 'unconfirmed' }));
}

export function completionReading(choice: CapturedChoiceRationale, r: DirectionalReturn, complete: Clause, boards?: Boards) {
  const pre = choice.capturedAt, check = r.nativeCheck, frames = boards?.frames;
  if (!boards || !frames?.length || !boards.before[0]?.length || frames.length !== r.frameCount
    || pre.level !== r.fromLevel || pre.sequence + 1 !== r.sequence || !r.sessionId || r.gameOver || r.restart
    || check?.reason !== 'official_boundary' || check.matched !== true || !check.boardFingerprint || !choice.expected
    || JSON.stringify(boards.after) !== JSON.stringify(frames.at(-1))) return;
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(pre.observationRef);
  if (!revision || !pre.observationRef.startsWith(r.sessionId + ':epoch:' + pre.level + ':revision:')
    || check.observationRef !== r.sessionId + ':epoch:' + r.toLevel + ':revision:' + (Number(revision[1]) + 1)
      + ':frame:' + check.boardFingerprint) return;
  if (frames.length === 1 && r.toLevel === r.fromLevel + 1 && firstSceneChange(boards.before, frames) === 0)
    return unseenContact(choice, r, complete);
  if (!choice.criterion.startsWith('carry.') || check.family !== 'sic_public_input_exploration') return;
  const { before, pathReader: memory, grid, marks, direction, step, index, exit, composition } = choice.facts as unknown as {
    before: FieldCarryPlan['start']; pathReader: FieldCarryPlan['memory']; grid: Parameters<typeof bridgeTerms>[0];
    step: FieldCarryPlan['steps'][number]; marks: FieldCarryPlan['marks']; direction: FieldCarryPlan['memory']['controls'][string];
    index: number; exit: string; composition?: FieldCarryPlan['composition'];
  };
  if (index !== pre.stepIndex || !memory?.profile || !memory.witness || !choice.evidence.includes(memory.witness)
    || !direction?.ref || !choice.evidence.includes(direction.ref) || !marks || !before?.actor || !exit
    || step?.action?.action_ref !== 'ACTION' + r.command || step.after?.actor !== exit
    || grid?.pitch !== 3 || grid.phase?.length !== 2 || !grid.phase.every((x,i) => Number.isInteger(x)
      && x >= 0 && x < grid.pitch && x === memory.profile.phase?.[i])
    || !Number.isSafeInteger(memory.profile.radius) || memory.profile.radius < 1 || memory.profile.radius > 4
    || readBridgeFrame(boards.before, memory, marks)?.pose.actor !== before.actor) return;

  // Reuse the native exit reader. It checks the old board and stops at the
  // first scene change. The next level cannot witness an arrival here.
  const witness = observeFieldCarryCompletion({ memory, marks, steps: [step] }, 0, boards.before, frames);
  if (!witness) return;
  const { actor, at } = bridgeTerms(grid), { frameIndex } = witness.resolutionCompletion;
  const result = [action('reach', { subject: actor, object: noun('exit', { location: at(exit) }),
    destination: { preposition: 'in', term: reference('frame', frameIndex + 1) }, tense: 'past' })];
  // A joint prediction is not a second arrival. Report only the exposed
  // motif, and only when every pixel at the new site agrees in this frame.
  if (composition?.signatures?.length === 1 && step.after.bodies?.length === 1) {
    const target = step.after.bodies[0]!, [x, y] = target.split(',').map(Number) as [number, number];
    const pattern = composition.signatures[0]!.split(',').map(Number);
    const matches = (rows: NativeRows) => pattern.every((value, i) =>
      rows[y + Math.floor(i / grid.pitch)]?.[x + i % grid.pitch] === value);
    if (pattern.length === grid.pitch ** 2 && !matches(boards.before) && matches(frames[frameIndex]!))
      result.push(action('show', { subject: reference('frame', frameIndex + 1), object: noun('pattern', { modifier: 'tracked' }),
        location: at(target) }));
  }
  return sentences(...result, complete);
}
