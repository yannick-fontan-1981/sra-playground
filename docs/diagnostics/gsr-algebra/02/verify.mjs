// Re-read RS-10L without invoking a game, a planner or a command dispatcher.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { episodes } from '../../../../src/sic/algebra/episodes.ts';
import { projectTransition } from '../../../../src/sic/algebra/transition.ts';

const file = new URL('../../sic-raisonnement-symbolique/rs10l/temoins.json.gz', import.meta.url);
const runs = JSON.parse(gunzipSync(readFileSync(file)));
function stamp(ref, final = false) {
  const [,level,revision] = ref.match(/:epoch:(\d+):revision:(\d+):frame:/);
  return {observation_ref:ref, level_epoch:+level, revision:+revision,
    levels_completed:+level-1, state:final ? 'WIN' : 'IN_PROGRESS'};
}

let boundaries = 0, observed = 0, queries = 0, sequential = 0, indexed = 0;
for (const run of runs) {
  const projections = { access: [], acquired: [] };
  for (const [i, ticket] of run.tickets.entries()) {
    const feedback = run.returns[i];
    assert.equal(ticket.ref, feedback.at);
    const before = stamp(ticket.ref), after = stamp(ticket.after, feedback.status === 'credit');
    const command = { action_ref: ticket.action, data: ticket.click };
    const boundary = before.level_epoch !== after.level_epoch || feedback.status === 'credit';
    if (boundary) boundaries++;
    else observed++;
    for (const role of Object.keys(projections)) {
      const p = projectTransition({before,after,command}, {
        role, before: ticket.click, outcome: feedback.review?.[role] ?? undefined,
      });
      assert.equal(p.status, boundary ? 'boundary' : 'observed');
      if (boundary) continue;
      assert.equal(p.trial.revision, before.revision + 1);
      assert.equal(p.issued, 'ACTION6:' + ticket.click.x + ',' + ticket.click.y);
      projections[role].push(p.trial);
    }
  }
  for (const [role, trials] of Object.entries(projections)) {
    const scan = episodes(trials, 'scan'), lookup = episodes(trials, 'indexed');
    for (const ticket of run.tickets) {
      const {revision:asOf} = stamp(ticket.after);
      const scope = ticket.ref.split(':revision:')[0];
      const filters = [{}, {outcome:true}, {outcome:false}, {unreadable:true}, {before:{x:ticket.click.x}}];
      for (const filter of filters) {
        const q = {scope, asOf, role, command:'ACTION6', ...filter};
        const a = scan(q), b = lookup(q);
        assert.deepEqual(b.trials,a.trials);
        assert.ok(b.examined <= a.examined);
        assert.ok(b.trials.every(t => t.scope === scope && t.revision <= asOf));
        queries++;
        sequential += a.examined;
        indexed += b.examined;
      }
    }
    if (run === runs[0]) {
      const t = trials.find(t => t.revision === 18);
      assert.equal(t.outcome, role === 'access');
      assert.ok(!lookup({scope:t.scope,asOf:17}).trials.some(row => row.source === t.source));
      assert.equal(lookup({scope:t.scope,asOf:18}).trials.at(-1).source, t.source);
    }
  }
}
assert.deepEqual([observed,boundaries,queries],[180,48,2280]);
assert.ok(indexed < sequential);
console.log({observed,boundaries,queries,sequential,indexed});
