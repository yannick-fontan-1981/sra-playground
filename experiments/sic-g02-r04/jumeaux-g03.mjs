// Pre-registered in docs/sic-generalisation-composition-20261209 at e369a6e.
// Public development contrast. No solver, P09 import, random draw or case ID.
function verifyTwins() {
  const check = (x, reason) => { if (!x) throw Error(reason); };
  const pairs = ['00','01','10','11'], actions = ['Q','B', ...pairs];
  const initial = ['LL','RR'], orientations = ['LR','RL'];
  const groups = initial.map(links => orientations.flatMap(next =>
    pairs.map(pair => ({ links, next, pair }))));
  const cap = 12000;
  function scan(w, a, drop) {
    const side = w.links[a === 'Q' ? 0 : 1];
    const value = side === drop ? '?' : w.pair[side === 'L' ? 0 : 1];
    const links = a === 'Q' ? w.next : w.links;
    return { world: { ...w, links }, visible: links + ':' + value };
  }
  // The search separates histories only by their observations and previous
  // actions. A submission succeeds uniformly iff it matches the entire group.
  function analyze(budget, drop = null) {
    let nodes = 0;
    function parts(worlds, a) {
      const map = new Map();
      for (const world of worlds) {
        const { world: next, visible } = scan(world, a, drop);
        if (!map.has(visible)) map.set(visible, []);
        map.get(visible).push(next);
      }
      return map;
    }
    function solve(worlds, left) {
      if (++nodes > cap) throw Error('node limit');
      if (!left) return [];
      return actions.filter(a => {
        if (pairs.includes(a)) return worlds.every(w => w.pair === a);
        const options = [...parts(worlds, a).values()].map(g => solve(g, left - 1));
        return options.every(o => o.length > 0);
      });
    }
    const opening = groups.map(g => solve(g, budget));
    const twins = {};
    if (drop === null && budget === 3) {
      for (const g of groups) {
        for (const [view, worlds] of parts(g, 'Q')) {
          const best = solve(worlds, 2);
          const left = a => [...parts(worlds, a).values()].map(states => states.length);
          check(worlds.length === 2 && best.length === 1, 'ambiguous or missing contrast');
          twins[view] ??= {};
          twins[view][g[0].links] = { best, afterQ: left('Q'), afterB: left('B') };
        }
      }
      check(Object.keys(twins).length === 4, 'incomplete coverage');
      for (const [view, twin] of Object.entries(twins)) {
        // Even granting full memory back at submission, no common A2 works.
        twin.common = twin.LL.best.filter(a => twin.RR.best.includes(a));
        check(twin.common.length === 0, 'a memoryless policy survives');
        for (const key of initial) {
          const a = twin[key].best[0];
          check(a === (key[0] === view[0] ? 'B' : 'Q'), 'wrong second choice');
          const residual = k => twin[key]['after' + k].join();
          check(residual(a) === '1,1' && residual(a === 'Q' ? 'B' : 'Q') === '2', 'bad partition');
        }
      }
    }
    return { opening, nodes, twins };
  }
  // Explicit policy receives only the initial wiring and subsequent displays.
  function policy(first, observations) {
    if (!observations.length) return 'Q';
    const [wiring, value] = observations[0].split(':');
    if (observations.length === 1) return first[0] === wiring[0] ? 'B' : 'Q';
    const other = observations[1].split(':')[1];
    return first[0] === 'L' ? value + other : other + value;
  }
  function play(w) {
    const first = w.links, observations = [], path = [];
    for (let i = 0; i < 3; i++) {
      const a = policy(first, observations);
      check(actions.includes(a), 'illegal input');
      if (pairs.includes(a)) {
        check(i === 2 && a === w.pair, 'public policy failed');
        return path.join('');
      }
      path.push(a);
      const step = scan(w, a, null);
      w = step.world;
      observations.push(step.visible);
    }
    throw Error('no submission');
  }
  const full = analyze(3);
  check(full.opening.every(o => o.join() === 'Q'), 'shortcut from L1');
  const checks = { twoTicks: analyze(2), noLeft: analyze(3, 'L'), noRight: analyze(3, 'R') };
  for (const c of Object.values(checks)) check(c.opening.every(o => !o.length), 'missing dependence');
  const counts = { QQ: 0, QB: 0 };
  for (const w of groups.flat()) counts[play(w)]++;
  check(counts.QQ === 8 && counts.QB === 8, 'asymmetric');
  return { scored: false, engineRuns: 0, commands: 3, ticks: 3, cap, initial, actions,
    full, checks, publicWitness: counts };
}
console.log(JSON.stringify(verifyTwins(), null, 2));
