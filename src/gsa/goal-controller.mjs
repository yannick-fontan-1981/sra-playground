import { LocalPlanner, experiences } from './local-planner.mjs';
import { ProgramPolicy } from './program-transfer.mjs';
// A single decision interface for an unseen goal and a locally witnessed one.
export class GoalController {
  constructor(history, root, programs, arm = 'guarded') {
    const known = history.some((r) => r.pass);
    this.local = known
      ? new LocalPlanner(
          experiences(history, root),
          arm === 'guarded'
            ? 'guarded'
            : arm === 'hybrid'
              ? 'revise'
              : arm === 'mechanical'
                ? 'graph'
                : 'novelGraph',
        )
      : null;
    this.motion = new ProgramPolicy([], 'momentum');
    this.remote = arm === 'hybrid' && !known ? new ProgramPolicy(programs, 'free') : null;
  }
  decide(path, state, legal, scored, baseline, events) {
    if (this.local) return { ...this.local.decide(path, state, legal, 8 - path.length, baseline), baseline };
    const motion = this.motion.decide(path, state, legal, scored, baseline, events);
    if (!this.remote) return motion;
    // Keep productive translations. When a plan is interrupted, rebind its
    // preconditions against the actual history instead of blindly resuming.
    if (motion.kind === 'momentum') {
      this.remote.active = null;
      return motion;
    }
    if (
      this.remote.active ||
      events.some((e) => e.state === state) ||
      !scored.find((r) => r.i === baseline).volume
    )
      return this.remote.decide(path, state, legal, scored, baseline, events);
    return motion;
  }
  observe(now, next, e, events) {
    if (this.local) {
      this.local.observe({
        ...e,
        valid: true,
        decision: e.evidence ?? { kind: 'opening' },
        path: events.slice(0, -1).map((t) => t.i),
      });
      return;
    }
    this.motion.observe(now, next, e);
    this.remote?.observe(now, next, e);
  }
}
