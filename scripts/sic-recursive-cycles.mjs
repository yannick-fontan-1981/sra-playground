import { composeObservedTimedAccess } from '../src/sic/observed-timed-access.ts';
import { inferControlledPulse, bindControlledPulse } from '../src/sic/temporal-evidence.ts';
import { seededDraw } from './p07-access/generator.mjs';
import { digest } from './sic-recursive-pilots.mjs';

function scenario(seed, index) {
  const draw = seededDraw((seed ^ Math.imul(index + 1, 0x85ebca6b)) >>> 0);
  return {
    id: `control-window-${seed}-${index}`, delay: 2 + draw(4), width: 2 + draw(5),
    start: 10 + draw(2000), separation: 11 + draw(149),
    controller: `control-${draw(10000)}`, keeper: `holder-${draw(10000)}`,
    family: index % 2 === 0 ? 'repeated-measurement' : 'reversed-control',
  };
}

function environment(spec, session, start) {
  let tick = start, position = 'bank', opens = Infinity;
  const inverted = spec.family === 'reversed-control';
  const before = { [spec.controller]: inverted, [spec.keeper]: !inverted };
  const controllers = { ...before };
  function read() {
    return { tick, ref: `${session}:${tick}`, reliable: true, controllers: { ...controllers },
      value: Number(controllers[spec.keeper] === before[spec.keeper] && tick >= opens && tick < opens + spec.width) };
  }
  function execute(command) {
    if (command === 'activate') {
      controllers[spec.controller] = !before[spec.controller];
      opens = tick + 1 + spec.delay;
    }
    if (command === 'release') controllers[spec.keeper] = !before[spec.keeper];
    const crossing = command === 'straight' || command === 'cross';
    const enteredOpen = read().value === 1;
    const duration = command === 'straight' ? spec.width : command === 'cross' ? spec.width - 1 : 1;
    const returns = Array.from({ length: duration }, () => { tick++; return read(); });
    if (command === 'approach' && position === 'bank') position = 'landing';
    if (crossing && enteredOpen && returns.every(sample => sample.value === 1)
      && position === (command === 'straight' ? 'bank' : 'landing')) position = 'exit';
    return returns;
  }
  return { read, execute, before, position: () => position };
}

function acquisitionTrials(spec) {
  const trials = [];
  const register = (tag, start, activate) => {
    const world = environment(spec, `${spec.id}:${tag}`, start);
    const frames = [world.read(), ...world.execute(activate ? 'activate' : 'wait')];
    for (let i = 0; i < spec.delay + spec.width; i++) frames.push(...world.execute('wait'));
    trials.push(frames);
  };
  register('experiment-a', spec.start, true);
  register('experiment-b', spec.start, true);
  register('control-a', spec.start, false);
  register('experiment-c', spec.start + spec.separation, true);
  register('control-b', spec.start + spec.separation, false);
  return trials;
}

export function acquisition(seed, index) {
  const spec = scenario(seed, index), trials = acquisitionTrials(spec), before = trials[0][0].controllers;
  const law = inferControlledPulse(trials, spec.controller, before);
  const withoutOneReturn = trials.map((trial, i) => i === 4 ? trial.filter((_, j) => j !== 2) : trial);
  const ablation = inferControlledPulse(withoutOneReturn, spec.controller, before) === undefined;
  const pass = law?.delay === spec.delay && law.width === spec.width && ablation;
  return { id: spec.id, family: spec.family, pass, ablation, law: pass ? law : null,
    observedDigest: digest(trials) };
}

export function composition(seed, index, prior) {
  const spec = scenario(seed, index);
  if (!prior?.pass || prior.id !== spec.id || digest(acquisitionTrials(spec)) !== prior.observedDigest)
    throw new Error('Composition requires a sealed acquisition for this case');
  const law = prior.law, world = environment(spec, `${spec.id}:new-world`, spec.start + spec.separation + 501);
  const returns = [world.read(), ...world.execute('activate')];
  const edges = [
    { command: 'straight', from: 'bank', to: 'exit', duration: spec.width, timed: true },
    { command: 'approach', from: 'bank', to: 'landing', duration: 1, timed: false },
    { command: 'cross', from: 'landing', to: 'exit', duration: spec.width - 1, timed: true },
  ];
  const controls = Object.fromEntries(['wait', 'approach', 'cross', 'straight'].map(command => [command, `preserved:${command}`]));
  function propose(history, preserves, commands, routes = edges) {
    const current = history.at(-1);
    return composeObservedTimedAccess({ observation: { tick: current.tick, ref: current.ref, remote: current.value,
      epoch: spec.id, selected: 'traveller', subjects: [], context: {}, reserve: 0 },
    position: world.position(), target: 'exit', wait: 'wait', enabled: Object.keys(controls), edges: routes,
    controlled: { law, returns: history, preserves },
    budget: { commands, states: 120, lastTick: returns[1].tick + law.delay + law.width - 1 } });
  }
  const changed = structuredClone(returns);
  changed[1].controllers[spec.keeper] = !changed[1].controllers[spec.keeper];
  const ablation = bindControlledPulse(law, changed) === undefined;
  // A crossing of the entire width cannot both start on an observed opening
  // and finish before closure. The same acquired pulse must reject this rival.
  const unsafeShortcut = propose(returns, controls, spec.delay + 2, [edges[0]]).step?.command ?? null;
  const actions = [];
  let reused = false, blocked = null;
  for (let left = spec.delay + 2; left > 0 && world.position() !== 'exit'; left--) {
    const { step, evidence } = propose(returns, controls, left);
    if (!step) { blocked = { tick: returns.at(-1).tick, open: returns.at(-1).value }; break; }
    reused ||= evidence.some(ref => law.evidence.includes(ref));
    actions.push(step.command);
    returns.push(...world.execute(step.command));
  }
  return { id: spec.id, family: spec.family, pass: world.position() === 'exit' && ablation && reused
      && actions.includes('approach') && unsafeShortcut === null,
    reused, ablation, actions, blocked, unsafeShortcut, acquisitionDigest: digest(prior) };
}
