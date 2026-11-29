/**
 * Causal P14 laboratory environment. Hidden process state stays in the harness.
 * The subject receives only agentInput(), command receipts and dated frames.
 * No dependency on the learner, its hypothesis simulator, or the oracle.
 */

const clone = value => structuredClone(value);
const effective = world => world.effectControl ?? 0;

function realGate(world, state) {
  if (world.kind === 'periodic') return (state.time + world.phase) % world.period < world.width ? 1 : 0;
  if (world.kind === 'held') return state.controllers[effective(world)] === 1 && state.heldSince !== null
    && state.time - state.heldSince >= world.delay ? 1 : 0;
  if (world.kind === 'expiry') return state.expiresAt !== null && state.time < state.expiresAt ? 1 : 0;
  if (world.kind === 'queue') return state.queueOutput;
  return state.latched ? 1 : 0;
}

function stage(world, state) {
  if (world.kind !== 'stages' || state.triggeredAt === null) return 0;
  const elapsed = state.time - state.triggeredAt;
  if (elapsed >= world.delay - 1) return 2;
  return elapsed >= 1 ? 1 : 0;
}

export function initialState(spec, worldIndex = 0) {
  if (!Number.isInteger(worldIndex) || !spec.worlds[worldIndex]) throw new Error('Invalid causal world index');
  return { world: worldIndex, time: 0, actions: 0, controllers: [0, 0], prepared: 0,
    status: 'RUNNING', score: 0, triggeredAt: null, heldSince: null, expiresAt: null,
    latched: false, armed: false, queueOutput: 0, queue: [] };
}

export function publicFrame(spec, state, { inspect = false } = {}) {
  const world = spec.worlds[state.world];
  const visible = inspect || world.visibility !== 'masked'
    || (state.time + world.maskPhase) % world.maskPeriod === 0;
  return {
    ref: `t:${state.time}:c:${state.actions}`,
    time: state.time,
    controllers: Object.fromEntries(spec.public.controls.map((id, index) => [id, state.controllers[index]])),
    channels: { [spec.public.channels.gate]: visible ? realGate(world, state) : null,
      [spec.public.channels.stage]: stage(world, state) },
    prepared: state.prepared, status: state.status, score: state.score,
  };
}

/** This is the complete initial boundary visible to the subject. */
export function agentInput(spec, worldIndex = 0) {
  return { ...clone(spec.public), budget: clone(spec.budget),
    initialFrame: publicFrame(spec, initialState(spec, worldIndex)) };
}

function resetProcess(state) {
  state.controllers = [0, 0];
  state.triggeredAt = null;
  state.heldSince = null;
  state.expiresAt = null;
  state.latched = false;
  state.armed = false;
  state.queueOutput = 0;
  state.queue = [];
}

function beginCommand(spec, world, state, action) {
  if (action.kind === 'reset') {
    resetProcess(state);
    return;
  }
  // Consume only an arming which existed before this command. The activation
  // command cannot be mistaken for the subsequent command that causes its effect.
  if (world.kind === 'next-command' && state.armed
    && ['set', 'prepare', 'cross'].includes(action.kind)) {
    state.latched = true;
    state.armed = false;
  }
  if (action.kind !== 'set') return;
  const controller = spec.public.controls.indexOf(action.control);
  if (controller < 0 || ![0, 1].includes(action.value)) throw new Error('Malformed public set action');
  const previous = state.controllers[controller];
  state.controllers[controller] = action.value;
  if (world.kind === 'queue') {
    // Every set, even an unchanged pose, is a distinct FIFO request.
    state.queue.push({ controller, value: action.value, remaining: world.service[controller] });
    return;
  }
  if (controller !== effective(world)) return;
  const rising = previous === 0 && action.value === 1;
  if ((world.kind === 'delay' || world.kind === 'stages') && rising && state.triggeredAt === null) {
    state.triggeredAt = state.time;
  } else if (world.kind === 'held') {
    if (action.value === 0) state.heldSince = null;
    else if (rising) state.heldSince = state.time;
  } else if (world.kind === 'expiry') {
    if (action.value === 1) state.expiresAt = state.time + world.width;
  } else if (world.kind === 'next-command' && rising) {
    state.armed = true;
  }
}

function elapse(world, state) {
  state.time++;
  if ((world.kind === 'delay' || world.kind === 'stages') && state.triggeredAt !== null
    && state.time - state.triggeredAt >= world.delay) state.latched = true;
  if (world.kind === 'queue' && state.queue.length) {
    const first = state.queue[0];
    first.remaining--;
    if (first.remaining <= 0) {
      state.queueOutput = first.value;
      state.queue.shift();
    }
    // A following job is first serviced on the next tick, never this tick.
  }
}

/**
 * Execute one public command, returning every intermediate dated frame.
 * Every accepted command costs one action plus its entire declared tick duration.
 * Budget/terminal rejections have no effects and no charge.
 */
export function step(spec, before, actionId) {
  const action = spec.public.actions.find(value => value.id === actionId);
  if (!action) throw new Error(`Unknown public action ${actionId}`);
  if (!Number.isInteger(action.duration) || action.duration < 1) throw new Error('Action duration must be a positive integer');
  const reject = reason => ({ state: clone(before), frames: [],
    receipt: { action: actionId, kind: action.kind, start: before.time, end: before.time,
      accepted: false, reason } });
  if (before.status !== 'RUNNING') return reject('terminal');
  if (before.actions + 1 > spec.budget.actions || before.time + action.duration > spec.budget.ticks) return reject('budget');
  const state = clone(before), world = spec.worlds[state.world], frames = [];
  const start = state.time;
  state.actions++;
  beginCommand(spec, world, state, action);
  let failureAt = null;
  if (action.kind === 'cross' && (state.prepared < spec.public.prepareSteps || realGate(world, state) !== 1)) {
    failureAt = state.time;
    state.status = 'FAILED';
  }
  for (let tick = 0; tick < action.duration; tick++) {
    if (action.kind === 'cross' && failureAt === null && realGate(world, state) !== 1) {
      failureAt = state.time;
      state.status = 'FAILED';
    }
    elapse(world, state);
    if (action.kind === 'cross' && failureAt === null && realGate(world, state) !== 1) {
      failureAt = state.time;
      state.status = 'FAILED';
    }
    const finalTick = tick === action.duration - 1;
    if (finalTick && action.kind === 'prepare') state.prepared = Math.min(spec.public.prepareSteps, state.prepared + 1);
    if (finalTick && action.kind === 'cross' && failureAt === null) {
      state.status = 'CROSSED';
      state.score = 1;
    }
    frames.push(publicFrame(spec, state, { inspect: action.kind === 'inspect' }));
  }
  return { state, frames, receipt: { action: actionId, kind: action.kind, start, end: state.time,
    accepted: true, crossing: action.kind === 'cross'
      ? { attempted: true, success: state.status === 'CROSSED', failureAt } : null } };
}

export function replay(spec, actions, { world = 0 } = {}) {
  let state = initialState(spec, world);
  const initialFrame = publicFrame(spec, state), trace = [];
  for (const action of actions) {
    const result = step(spec, state, typeof action === 'string' ? action : action.action);
    trace.push({ receipt: result.receipt, frames: result.frames });
    state = result.state;
    if (!result.receipt.accepted || state.status !== 'RUNNING') break;
  }
  return { state, initialFrame, trace, crossed: state.status === 'CROSSED',
    actions: state.actions, ticks: state.time, simulatedWins: state.score, nativeWins: 0 };
}
