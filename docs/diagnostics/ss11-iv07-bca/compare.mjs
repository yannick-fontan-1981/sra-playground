import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {setup} from '../inner-voice/iv07/policy.mjs';
import {measure} from '../inner-voice/iv07/lab.mjs';
import {exchangeCoherence} from './coherence.mjs';

const [arm, output] = process.argv.slice(2);
assert.ok(['iv07', 'bca', 'compare'].includes(arm) && output);

if (arm === 'compare') {
  const [baseline, candidate] = await Promise.all(['iv07', 'bca'].map(async name =>
    JSON.parse(await readFile(`${output}/${name}.json`, 'utf8'))));
  assert.equal(baseline.credits[0], 82, 'IV-07 L1 credit');
  assert.equal(candidate.credits[0], 82, 'IV-07 + BCA L1 credit');
  assert.deepEqual(baseline.tickets.slice(0, 82), candidate.tickets.slice(0, 82), 'same L1 commands and public returns');
  const sealedReference = JSON.parse(execFileSync('git', [
    'show', 'b9c8d95c02a6014f42370d9c9bf94dacd29fa82e:docs/diagnostics/inner-voice/iv07/commands.json',
  ], {encoding: 'utf8'}));
  assert.deepEqual(baseline.tickets.slice(0, 82).map(ticket => ticket.command),
    sealedReference.commands, 'same 82 commands as the qualified IV-07 replay');
  const divergence = baseline.tickets.findIndex((ticket, i) =>
    JSON.stringify(ticket) !== JSON.stringify(candidate.tickets[i]));
  const mismatch = divergence < 0 && candidate.tickets.length > baseline.tickets.length
    ? baseline.tickets.length : divergence;
  console.log(JSON.stringify({
    firstDivergence: mismatch < 0 ? null : {
      action: mismatch + 1, iv07: baseline.tickets[mismatch], bca: candidate.tickets[mismatch],
    },
    l1MatchesSealedReplay: true,
    arms: [baseline, candidate].map(({tickets, ...summary}) => summary),
  }, null, 2));
} else {
  const {policy, obs, events} = setup('full');
  const library = arm === 'bca' ? exchangeCoherence() : null;
  if (library) {
    const after = obs.after;
    obs.after = (before, effect, previous, current) => {
      after(before, effect, previous, current);
      library.after(obs, before, effect);
    };
    const consider = policy.consider;
    policy.consider = (ordinary, offers, scene, state, observation, rows, remaining) =>
      consider.call(policy, ordinary, offers, scene, state, observation, rows, remaining) ??
      library.consider(ordinary, offers, scene, observation, remaining);
  }
  const run = await measure(policy, obs, {credits: 2, perLevel: 240});
  const credits = run.receipts.filter(ticket => ticket.credit).map(ticket => ticket.n);
  const report = {
    arm, credits, gestures: run.receipts.length,
    status: run.batches.at(-1)?.status, stop: run.stop,
    iv07: events.length, bca: library?.counts(), probes: library?.probes,
    tickets: run.receipts.map((ticket, index) => ({
      command: run.commands[index], transition: ticket.transition, credit: ticket.credit,
    })),
  };
  await mkdir(output, {recursive: true});
  await writeFile(`${output}/${arm}.json`, JSON.stringify(report));
  console.log(JSON.stringify({arm, credits, gestures: report.gestures, status: report.status, stop: report.stop}));
}
