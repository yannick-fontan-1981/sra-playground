// End-to-end verification below the UI. The solver receives only pixels,
// grid geometry and an action allowance. The game owns the final verdict.
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { readBoard } from '../src/games/pico/read.ts';
import { searchObserved } from '../src/gsa/transport/observed.ts';
import { engineName, readOptions } from '../src/gsa/transport/options.ts';
import { thread } from './transport-pool.mjs';

const [range = '1-20', mode = 'both', ...flags] = process.argv.slice(2);
const { values, rest } = readOptions(flags);
if (rest.length || values.strategy)
  throw Error('Supply the strategy after the level range, before any search options');
const modes = mode === 'both' ? ['all', 'experimental'] : [mode === 'experimental' ? mode : engineName(mode)];
const match = /^([1-9]\d?)(?:-([1-9]\d?))?$/.exec(range);
const first = Number(match?.[1]),
  last = Number(match?.[2] ?? first);
if (!match || first > last || last > 20) throw Error('Expected a level or an inclusive range within 1-20');
for (const strategy of modes) {
  let actions = 0,
    credits = 0;
  const cap = 600;
  for (let level = first; level <= last; level++) {
    const game = createPicoBackend();
    game.dispatch({ type: 'load', code: 'PICO', level: 1 });
    let obs = game.dispatch({ type: 'selectLevel', level });
    const scene = readBoard(obs);
    const experimental = strategy === 'experimental';
    let result;
    const plan = await searchObserved(scene, scene.start, cap, {
      settings: { ...values, strategy: experimental ? 'fa2' : strategy },
      experimental,
      worker: thread,
      observe(out) {
        result = out;
      },
    });
    const details = result?.stats.details;
    const lanes = Object.keys(details?.portfolio ?? {});
    const moves = plan?.moves ?? [];
    let executed = 0;
    for (const actionId of moves) {
      if (executed >= cap || !obs.availableActionIds.includes(actionId)) break;
      obs = game.dispatch({ type: 'action', actionId });
      executed++;
    }
    const isolated =
      !experimental || (plan?.strategy === 'transport/fa2' && lanes.length === 1 && lanes[0] === 'fa2');
    const passed =
      isolated &&
      details?.errors?.length === 0 &&
      executed === moves.length &&
      executed > 0 &&
      obs.levelsCompleted === 1 &&
      obs.state === 'WIN' &&
      obs.level === level;
    actions += executed;
    if (passed) credits++;
    else process.exitCode = 1;
    console.log(
      JSON.stringify({
        level,
        strategy,
        lanes,
        winner: plan?.strategy,
        reason: plan?.deadlock ?? result?.end,
        work: result?.stats.extra.portfolio_work,
        actions: executed,
        state: obs.state,
        workers: plan?.workers,
        errors: details?.errors,
        passed,
      }),
    );
  }
  console.log(JSON.stringify({ strategy, range, credits, actions, cap }));
}
