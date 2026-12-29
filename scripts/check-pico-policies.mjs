// Optional long-running check. Each priority must produce its own plan,
// with no worker messages, compact search or incumbent from another run.
import { policies } from '../src/gsa/feature-search.ts';
import { experimentalLanes } from '../src/gsa/parallel-transport.ts';
import { readTransport } from '../src/gsa/observed-transport.ts';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { pushSteps } from '../src/gsa/push-portfolio.ts';
import { finish } from '../src/gsa/search-coordinator.ts';

const level = Number(process.argv[2] ?? 17);
const selected = process.argv.length > 3 ? process.argv.slice(3) : policies;
for (const policy of selected) {
  if (!policies.includes(policy)) throw Error('Unknown policy ' + policy);
  const game = createPicoBackend();
  const initial = game.dispatch({ type: 'load', code: 'PICO', level });
  const b = readTransport(initial.frame);
  const cap = 600;
  const lanes = experimentalLanes(b, b.start, cap);
  // Reverse normally participates on wide layouts only. Give an unlisted
  // priority the same allowance with just the common route optimizer.
  const job = lanes.find((l) => l.job.tuning.policies.includes(policy))?.job ?? {
    limit: lanes[0].job.limit,
    tuning: { refineUntil: lanes[0].job.tuning.refineUntil, experiments: { vicinity: true } },
  };
  const result = finish(
    pushSteps(b, b.start, job.limit, 'features', {
      ...job.tuning,
      policies: [policy],
      lease: { bytes: 96 * 1024 * 1024, mail: [] },
    }),
  );
  let obs = initial;
  if (result.status === 'solved' && result.moves.length <= cap) {
    for (const actionId of result.moves) obs = game.dispatch({ type: 'action', actionId });
  }
  const passed = result.expanded <= job.limit && obs.state === 'WIN' && obs.levelsCompleted === 1;
  console.log(
    JSON.stringify({
      level,
      policy,
      status: result.status,
      expanded: result.expanded,
      actions: result.moves?.length,
      passed,
    }),
  );
  if (!passed) process.exitCode = 1;
}
