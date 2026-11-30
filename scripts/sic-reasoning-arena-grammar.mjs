import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const ports = [0, 1];
const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const point = (x, y) => y * 20 + x;
const fork = [point(5, 7), point(5, 11)];
const bridge = [point(9, 7), point(9, 11)];
const start = point(4, 9);
const goal = point(13, 9);
const set = (bits, port) => bits | 1 << port;
const has = (bits, port) => Boolean(bits & 1 << port);
const none = Object.freeze({ due: 0, life: 0, open: false });
const stampDigest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Independent proof obligations. They have no dependency on the SIC vocabulary.
// A rule turns the observation of a trigger into a scheduled permission,
// possibly requiring or invalidating facts established by another rule.
const rule = (trigger, port, delay, life, requires = [], cancels = []) =>
  ({ trigger, port, delay, life, requires, cancels });

export function* reasoningPrograms() {
  for (const family of ['single', 'rival', 'serial', 'parallel', 'handoff', 'expiry']) {
    for (let delay = 1; delay <= 4; delay++) {
      for (let lag = 1; lag <= 3; lag++) for (const law of ports) {
        const other = 1 - law;
        const life = family === 'expiry' ? 4 + lag : 0;
        const first = rule(law, law, delay, life);
        const second = rule(other, other, delay + lag, 0);
        const clauses = {
          single: [first],
          rival: [rule(0, law, delay, 0, [], [other]), rule(1, other, delay + lag, 0, [], [law])],
          serial: [rule(other, other, delay + lag, 0, [law])],
          parallel: [first, second],
          handoff: [first, rule(other, other, delay + lag, 0, [law], [law])],
          expiry: [first, second],
        }[family];
        yield { family, law, clauses };
      }
    }
  }
}

export function programKey({ clauses }) {
  // Source and target names are fixed by their roles in the public action graph.
  return JSON.stringify([...clauses].sort((a, b) => a.trigger - b.trigger || a.port - b.port));
}

const floor = new Set();
for (let x = 4; x <= 12; x++) {
  floor.add(point(x, 7));
  floor.add(point(x, 11));
}
for (let y = 7; y <= 11; y++) {
  floor.add(point(4, y));
  floor.add(point(12, y));
}
floor.add(goal);

function begin() {
  return { at: start, seen: 0, gates: [none, none], used: null, done: false, dead: false };
}

function tick(gate) {
  if (gate.due > 0) return gate.due === 1 ? { ...gate, due: 0, open: true } : { ...gate, due: gate.due - 1 };
  if (gate.open && gate.life > 0) return gate.life === 1 ? none : { ...gate, life: gate.life - 1 };
  return gate;
}

export function transition(program, state, actionId, blockedPorts = []) {
  if (state.done || state.dead) return state;
  const [dx, dy] = directions[actionId - 1];
  const requested = state.at + dx + 20 * dy;
  const port = bridge.indexOf(requested);
  const at = floor.has(requested) && (port < 0 || state.gates[port].open) ? requested : state.at;
  const gates = state.gates.map(tick);
  let seen = state.seen;
  const trigger = fork.indexOf(at);
  if (trigger >= 0 && at !== state.at && !has(seen, trigger)) {
    for (const { trigger: source, port, delay, life, requires, cancels } of program.clauses) {
      if (trigger !== source || blockedPorts.includes(port) || !requires.every(prerequisite => has(seen, prerequisite))) continue;
      for (const cancelled of cancels) gates[cancelled] = none;
      gates[port] = { due: delay, life, open: delay === 0 };
    }
    seen = set(seen, trigger);
  }
  const standing = bridge.indexOf(at);
  return { at, seen, gates, used: standing >= 0 ? standing : state.used,
    done: at === goal, dead: standing >= 0 && !gates[standing].open };
}

export function shortest(program, blockedPorts = [], cap = 56, requiredExit = null) {
  const first = begin();
  const key = s => JSON.stringify([s.at, s.seen, s.gates, s.used]);
  const visited = new Set([key(first)]);
  const queue = [{ state: first, path: [] }];
  for (let i = 0; i < queue.length; i++) {
    const { state, path } = queue[i];
    if (state.done) {
      if (requiredExit === null || state.used === requiredExit) return { path, expanded: i };
      continue;
    }
    if (path.length >= cap) continue;
    for (const action of [1, 2, 3, 4]) {
      const next = transition(program, state, action, blockedPorts);
      const identity = key(next);
      if (next.dead || visited.has(identity)) continue;
      visited.add(identity);
      queue.push({ state: next, path: [...path, action] });
    }
  }
  return null;
}

function render(state, stage) {
  const frame = Array.from({ length: 64 }, () => Array(64).fill(4));
  const fill = (cell, stencil) => {
    const x = 2 + cell % 20 * 3, y = 2 + Math.floor(cell / 20) * 3;
    for (const [dy, row] of stencil.entries()) for (const [dx, color] of row.entries()) {
      if (color !== null) frame[y + dy][x + dx] = color;
    }
  };
  const square = color => Array.from({ length: 3 }, () => Array(3).fill(color));
  for (const cell of floor) fill(cell, square(3));
  for (const port of ports) {
    const accent = port === 0 ? 10 : 12;
    fill(bridge[port], square(9));
    fill(bridge[port], state.gates[port].open
      ? [[7, 7, 7], [7, accent, 7], [7, 7, 7]]
      : [[7, null, 7], [null, accent, null], [7, null, 7]]);
    fill(fork[port], [[3, 7, 3], [7, has(state.seen, port) ? 7 : accent, 7], [3, 7, 3]]);
  }
  fill(goal, square(11));
  for (let ordinal = 0; ordinal <= stage; ordinal++) fill(point(3 + ordinal, 5), square(5));
  fill(state.at, [[null, 8, null], [8, 8, 0], [null, 8, null]]);
  return frame;
}

export function playReasoningWorld(program) {
  const stages = program.stages ?? [program];
  const entry = () => ({ stage: 0, required: null, body: begin() });
  let state = entry();
  const history = [];
  const observe = () => {
    const frame = render(state.body, state.stage);
    return { gameCode: 'LAB1', frame, frames: [frame], state: state.body.done ? 'WIN' : state.body.dead ? 'GAME_OVER' : 'NOT_FINISHED',
      availableActionIds: [1, 2, 3, 4], canUndo: history.length > 0, canSelectLevel: true,
      level: 1, levelCount: 1, levelsCompleted: Number(state.body.done), defaultFps: 10 };
  };
  return {
    observe,
    step(id) {
      if (!state.body.done && !state.body.dead) {
        history.push(state);
        const { stage, required } = state;
        const body = transition(stages[stage], state.body, id, required === null ? [] : [1 - required]);
        state = body.done && stage + 1 < stages.length
          ? { stage: stage + 1, required: body.used ^ program.links[stage], body: begin() }
          : { ...state, body };
      }
      return observe();
    },
    undo() { state = history.pop() ?? state; return observe(); },
    reset() { state = entry(); history.length = 0; return observe(); },
  };
}

export function qualifyReasoningProgram(program) {
  const winning = shortest(program);
  if (!winning) return null;
  const alternatives = ports.map(port => shortest(program, [port])?.path.length ?? null);
  assert.equal(shortest(program, ports), null, 'Win bypasses the effects');
  let state = begin(), beforeOpening = null;
  const world = playReasoningWorld(program);
  const initial = stampDigest(world.observe().frame);
  let previous = initial;
  for (const [ordinal, action] of winning.path.entries()) {
    const next = transition(program, state, action);
    const shown = stampDigest(world.step(action).frame);
    if (!beforeOpening && next.gates.some((gate, port) => gate.open && !state.gates[port].open)) {
      assert.notEqual(shown, previous, 'Missed public effect');
      const opened = next.gates.findIndex((gate, port) => gate.open && !state.gates[port].open);
      assert.ok(state.gates[opened].due > 0, 'Effect was immediate');
      assert.equal(stampDigest(world.undo().frame), previous, 'Undo fails to restore the previous public facts');
      assert.equal(stampDigest(world.step(action).frame), shown, 'Redo fails to recover the scheduled effect');
      beforeOpening = { ordinal: ordinal + 1, opened, previous, shown };
    }
    previous = shown;
    state = next;
  }
  assert.equal(world.observe().levelsCompleted, 1);
  assert.equal(stampDigest(world.reset().frame), initial, 'Reset carried a later fact');
  const latest = Math.max(...program.clauses.map(clause => clause.delay));
  for (let tick = 0; tick <= latest; tick++)
    assert.equal(stampDigest(world.step(3).frame), initial, 'A pre-reset schedule still fires');
  assert.ok(beforeOpening);
  return { nominal: winning.path.length, alternatives, firstOpening: beforeOpening.ordinal,
    opened: beforeOpening.opened, initial, undoRestoresPending: true, resetClearsPermissions: true };
}

export function buildReasoningLibrary() {
  const seen = new Set();
  const library = [];
  for (const program of reasoningPrograms()) {
    const key = programKey(program);
    if (seen.has(key)) continue;
    seen.add(key);
    const certificate = qualifyReasoningProgram(program);
    if (!certificate) continue;
    const routes = ports.map(port => shortest(program, [1 - port], 56, port)?.path ?? null);
    const entryRoutes = ports.map(port => shortest(program, [], 56, port)?.path ?? null);
    library.push({ program, certificate, routes, entryRoutes });
  }
  return library;
}

// Before a changed link is consumed, the two worlds have exactly the same
// state. At the next room's initial state only the permitted exit differs.
// Compute the first *rendered* difference on the old route for both polarities.
export function restrictedObservationDifferences(library) {
  return library.map(({ program, routes }) => routes.map((route, exit) => {
    if (route === null) return null;
    let nominal = begin(), alternative = begin();
    for (const [i, action] of route.entries()) {
      nominal = transition(program, nominal, action, [1 - exit]);
      alternative = transition(program, alternative, action, [exit]);
      if (stampDigest(render(nominal, 0)) !== stampDigest(render(alternative, 0))) {
        assert.ok(!nominal.done && !alternative.done, 'Difference must precede the next room');
        return i + 1;
      }
    }
    throw new Error('A swapped permission has no public contrast on its certified route');
  }));
}

export function certifyCommonFeedback(chain, differences, budget) {
  let prefix = 0;
  let worst = chain.total;
  const cases = chain.links.map((_, slot) => {
    prefix += chain.costs[slot];
    const next = slot + 1;
    const local = differences[chain.stages[next]][chain.choices[next]];
    assert.ok(local > 0 && local < chain.costs[next]);
    const firstDifference = prefix + local;
    const operations = firstDifference + 1 + chain.contrastCosts[slot];
    worst = Math.max(worst, operations);
    return { firstDifference, operations };
  });
  assert.ok(cases.every((proof, i) => i === 0 || proof.firstDifference > cases[i - 1].firstDifference));
  return { cases, worst, admissible: worst <= budget };
}

// Independently execute the same public-only policy on all four worlds. The
// evaluator constructs the worlds; the policy only sees their observations.
export function verifyCommonFeedback(library, chain, certificate) {
  const stages = chain.stages.map(index => library[index].program);
  const pathFor = choices => chain.stages.flatMap((index, i) =>
    (i === 0 ? library[index].entryRoutes : library[index].routes)[choices[i]]);
  const nominal = pathFor(chain.choices);
  const nominalWorld = playReasoningWorld({ stages, links: chain.links });
  const initial = stampDigest(nominalWorld.observe().frame);
  const expected = nominal.map(action => stampDigest(nominalWorld.step(action).frame));
  const reactions = new Map(certificate.cases.map(({ firstDifference }, slot) =>
    [firstDifference, pathFor(chain.choices.map((exit, i) => i <= slot ? 1 - exit : exit))]));

  function runPolicy(world) {
    let observation = world.observe();
    assert.equal(stampDigest(observation.frame), initial);
    let operations = 0;
    for (const [i, action] of nominal.entries()) {
      observation = world.step(action);
      operations++;
      if (stampDigest(observation.frame) === expected[i]) continue;
      const reaction = reactions.get(i + 1);
      assert.ok(reaction, 'A public difference has no uniquely identified continuation');
      assert.equal(stampDigest(world.reset().frame), initial);
      operations++;
      for (const move of reaction) {
        observation = world.step(move);
        operations++;
      }
      break;
    }
    assert.equal(observation.levelsCompleted, 1);
    return operations;
  }

  const operations = [runPolicy(playReasoningWorld({ stages, links: chain.links }))];
  for (const slot of chain.links.keys()) {
    const links = chain.links.map((link, i) => i === slot ? 1 - link : link);
    operations.push(runPolicy(playReasoningWorld({ stages, links })));
  }
  assert.deepEqual(operations, [chain.total, ...certificate.cases.map(row => row.operations)]);
  return operations;
}

// Mixed-radix enumeration visits each ordered program and link word at most
// once when the stride is coprime with the size of the grammar.
export function* certifiedChains(library, count, budget) {
  const forks = library.flatMap(({ routes, entryRoutes }, index) => routes.every(Boolean) && entryRoutes.every(Boolean) ? [index] : []);
  const leaves = library.flatMap(({ routes }, index) => routes.filter(Boolean).length === 1 ? [index] : []);
  const capacity = forks.length ** 3 * leaves.length * 8;
  let a = capacity, b = 104729;
  while (b !== 0) [a, b] = [b, a % b];
  assert.ok(count <= capacity && a === 1);
  for (let ordinal = 0, retained = 0; ordinal < capacity && retained < count; ordinal++) {
    let code = ordinal * 104729 % capacity;
    const linkWord = code % 8;
    code = Math.floor(code / 8);
    const leaf = leaves[code % leaves.length];
    code = Math.floor(code / leaves.length);
    const stages = [];
    for (let i = 0; i < 3; i++) {
      stages.push(forks[code % forks.length]);
      code = Math.floor(code / forks.length);
    }
    stages.push(leaf);
    const links = [linkWord & 1, linkWord >> 1 & 1, linkWord >> 2 & 1];
    // Regress the required choice from the sole valid terminal route.
    // Flipping any single link invalidates that early choice.
    const choices = [0, 0, 0, Number(library[leaf].routes[1] !== null)];
    for (let i = 2; i >= 0; i--) choices[i] = choices[i + 1] ^ links[i];
    const costs = stages.map((index, i) => (i === 0 ? library[index].entryRoutes : library[index].routes)[choices[i]].length);
    const total = costs.reduce((sum, cost) => sum + cost, 0);
    let reversed = total;
    const contrastCosts = links.map((_, i) => {
      const { entryRoutes, routes } = library[stages[i]];
      reversed += (i === 0 ? entryRoutes : routes)[1 - choices[i]].length - costs[i];
      return reversed;
    });
    if (Math.max(total, ...contrastCosts) > budget) continue;
    retained++;
    yield { ordinal, stages, links, choices, costs, total, contrastCosts };
  }
}

export function verifyChain(library, chain) {
  const stages = chain.stages.map(index => library[index].program);
  const world = playReasoningWorld({ stages, links: chain.links });
  const initial = stampDigest(world.observe().frame);
  const pathFor = choices => chain.stages.flatMap((index, i) =>
    (i === 0 ? library[index].entryRoutes : library[index].routes)[choices[i]]);
  const path = pathFor(chain.choices);
  assert.equal(path.length, chain.total);
  let previous = initial;
  const nominalFrames = [];
  for (const [i, action] of path.entries()) {
    const after = stampDigest(world.step(action).frame);
    nominalFrames.push(after);
    if (i + 1 === chain.costs[0]) {
      assert.notEqual(after, previous);
      assert.equal(stampDigest(world.undo().frame), previous);
      assert.equal(stampDigest(world.step(action).frame), after);
    }
    previous = after;
  }
  assert.equal(world.observe().levelsCompleted, 1);
  assert.equal(stampDigest(world.reset().frame), initial);
  const feedback = [];
  for (const slot of chain.links.keys()) {
    const links = chain.links.map((link, i) => i === slot ? 1 - link : link);
    const rival = playReasoningWorld({ stages, links });
    assert.equal(stampDigest(rival.observe().frame), initial);
    let firstDifference = null;
    for (const [i, action] of path.entries()) {
      const visible = stampDigest(rival.step(action).frame);
      if (firstDifference === null && visible !== nominalFrames[i]) firstDifference = i + 1;
    }
    assert.equal(rival.observe().levelsCompleted, 0, 'The old proof survived a changed dependency');
    assert.ok(firstDifference > chain.costs.slice(0, slot + 1).reduce((sum, cost) => sum + cost, 0));
    const choices = chain.choices.map((port, i) => i <= slot ? 1 - port : port);
    rival.reset();
    const alternative = pathFor(choices);
    assert.equal(alternative.length, chain.contrastCosts[slot]);
    for (const action of alternative) rival.step(action);
    assert.equal(rival.observe().levelsCompleted, 1, 'The alternative proof does not discharge its goal');
    // This second execution branches on pixels, with no access to the hidden
    // relation. The policy knows the two models under test, not which is real.
    rival.reset();
    let operations = 0;
    for (const [i, action] of path.entries()) {
      operations++;
      if (stampDigest(rival.step(action).frame) === nominalFrames[i]) continue;
      rival.reset();
      operations++;
      for (const move of alternative) {
        rival.step(move);
        operations++;
      }
      break;
    }
    assert.equal(rival.observe().levelsCompleted, 1);
    assert.equal(operations, firstDifference + 1 + alternative.length);
    feedback.push({ firstDifference,
      probeThenResetOperations: Math.max(path.length, operations) });
  }
  return { initial, changedLinks: 3, undoRestoresScope: true, resetClearsPermissions: true, feedback };
}
