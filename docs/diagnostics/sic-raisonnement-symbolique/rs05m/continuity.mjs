// Re-evaluate the recorded commands on the public native board only.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  DuoPuzzleSession,
  compileLevel,
  initialState,
  stepDetailed,
} from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { compareExperiments, reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';
const dir = process.argv[2],
  read = (p) => JSON.parse(readFileSync(p));
const old = read(new URL('../rs05l/levels.json', import.meta.url)).rows.find((x) => x.code === 'SS11');
const input = dir
  ? ['complete', 'direct', 'ratio'].map((arm) => {
      const r = read(dir + '/' + arm + '-complet/SS11-observe.json');
      assert.equal(r.experiment.episodes.length, 1);
      const { revision, levels } = r;
      const tickets = r.maintenance.tickets;
      assert.deepEqual(
        tickets.map((x) => [x.ref, x.action, x.plan, x.i]),
        r.experiment.decisions.map((x) => [x.ref, x.action, x.plan, x.index]),
      );
      return { revision, levels, tickets, arm, episode: r.experiment.episodes[0] };
    })
  : read(new URL('continuity.json', import.meta.url)).runs;
const runs = [];
for (const run of input) {
  const { levels, tickets, episode: e, arm } = run;
  const session = new DuoPuzzleSession(SS11_LEVELS),
    stamp = createHash('sha256');
  const world = compileLevel(SS11_LEVELS[7]);
  let state = initialState(world),
    board = session.observe();
  const physical = [];
  for (const [j, ticket] of tickets.entries()) {
    const {
      action: { id, data },
      i,
      level,
      ref,
    } = ticket;
    assert.equal(level, board.level);
    assert.ok(ref.endsWith(':frame:' + (await publicFrameHash(board.frame))));
    if (i) {
      assert.equal(ticket.plan, tickets[j - 1].plan);
      assert.equal(i, tickets[j - 1].i + 1);
    }
    board = session.action(id, data);
    stamp.update(
      JSON.stringify([
        ticket.action,
        board.frame,
        board.frames,
        board.state,
        board.level,
        board.levelsCompleted,
      ]) + '\n',
    );
    if (board.levelsCompleted === level) assert.equal(stamp.copy().digest('hex'), levels[level - 1].trace);
    if (level < 8) continue;
    const next = stepDetailed(world, state, id, data);
    assert.ok(!next.state.failed);
    const at = j - 257;
    const ret = e.results.find((x) => x.test.at === at);
    if (ret) {
      assert.equal(ret.after, tickets[j + 1]?.ref);
      assert.equal(ret.test.action, 'ACTION' + id);
      assert.ok(ret.measured && ret.result);
      const pos = (p) => p.x + p.y * 64,
        who = state.heroes.findIndex((h) => pos(h.at) === ret.test.origine);
      assert.ok(who >= 0);
      assert.equal(pos(next.state.heroes[who].at), ret.test.cible);
      physical.push({ at, who, kinds: next.phases.map((p) => p.kind) });
    }
    state = next.state;
  }
  assert.ok(state.complete && board.levelsCompleted === 8);
  assert.equal(tickets.length, 258 + levels[7].actions);
  assert.equal(physical.length, e.results.length);
  for (const [i, l] of old.levels.slice(0, 7).entries()) {
    assert.equal(levels[i].trace, l.trace);
    assert.equal(levels[i].tickets, l.tickets);
  }
  assert.equal(e.proof.source, tickets[258].ref);
  for (const key of ['sol', 'échange', 'acteurs'])
    assert.ok(tickets.slice(0, 258).some((t) => t.ref === e.proof[key]));
  assert.equal(e.selected, e.policies[arm]);
  const route = e.routes.find((t) => t.id === e.selected);
  assert.deepEqual(
    route.commands.map((x) => x[1]),
    tickets
      .slice(258)
      .filter((t) => t.action.id !== 6)
      .map((t) => 'ACTION' + t.action.id),
  );
  assert.equal(route.cost, levels[7].actions);
  const domain = e.models.map((x) => x.id);
  assert.deepEqual(e.policies, {
    complete: 'peer',
    direct: 'free',
    withoutC13: 'free',
    withoutVoice: 'free',
    ratio: 'ratio',
  });
  assert.deepEqual(e.scored, compareExperiments(domain, e.routes).scored);
  assert.ok(e.routes.every((r) => r.tests.every((t) => t.links.length === t.no.length * t.yes.length)));
  const first = e.results[0];
  assert.deepEqual(
    reviseModels(domain, first.test, first.before, first.after, true, false).remaining,
    domain,
  );
  assert.deepEqual(reviseModels(domain, first.test, first.before, first.after, null).remaining, domain);
  const identified = e.results.find((r) => r.remaining.length === 1);
  assert.equal(identified.test.at, e.scored.find((x) => x.id === e.selected).identified);
  assert.deepEqual(identified.remaining, ['rayon+pair']);
  runs.push({ ...run, physical, identified: identified.test.at, total: tickets.length, end: board.state });
}
assert.deepEqual(
  runs.map((x) => x.total),
  [327, 323, 329],
);
const spatial = dir
  ? readFileSync(dir + '/spatial.jsonl', 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((x) => JSON.parse(x))
  : read(new URL('continuity.json', import.meta.url)).spatial;
assert.deepEqual(
  spatial.map((x) => x.result.gestes ?? null),
  [null, 65, 63, 73, 68],
);
assert.equal(spatial[0].results[0].remaining.length, 5);
assert.equal(spatial[0].status, 'unverified exchange');
console.log(JSON.stringify({ runs, spatial }));
