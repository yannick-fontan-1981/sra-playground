import type { NativeBoardFocus, NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';

type RoomFacts = { readonly box: NativeBox; readonly position: NativePoint; readonly destination: NativePoint | null };
type SceneFacts = { readonly rooms: readonly RoomFacts[]; readonly settings: readonly {
  readonly switchBox: NativeBox; readonly samples: readonly [NativeBox, NativeBox];
}[] };
type FrameFact = { readonly room: number; readonly point: NativePoint };

/** Description-only memory. No field participates in recognition or planning. */
export interface SharedRelationClarityMemory {
  readonly previousDecision: { readonly observationRef: string; readonly frames: readonly FrameFact[] };
  readonly unaccepted?: { readonly observationRef: string; readonly targets: number };
}

export interface SharedRelationClarityContext {
  readonly frames: readonly FrameFact[];
  /** Same known frame identities as the last full but unaccepted return. */
  readonly reopened?: { readonly decisionRef: string; readonly currentRef: string; readonly filled: readonly FrameFact[] };
  readonly frameChange?: {
    readonly beforeRef: string;
    readonly afterRef: string;
    readonly before: readonly FrameFact[];
    readonly added: readonly FrameFact[];
  };
  readonly unaccepted?: { readonly observationRef: string; readonly targets: number };
}

const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const framesIn = (scene: Pick<SceneFacts, 'rooms'>): FrameFact[] => scene.rooms.flatMap((room, index) =>
  room.destination ? [{ room: index, point: [...room.destination] as NativePoint }] : []);

/** Compare the exact destinations already consumed by nextSetting. A frame is
 * additional only if its room had no destination at the preceding decision. */
export function sharedRelationClarityContext(scene: Pick<SceneFacts, 'rooms'>, observationRef: string,
  memory?: SharedRelationClarityMemory): SharedRelationClarityContext {
  const frames = framesIn(scene), previous = memory?.previousDecision;
  const consistent = previous?.frames.every(frame => frames.some(now => now.room === frame.room && same(now.point, frame.point)));
  const added = consistent ? frames.filter(frame => !previous!.frames.some(old => old.room === frame.room)) : [];
  const revision = (ref?: string) => ref && /^(.+:epoch:\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
  const past = revision(previous?.observationRef), full = revision(memory?.unaccepted?.observationRef), now = revision(observationRef);
  // A later recognition of an additional frame is a different case. Never infer
  // a restored target from an old frame count alone, even on the same level.
  const reopened = previous && consistent && !added.length && frames.length === memory?.unaccepted?.targets
    && past && full && now && past[1] === full[1] && full[1] === now[1]
    && Number(full[2]) === Number(past[2]) + 1 && Number(now[2]) > Number(full[2])
    && frames.some(frame => !same(scene.rooms[frame.room]!.position, frame.point));
  return structuredClone({ frames,
    ...(reopened ? { reopened: { decisionRef: previous.observationRef, currentRef: observationRef, filled: previous.frames } } : {}),
    ...(previous && added.length ? { frameChange: { beforeRef: previous.observationRef, afterRef: observationRef,
      before: previous.frames, added } } : {}),
    ...(memory?.unaccepted ? { unaccepted: memory.unaccepted } : {}),
  });
}

/** Called only after a same-level return. The fact is occupancy of the frames
 * used by this decision; it never upgrades that occupancy to official success. */
export function rememberSharedRelationClarity(scene: Pick<SceneFacts, 'rooms'>, result: Pick<SceneFacts, 'rooms'> | null,
  beforeRef: string, afterRef: string, matched: boolean, context?: SharedRelationClarityContext): SharedRelationClarityMemory {
  const frames = framesIn(scene);
  const filled = matched && !!result && frames.length > 0
    && frames.every(frame => result.rooms[frame.room] && same(result.rooms[frame.room]!.position, frame.point));
  const unaccepted = filled ? { observationRef: afterRef, targets: frames.length } : context?.unaccepted;
  return structuredClone({ previousDecision: { observationRef: beforeRef, frames }, ...(unaccepted ? { unaccepted } : {}) });
}

/** Show the selected samples and every room needed to verify the projection
 * and the claimed occupancy. Returned sample positions can expand the panel
 * crop without changing the decision or the observation verdict. */
export function sharedRelationBoardFocus(scene: SceneFacts, selected: number, expected: readonly NativePoint[],
  result?: SceneFacts | null): NativeBoardFocus[] {
  const control = scene.settings[selected];
  if (!control) return [];
  const samples = [...control.samples, ...(result?.settings[selected]?.samples ?? [])];
  const relevant = scene.rooms.filter((room, index) => room.destination || (expected[index] && !same(room.position, expected[index]!)));
  return [
    { label: 'Selected control and its color samples', box: encloseReturnRegions(control.switchBox, samples) },
    ...(relevant.length ? [{ label: 'Pieces and known frames',
      box: encloseReturnRegions(relevant[0]!.box, relevant.slice(1).map(room => room.box)) }] : []),
  ];
}
