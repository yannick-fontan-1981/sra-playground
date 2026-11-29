import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { orderEffectOffers, recordEffectUsefulness, revisitedEffect } from '../src/sic/effect-usefulness.ts';
import { seededDraw } from './p07-access/generator.mjs';

const families = [
  'independent_obligations', 'ordered_dependencies', 'controller_handoff',
  'material_change', 'partial_observation', 'delayed_effect',
];
const seeds = { development: 108973352, reserve: 3082875069 };
const [split, output] = process.argv.slice(2);
assert.ok(Object.hasOwn(seeds, split) && output, 'Expected development or reserve, and a JSON output path');
const draw = seededDraw(seeds[split]);

function shuffled(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const other = draw(i + 1);
    [values[i], values[other]] = [values[other], values[i]];
  }
  return values;
}

function generate(family) {
  const roles = family === 'controller_handoff' ? 2 + draw(3) : 1 + draw(4);
  const count = 2 + draw(7);
  const tasks = Array.from({ length: count }, (_, index) => ({
    requires: Array.from({ length: index }, (_, id) => id).filter(id =>
      family !== 'independent_obligations' && (id === index - 1 || draw(4) === 0)),
    role: draw(roles), cost: 1 + draw(2), priority: 10 + draw(50),
  }));
  const delay = 1 + draw(6);
  const mandatory = family === 'delayed_effect' || family === 'material_change';
  const visibleDelay = family === 'delayed_effect' && draw(2) === 0;
  const spareOffer = draw(4) > 0;
  const surveyCost = 1 + draw(2);
  const actorTravel = Array.from({ length: roles }, () => 1 + draw(2));
  const taskCost = tasks.reduce((sum, task) => sum + task.cost, 0);
  const commands = shuffled(Array.from({ length: count + roles + 3 }, (_, id) => 'input_' + id));
  const topology = JSON.stringify([family, roles, tasks.map(task => [task.requires, task.role]), spareOffer, visibleDelay]);
  return { family, roles, tasks, delay, mandatory, visibleDelay, spareOffer, surveyCost,
    actorTravel, commands, topology, routePriority: 17 + draw(73), budget: taskCost + tasks.length * 2 + delay + draw(6) };
}

function play(world, preferWitnesses) {
  const { family, roles, tasks, delay, mandatory, visibleDelay, spareOffer, surveyCost, actorTravel, commands } = world;
  const state = { role: 0, completed: new Set(), passage: !mandatory, scanned: family !== 'partial_observation', turns: 0, attempts: 0 };
  const memory = {};
  const routeCommand = commands.at(-1);
  const surveyCommand = commands.at(-2);
  const otherCommand = commands.at(-3);
  const context = () => JSON.stringify([state.role, [...state.completed].sort(), state.passage, state.scanned]);
  let diverted = false;
  let firstDiversion = null;
  const baseline = (a, b) => b.score - a.score || a.steps.length - b.steps.length;
  while (state.completed.size < tasks.length && state.turns < world.budget) {
    const remaining = world.budget - state.turns;
    const offers = [];
    const add = (key, score, cost, apply, repeatedEffect, justified = true) => {
      if (cost <= remaining) offers.push({ key, score, steps: Array(cost), apply, repeatedEffect, justified });
    };
    const start = context();
    const knownPending = visibleDelay && !state.passage;
    add(routeCommand, mandatory && state.passage ? 5 : world.routePriority, 1, () => {
      state.attempts++;
      const wasOpen = state.passage;
      if (!state.passage && state.attempts >= delay && (family !== 'material_change' || state.completed.has(0))) {
        state.passage = true;
      }
      recordEffectUsefulness(memory, { before: start, after: context(), outcome: 'arrival', reference: String(state.turns),
        confirmed: !knownPending, satisfiesObligation: !wasOpen && state.passage });
    }, revisitedEffect(memory, start, 'arrival'));

    const available = tasks.flatMap((task, id) => !state.completed.has(id)
      && task.requires.every(parent => state.completed.has(parent))
      && (!mandatory || state.passage || family === 'material_change' && id === 0) ? [{ ...task, id }] : []);
    if (!state.scanned) {
      add(surveyCommand, 45, surveyCost, () => { state.scanned = true; });
    } else {
      const otherRoles = new Set();
      for (const task of available) {
        if (task.role === state.role) add(commands[task.id], task.priority, task.cost, () => { state.completed.add(task.id); });
        else otherRoles.add(task.role);
      }
      for (const role of otherRoles) {
        add(commands[tasks.length + role], 36, actorTravel[role], () => { state.role = role; });
      }
    }
    if (spareOffer && family === 'delayed_effect' && !state.passage) add(otherCommand, Math.min(36, world.routePriority - 1), 1, () => {}, undefined, false);
    if (spareOffer && family === 'material_change' && state.completed.has(0) && !state.passage) {
      add(otherCommand, Math.min(36, world.routePriority - 1), 1, () => {}, undefined, false);
    }
    if (!offers.length) break;

    const expected = [...offers].sort(baseline)[0];
    const chosen = preferWitnesses ? orderEffectOffers(offers, offer => offer.justified)[0] : expected;
    if (chosen.key !== expected.key) {
      diverted = true;
      firstDiversion ??= { gesture: state.turns + 1, remaining, rememberedReturns: expected.repeatedEffect?.length ?? 0 };
    }
    state.turns += chosen.steps.length;
    chosen.apply();
  }
  return { won: state.completed.size === tasks.length, turns: state.turns, completed: state.completed.size, diverted, firstDiversion };
}

const sampleCount = 2048;
const summary = {};
for (const family of families) {
  const topologies = new Set(), permutations = new Set(), budgets = new Set(), effectProfiles = new Set();
  const totals = { cases: sampleCount, referenceWins: 0, candidateWins: 0, gains: 0, losses: 0,
    referenceTasks: 0, candidateTasks: 0, firstGain: null, firstLoss: null };
  for (let index = 0; index < sampleCount; index++) {
    const world = generate(family);
    topologies.add(world.topology);
    permutations.add(world.commands.join(','));
    effectProfiles.add(JSON.stringify([world.delay, world.visibleDelay, world.spareOffer, world.actorTravel]));
    budgets.add(world.budget);
    const reference = play(world, false), candidate = play(world, true);
    assert.ok(reference.turns <= world.budget && candidate.turns <= world.budget);
    totals.referenceWins += Number(reference.won);
    totals.candidateWins += Number(candidate.won);
    totals.referenceTasks += reference.completed;
    totals.candidateTasks += candidate.completed;
    if (candidate.won && !reference.won) {
      totals.gains++;
      totals.firstGain ??= { index, world, reference, candidate };
    }
    if (reference.won && !candidate.won) {
      totals.losses++;
      totals.firstLoss ??= { index, world, reference, candidate };
    }
  }
  summary[family] = { ...totals, topologies: topologies.size,
    permutations: permutations.size, effectProfiles: effectProfiles.size, budgets: budgets.size };
}

writeFileSync(output, JSON.stringify({ split, seed: seeds[split], families: summary }, null, 2) + '\n', { flag: 'wx' });
