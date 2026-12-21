// Compare only the first changed command on the same public state and native prefix.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { experiment } from './a11-pairs.mjs';
import { version } from './an96-versions.mjs';
const [folder, out, phase = 'AN168'] = process.argv.slice(2);
import { treeLedger, decision } from './an192-account.mjs';
import { semanticLedger } from './an204-account.mjs';
import { roleLedger } from './an216-account.mjs';
const roles = ['AN216', 'AN216b'].includes(phase) ? roleLedger(phase === 'AN216b') : undefined;
const semantic = roles || phase === 'AN204' ? semanticLedger() : undefined;
const tree = semantic || phase === 'AN192' ? treeLedger() : undefined;
const source = version(phase).sha,
  records = new Map(),
  pairs = [];
const forecast = { n: 0, analog: 0, alwaysChange: 0, persistence: 0 };
const run = experiment(
  folder,
  source,
  true,
  ['observe', 'active'],
  ({ arm, code, level, v, result, pre, post }) => {
    if (arm === 'active') tree?.accept({ code, level, v, result });
    roles?.accept({ arm, code, level, v, result });
    semantic?.accept({ arm, code, level, v, result });
    const d = v.library.agenda.meaning;
    const k = code + '/' + level;
    if (!records.has(k)) records.set(k, { observe: [], active: [] });
    const list = records.get(k)[arm],
      outcome = result.validation.outcome;
    const response = result.validation.agenda.meaning.response;
    if (arm === 'active' && response) {
      const last = list.at(-1)?.outcome ?? 'change';
      forecast.n++;
      forecast.analog += Number(response === 'hit');
      forecast.alwaysChange += Number(outcome === 'change');
      forecast.persistence += Number(outcome === last);
    }
    list.push({
      pre,
      post,
      command: v.command,
      ballot: d.ballot,
      vote: d.tree?.vote,
      world: d.world,
      roles: d.roles,
      review: result.validation.agenda.meaning.roles,
      route: v.library.agenda.trajectory,
      role: result.validation.agenda.meaning.role ?? null,
      outcome,
    });
  },
);
const stats = {
  paired: 0,
  changed: 0,
  moreReactions: 0,
  fewerReactions: 0,
  moreLocal: 0,
  fewerLocal: 0,
  added: 0,
  lost: 0,
};
for (const [i, game] of run.active.games.entries()) {
  const control = run.observe.games[i];
  assert.equal(game.code, control.code);
  for (const [j, current] of game.attempts.entries()) {
    const prior = control.attempts[j];
    if (!prior || prior.start !== current.start) continue;
    stats.paired++;
    const k = game.code + '/' + (j + 1),
      p = records.get(k);
    if (!p) continue;
    const n = Math.min(p.active.length, p.observe.length);
    for (let step = 0; step < n; step++) {
      const a = p.active[step],
        b = p.observe[step];
      assert.equal(a.pre, b.pre);
      if (a.command === b.command) {
        assert.equal(a.post, b.post);
        continue;
      }
      if (!tree) {
        assert.equal(a.command, b.ballot.projected);
        assert.equal(b.command, a.ballot.local);
      }
      assert.notEqual(a.command, b.command);
      stats.changed++;
      const react = (x) => x.outcome === 'change',
        local = (x) => x.role === 'local-response';
      if (a.outcome !== 'credit' && b.outcome !== 'credit') {
        stats.moreReactions += Number(react(a) && !react(b));
        stats.fewerReactions += Number(!react(a) && react(b));
        stats.moreLocal += Number(local(a) && !local(b));
        stats.fewerLocal += Number(!local(a) && local(b));
      }
      stats.added += Number(current.won && !prior.won);
      stats.lost += Number(prior.won && !current.won);
      pairs.push({
        k,
        step: step + 1,
        source: a.pre,
        local: b.command,
        projected: a.command,
        observed: [b.outcome, a.outcome],
        site: [b.role, a.role],
        actions: [prior.actions, current.actions],
        won: [prior.won, current.won],
        ...(roles
          ? {
              kind: 'roles',
              vote: a.roles.vote,
              test: a.roles.test,
              response: a.review.response,
              previous: b.review.response,
            }
          : semantic
            ? { kind: 'semantic', vote: a.world.vote }
            : tree
              ? decision(p, step)
              : { prediction: [b.ballot.localEvidence ?? null, a.ballot.projectedEvidence ?? null] }),
      });
      break;
    }
  }
}
writeFileSync(
  join(out, phase + '-pairs.json'),
  JSON.stringify(
    {
      source,
      stats,
      forecast,
      pairs,
      ...(roles ? { roles: roles.finish() } : {}),
      ...(semantic ? { semantic: semantic.finish() } : {}),
      ...(tree ? { tree: tree.finish() } : {}),
    },
    null,
    2,
  ) + '\n',
);
if (roles) {
  const { games } = roles.finish();
  const lines = [
    [
      'code',
      'referenceWon',
      'won',
      'delta',
      'tests',
      'unboundTests',
      'quiet',
      'local',
      'remote',
      'linked',
      'unknown',
      'interventions',
      'informative',
      'indicators',
      'indicatorSteps',
      'condition',
      'occupied',
      'fromPreviousLevel',
      'brierGlobal',
      'brierClass',
      'brierContext',
      'brierPooled',
    ],
  ];
  for (const [i, a] of run.active.games.entries()) {
    const g = games['active/' + a.code],
      before = run.observe.games[i].won;
    const mean = (loss) => (g.scored ? (loss / g.scored).toFixed(6) : '');
    lines.push([
      a.code,
      before,
      a.won,
      a.won - before,
      g.tests,
      g.unboundTests,
      g.quiet,
      g.local,
      g.remote,
      g.linked,
      g.unknown,
      g.interventions,
      g.informative,
      g.indicators,
      g.indicatorSteps,
      g.condition,
      g.occupied,
      g.fromPreviousLevel,
      ...[g.uninformedLoss, g.unconditionalLoss, g.contextLoss, g.pooledLoss].map(mean),
    ]);
  }
  writeFileSync(join(out, phase + '-roles.csv'), lines.map((row) => row.join(',')).join('\n') + '\n');
}
console.log(stats, forecast);
