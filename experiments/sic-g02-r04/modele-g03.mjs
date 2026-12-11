// G03 preparation only. This finite information test never imports a game or solver.
// Running the file prints the checked certificate. No output goes to an agent.
function verifyModel() {
  const ensure = (ok, message) => { if (!ok) throw new Error(message); };
  const pairs = ['00', '01', '10', '11'];
  const actions = ['Q', 'B', ...pairs];
  const limit = 3;
  const models = {
    stable: ['L', 'R'], switched: ['R', 'L'],
    masked: ['?', 'R?'], otherView: ['?', 'RL'],
  };
  // World variables are private to the evaluator. The public history consists
  // solely of the chosen inputs, visible connections and returned signs.
  function read(world, action, drop) {
    const { model, pair, open } = world;
    const [q, b] = models[model];
    const initial = q === '?' ? '?' : 'L';
    const view = open ? (action === 'Q' ? q : b) : initial;
    const next = { model, pair, open: open || action === 'Q' };
    const links = next.open ? [q, b] : ['L', 'L'];
    const value = [...view].map(k => k === '?' || k === drop ? '?' : pair[k === 'L' ? 0 : 1]).join('');
    // A masked slot has the same visible connection as its clear counterpart.
    const wiring = links.join('/').replaceAll('?', 'L');
    return { next, observed: wiring + ':' + value };
  }

  function analyze(names, drop = null, horizon = limit) {
    let nodes = 0;
    const initial = names.flatMap(model => pairs.map(pair => ({ model, pair, open: false })));
    // All worlds indistinguishable to this point MUST take one common command.
    function partition(worlds, action) {
      const groups = new Map();
      for (const world of worlds) {
        const { next, observed } = read(world, action, drop);
        if (!groups.has(observed)) groups.set(observed, []);
        groups.get(observed).push(next);
      }
      return groups;
    }
    function tree(worlds, remaining) {
      if (++nodes > 12000) throw new Error('cutoff');
      const options = [];
      if (remaining > 0) for (const a of actions) {
        if (pairs.includes(a)) {
          // A wrong submission ends the episode. No learning by guessing.
          if (worlds.every(w => w.pair === a)) options.push(a);
        } else {
          const branches = [...partition(worlds, a).values()].map(group => tree(group, remaining - 1));
          if (branches.every(x => x.length > 0)) options.push(a);
        }
      }
      return options;
    }
    const opening = tree(initial, horizon);
    const afterQ = [];
    for (const [obs, group] of partition(initial, 'Q')) {
      const next = tree(group, horizon - 1);
      const option = {};
      for (const a of ['Q', 'B']) {
        const parts = [...partition(group, a).values()];
        option[a] = parts.map(g => new Set(g.map(w => w.pair)).size);
      }
      afterQ.push({ obs, pairs: new Set(group.map(w => w.pair)).size, next, residual: option });
    }
    return { opening, afterQ, nodes };
  }

  // A separate, explicit witness uses ONLY the public outputs, never a world key.
  function witness(history) {
    if (!history.length) return 'Q';
    const [wiring, left] = history[0].split(':');
    if (history.length === 1) return wiring === 'R/L' ? 'Q' : 'B';
    const sample = history[1].split(':')[1];
    if (sample.includes('?')) return null;
    if (left === '?') return sample.length === 2 ? sample[1] + sample[0] : null;
    return left + sample;
  }
  function exercise(model, pair) {
    let world = { model, pair, open: false };
    const history = [];
    for (let tick = 1; tick <= limit; tick++) {
      const a = witness(history);
      if (a === null) return 'abstain';
      ensure(actions.includes(a), 'illegal choice');
      if (pairs.includes(a)) return a === pair && tick === 3 ? 'win' : 'invalid';
      const result = read(world, a, null);
      world = result.next;
      history.push(result.observed);
    }
    return 'cutoff';
  }

  const rows = {};
  for (const [model, target] of Object.entries({ stable: 'B', switched: 'Q', masked: '', otherView: 'B' })) {
    const result = analyze([model]);
    ensure(result.opening.join() === (target ? 'Q' : ''), model + ' opening');
    ensure(analyze([model], null, 2).opening.length === 0, 'short path');
    for (const item of result.afterQ) {
      ensure(item.next.join() === target, model + ' second action');
      ensure(item.pairs === (item.obs.endsWith('?') ? 4 : 2), 'information after Q');
      for (const key of ['Q', 'B']) {
        ensure(item.residual[key].every(n => target === key ? n === 1 : n > 1), 'residual ambiguity');
      }
    }
    for (const channel of ['L', 'R']) {
      ensure(analyze([model], channel).opening.length === 0, 'redundant channel ' + channel);
    }
    const outcomes = pairs.map(pair => exercise(model, pair));
    ensure(outcomes.every(x => x === (target ? 'win' : 'abstain')), model + ' witness');
    rows[model] = { ...result, witness: outcomes };
  }
  const joint = analyze(['stable', 'switched', 'otherView']);
  ensure(joint.opening.join() === 'Q', 'public policy must work without a model identifier');
  ensure(analyze(Object.keys(models)).opening.length === 0, 'a fully masked sign cannot be inferred');
  return { scored: false, engineRuns: 0, commands: limit, ticks: limit, nodeCapPerCheck: 12000,
    admissibleAtEveryStep: actions, rows, jointOpening: joint.opening, jointNodes: joint.nodes };
}
console.log(JSON.stringify(verifyModel(), null, 2));
