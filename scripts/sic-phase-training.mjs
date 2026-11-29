// Closed-loop exercises of one articulation. The native replay is a separate outcome.
import { parseArgs } from 'node:util';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { seededDraw } from './p07-access/generator.mjs';
import { pathToFileURL } from 'node:url';
import { measurePhaseWitness, platformGlyph, compareMeasuredPhase } from '../src/sic/observed-phase-witness.ts';
import { qualifySubgoalTransfer, searchSubgoalPolicies } from './sic-subgoal-search.mjs';

function scenarios(family, count, seed) {
  const next = seededDraw(seed >>> 0);
  return Array.from({ length: count }, (_, index) => {
    const controls = family === 'handoff' ? 2 : 1;
    const stations = Array.from({ length: controls }, (_, i) => {
      const rim = next(16), medium = (rim + 1 + next(15)) % 16;
      return { site: 8 + 4*i + next(4), control: i, initial: Boolean(next(2)), pitch: 3 + 2*next(3),
        medium, rim, accent: next(3) ? rim : (rim + 1 + next(15)) % 16 };
    });
    return { family, id: index, seed, stations, first: Boolean(next(2)), length: 2 + next(3),
      special: next(8), overlayOn: Boolean(next(2)), overlayOff: Boolean(next(2)), lag: family === 'delay' ? 1 + next(2) : 0 };
  });
}

function render(station, phase, preview) {
  const { pitch, rim, accent, medium } = station;
  const pixels = Array(pitch*pitch).fill(phase ? rim : medium);
  for (const edge of [0, pitch-1, pitch*(pitch-1), pitch*pitch-1]) pixels[edge] = rim;
  pixels[Math.floor(pixels.length/2)] = accent;
  return { pixels, preview };
}

function episode(policy, spec, budget) {
  const phase = spec.stations.map(station => station.initial);
  const witnesses = [], receipts = [];
  const trace = [];
  let actions = 0, violations = 0, delivered = 0, pending = 0, delayedSite;
  function act(action) {
    if (actions === budget) return false;
    actions++; trace.push(action);
    if (pending && --pending === 0) phase[delayedSite] = !phase[delayedSite];
    return true;
  }
  for (const station of spec.stations) {
    const i = station.control;
    const before = render(station, phase[i], false);
    act('sample'); phase[i] = !phase[i];
    const after = render(station, phase[i], false);
    // Acquisition always costs an intervention. A different caller can only reuse its own receipt.
    const proof = 'sample-' + i;
    receipts[i] = proof;
    const measured = platformGlyph(after,station.pitch,station.medium,station.accent,station.rim);
    if (measured && (measured.active || policy.capture === 'both'))
      witnesses[i] = measurePhaseWitness(i, station.site, proof, before.pixels.join(','), after.pixels.join(','), measured.active);
  }
  const predicted = spec.stations.map(station => {
    const observed = render(station, phase[station.control], false);
    return platformGlyph(observed,station.pitch,station.medium,station.accent,station.rim).active;
  });
  let inspected = false, waitingFor;
  while (actions < budget && delivered < spec.length) {
    const i = spec.family === 'handoff' ? delivered % spec.stations.length : 0;
    const station = spec.stations[i];
    const needed = delivered % 2 === 0 ? spec.first : !spec.first;
    function agrees(expected, mode) {
      const preview = !inspected && (phase[i] ? spec.overlayOn : spec.overlayOff);
      const image = render(station, phase[i], preview);
      const fallback = () => {
        const shape = platformGlyph(image, station.pitch, station.medium, station.accent, inspected ? station.rim : undefined);
        return shape?.frame === station.rim && shape.active === expected;
      };
      return compareMeasuredPhase(witnesses[i], i, station.site, receipts[i], image.pixels.join(','), expected, fallback, mode);
    }
    function inspect() {
      if (!act('inspect')) return;
      const view = render(station, phase[i], false);
      predicted[i] = platformGlyph(view,station.pitch,station.medium,station.accent,station.rim).active;
      inspected = true;
    }
    if (waitingFor !== undefined) {
      inspect();
      if (agrees(waitingFor, policy.after)) waitingFor = undefined;
      continue;
    }
    if (!agrees(predicted[i], policy.before)) { inspect(); continue; }
    if (predicted[i] !== needed) {
      act('switch'); inspected = false;
      if (spec.lag && delivered === 0 && delayedSite === undefined) { pending = spec.lag; delayedSite = i; }
      else phase[i] = !phase[i];
      predicted[i] = needed;
      if (!agrees(needed, policy.after)) waitingFor = needed;
    } else {
      act('use');
      if (phase[i] !== needed) { violations++; break; }
      delivered++; inspected = false;
      // A replaced workpiece invalidates the previous site's proof even with the same paint.
      if (spec.special === 0 && delivered === 1) receipts[i] = 'replacement-' + i;
    }
  }
  return { won: delivered === spec.length, actions, violations, trace: trace.join(' ') };
}

export function trainPhasePolicies(count, seed, budget = 11, cycles = 1) {
  if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff
    || !Number.isSafeInteger(budget) || budget < 2 || !Number.isSafeInteger(cycles) || cycles < 1)
    throw new Error('Invalid training bounds');
  const modes = ['features','active','both'];
  const axes = { before: modes, after: modes, capture: ['activation','both'] };
  const reference = { before: 'features', after: 'features', capture: 'activation' };
  const history = [];
  let initial = reference, cases = [], result;
  // Keep every acquired success as a regression. Old failures go first so
  // the next round can exhibit a concrete repair, with fresh cases alongside.
  for (let round = 0; round < cycles; round++) {
    const roundSeed = (seed + Math.imul(round,0x9e3779b9)) >>> 0;
    const fresh = scenarios('alternating', count, roundSeed);
    const priorFailures = [], priorWins = [];
    for (const world of cases) (episode(initial,world,budget).won ? priorWins : priorFailures).push(world);
    cases = [...priorFailures,...fresh,...priorWins];
    result = searchSubgoalPolicies({ axes, initial, reference, budget, run: episode, training: cases, transfer: {} });
    const selected = result.population[result.best];
    const repaired = priorFailures.filter(world => episode(selected.policy,world,budget).won).length;
    const failure = cases[selected.firstUnsolved];
    history.push({ round:round+1, seed:roundSeed, fresh:count, retained:priorFailures.length + priorWins.length,
      previousFailures:priorFailures.length, repaired, evaluated:result.population.length,
      referenceWins:result.population[0].training.wins, referenceActions:result.population[0].training.actions,
      actions:selected.training.actions, archive:result.archive.map(i=>result.population[i].policy),
      attempts:result.population.map((node,index)=>({index,parent:node.parent,generation:node.generation,
        policy:node.policy,wins:node.training.wins,lost:node.training.lost,
        sharedCost:node.training.sharedCost,violations:node.training.violations})),
      wins:selected.training.wins, total:cases.length, policy:selected.policy,
      remainingExample:failure && { seed:failure.seed, id:failure.id, trace:episode(selected.policy,failure,budget).trace } });
    initial = selected.policy;
    if (!failure || round>0 && result.best===0) break;
  }
  // The last selected policy is frozen before either transfer family runs.
  const transfer = { handoff:scenarios('handoff',count,seed ^ 0xd3ab3741),
    delay:scenarios('delay',count,seed ^ 0x74d0ec23) };
  return { ...result, reference, history, ...qualifySubgoalTransfer(reference,initial,transfer,episode,budget),
    transferCounts:{handoff:count,delay:count} };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values} = parseArgs({ options: { out: {type:'string'}, count: {type:'string',default:'10000'},
    seed:{type:'string',default:'112826'}, cycles:{type:'string',default:'2'}, budget:{type:'string',default:'11'} } });
  if (!values.out) throw new Error('Use --out with a fresh JSON receipt path');
  const result = trainPhasePolicies(Number(values.count), Number(values.seed), Number(values.budget), Number(values.cycles));
  const receipt = { seed: Number(values.seed), ...result };
  const json = JSON.stringify(receipt, null, 2) + '\n';
  writeFileSync(values.out, json, { flag:'wx' });
  console.log(JSON.stringify({ variants:result.population.length, selected:result.selected, accepted:result.accepted,
    sha256:createHash('sha256').update(json).digest('hex') }));
}
