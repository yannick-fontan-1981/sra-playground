// The coordinate system is learned from the same raster as the policy.
// A seam used for comparing two halves has no authority to turn the world.
import { VisualAxes } from './visual-axes.mjs';
import { observedCommandKey } from '../sic/observed-command-frontier.ts';
import {
  measureNativeObservation,
  publicFrameHash,
  ObservedInputDomain,
} from '../logos-engine/v6-native-observer.ts';

export class SharedFrame {
  constructor({ populated = false, progress = false, compartments = false, paired = false, limit = 250 } = {}) {
    this.axes = new VisualAxes({ populated, progress, compartments, paired });
    this.limit = limit;
  }

  boundary() {
    this.axes.boundary();
    this.map = undefined;
    this.reference = undefined;
  }

  prepare(b) {
    this.axes.prepare(b);
    const { ref, map } = this.axes;
    if (!ref || ref.splitOnly) return;
    this.map = map;
    this.reference ??= {
      evidence: ref.evidence,
      origin: map?.point([0, 0]) ?? [0, 0],
      directions: [1, 2, 3, 4].map((d) => map?.external(d) ?? d),
      provisional: ref.reverseX === undefined,
      ...(ref.ticks ? { marks: ref.ticks.length } : {}),
      ...(ref.support ? { credits: ref.support } : {}),
    };
  }

  // Recompute features and the legal domain in the new basis. Keeping the
  // old object positions while turning only the picture leaks a second basis.
  async local(b, deciding) {
    if (!this.map) return b;
    const { rows, o: menu } = this.map.board(b);
    const packet = {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      level: b.o.level_epoch,
      levels_completed: b.o.levels_completed,
      state: b.o.state,
      available_action_refs: menu.available_action_refs,
    };
    const o = await measureNativeObservation(packet, b.o.revision, 'isolated');
    return { rows, o, left: b.left, inputs: deciding ? new ObservedInputDomain(this.limit).candidates(o) : [],
      ...(b.film?{film:b.film.map(r=>this.map.board({...b,rows:r}).rows)}:{}),
      ...('canUndo' in b?{canUndo:b.canUndo,canReset:b.canReset}:{}) };
  }

  expose(b, vote) {
    if (!vote || !this.map) return vote;
    if (vote.host) return {...vote,source:b.o.observation_ref};
    const p = this.map.project({ command: vote.action, induction: vote.induction });
    const action = p.command;
    if (!b.o.available_action_refs.includes(action.action_ref)) throw Error('Projection outside public menu');
    const { evidence, origin, directions } = this.reference;
    return {
      ...vote,
      source: b.o.observation_ref,
      command: observedCommandKey(action),
      action,
      ...(vote.induction ? { induction: p.induction } : {}),
      ...(vote.simulation
        ? { simulation: { ...vote.simulation, axisEvidence: evidence, origin, directions } }
        : {}),
    };
  }
}

// Exactly one frame per trial. Even the last return of a level has to be
// read in the basis of the prediction that it discharges.
export function aligned(agent, options) {
  const frame = new SharedFrame(options);
  let pending = false;
  return {
    hostControls: agent.hostControls,
    modelReceipt: () => agent.modelReceipt?.(),
    receipt: () => agent.receipt?.(),
    report: () => agent.report?.(),
    boundary() {
      if (pending) throw Error('Cannot rotate before feedback');
      frame.boundary();
      agent.boundary();
    },
    async decide(b) {
      if (pending) throw Error('Missing frame feedback');
      frame.prepare(b);
      const local = await frame.local(b, true);
      const v = await agent.decide(local);
      if (!v) return;
      pending = true;
      return {
        ...frame.expose(b, v),
        reference: frame.reference,
        localSource: local.o.observation_ref,
      };
    },
    async feedback(b) {
      if (!pending) throw Error('No frame to verify');
      const outcome = await agent.feedback(await frame.local(b, false));
      pending = false;
      return outcome;
    },
  };
}
