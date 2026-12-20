import assert from 'node:assert/strict';
export const sha = 'dcaf2b4ba30a9a4d3b688d45748b6623a6a045fb';
const frame = (ref) => ref.split(':frame:')[1];
export function routes(run) {
  const { arm } = run.meta;
  const enabled = arm !== 'base',
    prior = new Map(),
    votes = [],
    counts = {};
  let n = 0,
    level = 0,
    probes = 0;
  const tally = (steps) => {
    for (const id of steps) counts[id] = (counts[id] ?? 0) + 1;
  };
  for (const [kind, x, m] of run.events) {
    if (kind === 'level') {
      level = x;
      prior.clear();
      continue;
    }
    if (kind === 'forecast') {
      const choice = x.choice;
      if (enabled && choice.status === 'contrast') {
        probes++;
        assert(m.calls['regression/backwardPlan']);
      }
      if (choice.route) assert(enabled && choice.status === 'contrast');
    }
    if (kind !== 'revision') continue;
    n++;
    const vote = x.choice.route;
    if (vote) {
      assert.deepEqual(vote.steps, ['D05', 'G02', 'S03']);
      assert(vote.held.length && vote.counts.slice(1).every((v) => v > vote.counts[0]));
      const peers = [vote.peer, ...vote.held];
      assert.equal(peers.length, new Set(peers).size);
      assert(!peers.includes(x.choice.deferred));
      assert.equal(vote.counts.length, peers.length);
      const seen = new Set();
      for (const ref of vote.proof) {
        const old = prior.get(ref);
        assert(old && frame(old.source) === frame(x.source) && peers.includes(old.input));
        assert.equal(old.effect, 'change');
        if (vote.held.includes(old.input)) assert.notEqual(old.matched, true);
        seen.add(old.input);
      }
      assert.equal(seen.size, peers.length);
      for (const held of vote.held) {
        const proofs = [...new Set(vote.proof)].filter((ref) => prior.get(ref).input === held);
        assert.equal(proofs.length, 2);
        assert.equal(frame(proofs[0]), frame(proofs[1]));
      }
      // SIC can restore a public command absent from the requested shortlist.
      // This is a measured bypass, not a routing success.
      const restored = arm === 'active' && !x.choice.fallback && vote.held.includes(x.input);
      tally(vote.steps);
      votes.push({
        restored,
        n,
        level,
        ...vote,
        issued: x.input,
        effect: x.effect,
        fallback: !!x.choice.fallback,
      });
    }
    if (enabled) {
      const known =
        x.effect === 'credit'
          ? []
          : x.predictions.filter((p) => p.model === 'same-context' || p.model === 'same-control');
      const ids = ['V02', 'D02', 'G02', 'F02', 'V07'];
      assert.equal(m.calls['regression/backwardPlan'], 1);
      if (known.length) {
        ids.push('S02');
        assert.equal(m.calls['transitions/compareState'], known.length);
      }
      if (new Set(known.map((p) => p.values[0])).size > 1) {
        ids.push('F08');
        assert.equal(m.calls['inference/truth'], 1);
      }
      assert.deepEqual(x.route, ids);
      tally(ids);
    } else assert(!x.route && !vote);
    prior.set(x.after, x);
  }
  return { counts, votes, probes };
}
