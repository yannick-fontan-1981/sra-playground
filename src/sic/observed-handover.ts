import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { gatePhase, type GateMark, type GateShape } from './observed-gate-phase.ts';
import { assessHandover, extendHandover, type HandoverEvidence } from './inner-voice-handover.ts';
import { handoverObserved } from './inner-voice-passage.ts';
import type { RelayState } from './observed-relay-plan.ts';

type Change = { site: number; from: number; actor: number };
export type HandoverWatch = { change: Change; outputs: GateMark[]; evidence: HandoverEvidence };
type Sample = {
  shape: GateShape;
  before: string;
  after: string;
  prior: RelayState;
  actual: RelayState;
  first?: NativeRows;
  frames: readonly NativeRows[];
  last: NativeRows;
};
function observations(s: Sample, gates: GateMark[]) {
  // Frame sequences in native returns commonly include the terminal image.
  // Remove it only after checking the complete board.
  const end = s.frames.at(-1);
  const phases =
    end &&
    (end === s.last ||
      (end.length === s.last.length &&
        end.every((row, i) => row.length === s.last[i]!.length && row.every((c, j) => c === s.last[i]![j]))))
      ? s.frames.slice(0, -1)
      : s.frames;
  return gates.map((g) => {
    const read = (rows: NativeRows) => gatePhase(s.shape, g, rows) ?? null;
    return {
      id: String(g.cell),
      initial: s.first ? read(s.first) : null,
      during: phases.map(read),
      final: read(s.last),
      entered: !s.prior.actors.includes(g.cell) && s.actual.actors.includes(g.cell),
    };
  });
}
export function startHandover(s: Sample, change: Change, outputs: GateMark[]): HandoverWatch | undefined {
  const { site, from, actor } = change;
  if (
    s.prior.actors[actor] !== site ||
    !s.prior.loads.includes(from) ||
    s.prior.loads.includes(site) ||
    !outputs.length ||
    outputs.some((g) => g.rim === g.accent || g.rim === s.shape.floor || g.accent === s.shape.floor)
  )
    return;
  const evidence = assessHandover({
    before: s.before,
    after: s.after,
    contact: String(site),
    occupant: 'actor/' + actor,
    substitute: 'load/' + from,
    replaced: handoverObserved([change], s.actual),
    outputs: observations(s, outputs),
  });
  if (evidence) return { change, outputs, evidence };
}
export function continueHandover(watch: HandoverWatch, s: Sample) {
  const { site } = watch.change;
  if (watch.evidence.labels.every((t) => t.use)) return false;
  return extendHandover(
    watch.evidence,
    s.before,
    s.after,
    s.prior.loads.includes(site),
    s.actual.loads.includes(site),
    observations(s, watch.outputs),
  );
}
