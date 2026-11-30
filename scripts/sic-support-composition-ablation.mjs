import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const arm = process.env.SIC_SUPPORT_COMPOSITION_ARM;
const transforms = {
  audit: auditCalibration,
  consensus,
  'first-closure': firstClosure,
  'route-before-calibration': prioritizeProvenRoute,
  'route-and-observed-loop': source => prioritizeProvenRoute(firstObservedLoop(source)),
  'revisable-first-loop': source => revisableRoute(source, 'first-return'),
  'revisable-distinct-loop': source => revisableRoute(source, 'distinct'),
  'revisable-confirmed-alias': source => revisableRoute(source, 'confirm-alias'),
  'marker-confirmed-alias': markerCycle,
  'marker-preserve-proven-choice': rendezvousPriority,
  'marker-field-confirmation': markerFieldCycle,
  'stack-action-cost': stackActionCost,
  'stack-uncover-parking-observed': source => uncoverAndPark(source, false),
  'stack-uncover-parking-question': source => uncoverAndPark(source, true),
  'stack-preserve-parking': preserveParking,
  'gravity-retained-frontier': retainGravityFrontier,
  'gravity-support-obligations': diversifyGravitySupports,
  'gravity-frontier-and-obligations': source => diversifyGravitySupports(retainGravityFrontier(source)),
};
if (!Object.hasOwn(transforms, arm)) throw Error('Unknown support composition arm');

function replaceOnce(source, marker, replacement) {
  const at = source.indexOf(marker);
  if (at < 0 || source.indexOf(marker, at + marker.length) >= 0) throw Error('Support composition marker moved');
  return source.slice(0, at) + replacement + source.slice(at + marker.length);
}

function consensus(source) {
  const withPartialVectors = replaceOnce(source,
    'if (!state.heldOrigin || Object.keys(state.vectors).length !== state.layout.buttons.length) return null;',
    'if (!state.heldOrigin || !Object.keys(state.vectors).length) return null;');
  return replaceOnce(withPartialVectors,
    'return layouts.size === 1 ? layouts.values().next().value! : null;',
    `if (!layouts.size) return null;
  const [first, ...alternatives] = [...layouts.values()];
  return new Map([...first].filter(([position]) => alternatives.every(layout => layout.has(position))));`);
}

function firstClosure(source) {
  const marker = '  if (phases.length >= 27 && period === undefined) period = 0;';
  return replaceOnce(source, marker, `  if (period === undefined && phases.length >= 4 && state.stableActor) {
    const distinct = phases.slice(0, -1).map(phase => JSON.stringify(phase));
    const hasRepeat = new Set(distinct).size !== distinct.length;
    const observedClosure = Object.keys(phases.at(-1)!).length === 0;
    if (!hasRepeat && observedClosure) period = distinct.length;
  }
${marker}`);
}

function prioritizeProvenRoute(source) {
  const marker = '    if (state.acquiredControl && state.stableActor) {';
  return replaceOnce(source, marker, `    if (state.acquiredControl && poses && state.switchCycles?.some(cycle => cycle.period && cycle.period > 1)) {
      const partialRoute = planMeasuredCycles(state, rows, pose, poses, remaining);
      if (partialRoute) return partialRoute;
    }
${marker}`);
}

function firstObservedLoop(source) {
  const marker = '  if (phases.length >= 27 && period === undefined) period = 0;';
  return replaceOnce(source, marker, `  if (period === undefined && phases.length >= 3 && state.stableActor) {
    const changed = (phase: Record<string, string>) => Object.keys(phase).length > 0;
    if (!changed(phases.at(-1)!) && phases.slice(1, -1).every(changed)) period = phases.length - 1;
  }
${marker}`);
}


function revisableRoute(source, evidence) {
  const history = `  const start = previous?.start ?? paint(before);
  const image = paint(after);
  const delta = Object.fromEntries(Object.entries(image).filter(([at, ink]) => ink !== start[at]));
  const phases = [...(previous?.phases ?? [{}]), delta];`;
  const coherent = replaceOnce(source, history, `  const beforeImage = paint(before), image = paint(after);
  if (previous?.period) {
    const next = (previous.current + 1) % previous.period;
    const expected = previous.phases[next]!;
    const changesAgree = Object.keys(image).every(at => Object.hasOwn(previous.start, at)
      ? image[at] === (expected[at] ?? previous.start[at]) : image[at] === beforeImage[at]);
    if (changesAgree) return state.switchCycles!.map(cycle => cycle === previous ? { ...cycle, current: next } : cycle);
  }
  const open = previous?.period ? undefined : previous;
  const start = open?.start ?? beforeImage;
  const delta = Object.fromEntries(Object.entries(image).filter(([at, ink]) => ink !== start[at]));
  const phases = [...(open?.phases ?? [{}]), delta];`);
  const shortest = replaceOnce(coherent,
    'const rank = node.depth + distance(node.actor, target) * 2 / pitch;',
    'const rank = node.depth + distance(node.actor, target) / pitch;');
  if (evidence === 'first-return') return prioritizeProvenRoute(firstObservedLoop(shortest));
  const marker = '  if (phases.length >= 27 && period === undefined) period = 0;';
  const closure = evidence === 'distinct' ? `    const observations = phases.slice(0, -1).map(phase => JSON.stringify(phase));
    if (!Object.keys(phases.at(-1)!).length && new Set(observations).size === observations.length) period = observations.length;`
    : `    const observations = phases.map(phase => JSON.stringify(phase));
    for (let window = 2; window < observations.length; window++) {
      if (observations[window] !== observations[0]) continue;
      const distinguishing = new Set(observations.slice(0, window)).size === window;
      if (!distinguishing && observations.length <= window + 1) continue;
      if (!observations.slice(window).every((reading, i) => reading === observations[i % window])) continue;
      period = window;
      break;
    }`;
  return prioritizeProvenRoute(replaceOnce(shortest, marker, `  if (period === undefined && phases.length >= 3 && state.stableActor) {
${closure}
  }
${marker}`));
}

function markerCycle(source) {
  const marker = 'export function findMarkerCycle(history: NativePoint[]): MarkerCycle | null {';
  return replaceOnce(source, marker, `${marker}
  const observations = history.map(key);
  for (let window = 2; window < observations.length && window <= 12; window++) {
    if (observations[window] !== observations[0]) continue;
    const distinct = new Set(observations.slice(0, window)).size;
    if (distinct < 2 || distinct < window && observations.length <= window + 1) continue;
    if (!observations.slice(window).every((reading, i) => reading === observations[i % window])) continue;
    return { positions: history.slice(-window), phase: window - 1 };
  }`);
}


const tentativeMarkerCycle = `function tentativeMarkerCycle(history: NativePoint[]) {
  const observations = history.map(key);
  for (let window = 2; window < observations.length && window <= 12; window++) {
    const distinct = new Set(observations.slice(0, window)).size;
    if (distinct < 2 || distinct < window && observations.length <= window + 1) continue;
    if (!observations.slice(window).every((reading, i) => reading === observations[i % window])) continue;
    return { positions: history.slice(-window), phase: window - 1, tentative: true as const };
  }
  return null;
}
`;

function rendezvousPriority(source) {
  let candidate = replaceOnce(source, 'type Cycle = { positions: NativePoint[]; phase: number };',
    'type Cycle = { positions: NativePoint[]; phase: number; tentative?: true };');
  const marker = 'export function retainRendezvous(';
  candidate = replaceOnce(candidate, marker, tentativeMarkerCycle + '\n' + marker);
  candidate = replaceOnce(candidate, `  const cycle = old && observed.moving && same(observed.moving, old.positions[next]!)
    ? { ...old, phase: next } : findMarkerCycle(history);`,
  `  const confirmed = old && !old.tentative && observed.moving && same(observed.moving, old.positions[next]!)
    ? { ...old, phase: next } : findMarkerCycle(history);
  const cycle = confirmed ?? tentativeMarkerCycle(history);`);
  candidate = replaceOnce(candidate, '  const mobile = mobileRoute && (!staticRoute || mobileRoute.depth < staticRoute.depth);',
    '  const mobile = mobileRoute && (!staticRoute || !cycle?.tentative && mobileRoute.depth < staticRoute.depth);');
  return replaceOnce(candidate, '  return !cycle && current.moving && remaining > 1 ?',
    '  return (!cycle || cycle.tentative) && current.moving && remaining > 1 ?');
}

function markerFieldCycle(source) {
  let candidate = replaceOnce(source, 'type MarkerCycle = { positions: NativePoint[]; phase: number };',
    'type MarkerCycle = { positions: NativePoint[]; phase: number; tentative?: true };');
  const marker = 'function retainMobileMarker(';
  candidate = replaceOnce(candidate, marker, tentativeMarkerCycle + '\n' + marker);
  candidate = replaceOnce(candidate, `  const sameTag = previous?.tag === observed.tag;
  if (previous && cycle && next && sameTag && same(next, observed.at)) {
    return { ...previous, cycle: { ...cycle, phase: nextPhase } };
  }
  const history = [...(sameTag && !cycle ? previous!.history.slice(-23) : []), observed.at];
  return { tag: observed.tag, history, cycle: findMarkerCycle(history) };`,
  `  const sameTag = previous?.tag === observed.tag;
  if (previous && cycle && !cycle.tentative && next && sameTag && same(next, observed.at)) {
    return { ...previous, cycle: { ...cycle, phase: nextPhase } };
  }
  const keepHistory = sameTag && (!cycle || cycle.tentative);
  const history = [...(keepHistory ? previous!.history.slice(-23) : []), observed.at];
  return { tag: observed.tag, history, cycle: findMarkerCycle(history) ?? tentativeMarkerCycle(history) };`);
  return replaceOnce(candidate, '        if (!state.mobile.cycle && state.mobile.history.length < 24) {',
    '        if ((!state.mobile.cycle || state.mobile.cycle.tentative) && state.mobile.history.length < 24) {');
}


function stackActionCost(source) {
  const marker = `  const pick = (steps: PatternStep[]) => steps.sort((a, b) => Number(b.piece.selected) - Number(a.piece.selected)
    || a.move.length - b.move.length)[0] ?? null;`;
  return replaceOnce(source, marker, `  const totalCost = (step: PatternStep) => step.move.length + Number(!step.piece.selected);
  const pick = (steps: PatternStep[]) => steps.sort((a, b) => totalCost(a) - totalCost(b)
    || Number(b.piece.selected) - Number(a.piece.selected))[0] ?? null;`);
}


function uncoverAndPark(source, allowUnknownBelow) {
  const marker = "    return pick(candidates.flatMap(piece => open.flatMap(cell => offer(piece, cell, 'uncover'))));";
  return replaceOnce(source, marker, `    const ordinary = candidates.flatMap(piece => open.flatMap(cell => offer(piece, cell, 'uncover')));
    const vacantGoals = goals.filter(goal => !occupied.has(patternKey(goal.cell)));
    const combined = candidates.filter(piece => !assigned.has(piece) && (${allowUnknownBelow} || buried.includes(piece))).flatMap(piece =>
      vacantGoals.flatMap(goal => offer(piece, goal.cell, 'uncover')));
    const cheapestOrdinary = pick(ordinary);
    const cheapestCombined = pick(combined);
    if (cheapestCombined && (!cheapestOrdinary || totalCost(cheapestCombined) <= totalCost(cheapestOrdinary) + 1)) return cheapestCombined;
    return cheapestOrdinary;`);
}

function preserveParking(source) {
  const marker = `  const park = pick(spare.flatMap(piece => parking.flatMap(goal => offer(piece, goal.cell, 'park', true))));
  if (park) return park;
  const align = pick([...assigned].flatMap(([piece, goal]) => {
    const other = bySite.get(patternKey(goal.cell));
    return offer(piece, goal.cell, 'align', !!other && !assigned.has(other));
  }));
  if (align) return align;`;
  return replaceOnce(source, marker, `  const park = pick(spare.flatMap(piece => parking.flatMap(goal => offer(piece, goal.cell, 'park', true))));
  const alignments = [...assigned].flatMap(([piece, goal]) => {
    const other = bySite.get(patternKey(goal.cell));
    return offer(piece, goal.cell, 'align', !!other && !assigned.has(other));
  });
  if (park) {
    const preservesParking = alignments.filter(step => parking.some(goal => {
      if (patternKey(goal.cell) === patternKey(step.goal)) return false;
      const occupiedAfter = new Set(occupied).add(patternKey(step.goal));
      return spare.every(piece => !!route(piece, goal.cell, occupiedAfter, true));
    }));
    const choice = pick(preservesParking);
    if (choice && totalCost(choice) < totalCost(park)) return choice;
    return park;
  }
  const align = pick(alignments);
  if (align) return align;`);
}

const gravityBeam = '    beam = next.sort((a, b) => b.score - a.score).slice(0, 144);';

function retainGravityFrontier(source) {
  let candidate = replaceOnce(source, '    const next: Node[] = [];',
    '    const next: Node[] = [];\n    const offered = new Set<string>();');
  candidate = replaceOnce(candidate, '        if (seen.has(key)) return null;\n        seen.add(key);',
    '        if (seen.has(key) || offered.has(key)) return null;\n        offered.add(key);');
  return replaceOnce(candidate, gravityBeam, gravityBeam + '\n    for (const candidate of beam) seen.add(signature(candidate));');
}

function diversifyGravitySupports(source) {
  return replaceOnce(source, gravityBeam, `    const ranked = next.sort((a, b) => b.score - a.score);
    const representatives = new Map<string, Node>();
    for (const candidate of ranked) {
      const { at, direction, spread, edited, first } = candidate;
      const footing = read(at + direction * width, spread, edited);
      const canReverse = (inverters & ~edited) !== 0n;
      const canApproach = entry[direction].has(at);
      const obligation = [direction, footing, canReverse, canApproach, first?.edit].join('/');
      if (!representatives.has(obligation)) representatives.set(obligation, candidate);
      if (representatives.size === 36) break;
    }
    const chosen = new Set(representatives.values());
    for (const candidate of ranked) {
      if (chosen.size >= 144) break;
      chosen.add(candidate);
    }
    beam = ranked.filter(candidate => chosen.has(candidate));`);
}

function auditCalibration(source) {
  const marker = '  if (areas.some((area, i) => areas.slice(0, i).some(peer => [...area].some(at => peer.has(at))))) return null;';
  return replaceOnce(source, marker, `  console.log(JSON.stringify({
    event: 'support-phase-plan',
    remaining,
    positions: poses.size,
    periods: cycleRows.map(cycle => cycle.period),
    footprints: areas.map(area => area.size),
    overlaps: areas.flatMap((area, i) => areas.slice(0, i).map(peer => [...area].filter(at => peer.has(at)).length)),
  }));
${marker}`);
}

registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    const module = arm.startsWith('stack-') ? 'pattern-stacks'
      : arm.startsWith('gravity-') ? 'gravity-propagation-route'
      : arm === 'marker-preserve-proven-choice' ? 'marker-rendezvous'
      : arm.startsWith('marker-') ? 'observed-marker-field' : 'carried-support-route';
    if (!url.endsWith('/src/sic/' + module + '.ts')) return loaded;
    const source = String(loaded.source ?? readFileSync(fileURLToPath(url), 'utf8'));
    return { ...loaded, source: transforms[arm](source) };
  },
});
