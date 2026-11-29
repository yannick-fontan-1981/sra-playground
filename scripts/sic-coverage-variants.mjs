import { relaySingleSteps } from '../src/sic/observed-relay-plan.ts';
import { closeParallelTranslation } from '../src/sic/parallel-translation.ts';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { observeCoverage, readCoverage, registerCoverage } from '../src/sic/controlled-coverage.ts';
import { inferPieceLaw, proposeCoverage } from '../src/sic/plan-controlled-coverage.ts';
import { seededDraw } from './p07-access/generator.mjs';

const [output] = process.argv.slice(2);
assert.ok(output, 'Expected a JSON output path');
const seed = 3207826267, draw = seededDraw(seed);
const families = ['contact', 'traction', 'range', 'stationary', 'ambiguous_selection'];

function shuffle(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function make(family) {
  const pitch = [3, 5][draw(2)], turn = draw(4), reflected = draw(2) === 1;
  const phase = [draw(pitch), draw(pitch)], ringOffset = draw(2), y = 3 + draw(3);
  const colours = shuffle(Array.from({ length: 16 }, (_, index) => index));
  const commands = shuffle(['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4']);
  const gateX = 7 + draw(2), background = colours[0], floor = colours[1];
  const point = ([u, v]) => {
    let x = reflected ? 11 - u : u;
    let y = v;
    for (let n = 0; n < turn; n++) [x, y] = [11 - y, x];
    return [x * pitch + phase[0], y * pitch + phase[1]];
  };
  const box = cell => {
    const [x, y] = point(cell);
    return [x, y, x + pitch - 1, y + pitch - 1];
  };
  const stationary = family === 'stationary', blind = family === 'ambiguous_selection';
  const source = [1, y], destination = [3, y];
  const pieces = family === 'contact' ? [[4, y], [2, y+2]]
    : family === 'traction' ? [[2, y], [4, y-2]]
      : family === 'range' ? [[2, y-1], [2, y+1]] : [[4, y-2], [4, y+2]];
  const protectedCells = new Set([source, destination, ...pieces,
    ...pieces.map(([u,v]) => [u+1,v]), [destination[0]+1,y],
    [gateX-2,y-1-ringOffset], [gateX-2,y+1+ringOffset]].map(cell => cell.join(',')));
  const obstacles = [];
  for (let v = 1; v < 9; v++) {
    if (v === y) continue;
    for (let u = 2; u < gateX; u++) {
      if (!protectedCells.has([u,v].join(',')) && draw(7) === 0) obstacles.push([u,v]);
    }
  }
  const moved = family === 'range' ? [true, true] : [family === 'contact' || family === 'traction', false];
  function scene(active, directionTaken) {
    const rows = Array.from({ length: 12 * pitch + phase[1] }, () => Array(12 * pitch + phase[0]).fill(background));
    const drawCell = (cell, f) => {
      const [left, top] = point(cell);
      for (let yy = 0; yy < pitch; yy++) for (let xx = 0; xx < pitch; xx++) rows[top + yy][left + xx] = f(xx,yy);
    };
    const center = Math.floor(pitch / 2);
    const ring = (outside, middle) => (x, y) => x === center && y === center ? middle : outside;
    for (let v = 1; v < 9; v++) for (let u = 1; u < 11; u++) if (u !== gateX) drawCell([u,v], () => floor);
    for (const obstacle of obstacles) drawCell(obstacle, () => background);
    drawCell([gateX, y], ring(colours[6], colours[4]));
    for (const line of [y-1-ringOffset, y+1+ringOffset]) {
      drawCell([gateX+1, line], ring(colours[5], floor));
      drawCell([gateX-2, line], (x, y) => x === center && y === center ? colours[8] : x === center || y === center ? colours[6] : floor);
    }
    pieces.forEach(([u,v], i) => drawCell([u + Number(directionTaken && moved[i]),v], ring(colours[9], colours[4])));
    [source, [destination[0] + Number(directionTaken && !stationary), y]].forEach((cell, i) => {
      const ink = colours[11+i];
      drawCell(cell, (x, y) => x === center && y === center && active === i ? colours[15]
        : x === center || y === center ? ink : floor);
    });
    return rows;
  }
  return { pitch, turn, reflected, phase, gateX, family, commands, source: box(source), destination: box(destination),
    before: scene(0,false), selected: scene(blind ? -1 : 1,false), after: scene(1,true), geometry: [gateX,y,ringOffset,obstacles], colours };
}

const summary = {};
for (const family of families) {
  const geometries = new Set(), presentations = new Set();
  const offers = {};
  let registered = 0, usefulOffers = 0, rightLaw = 0, unsafeOffers = 0;
  for (let i=0; i<1024; i++) {
    const world = make(family);
    geometries.add(JSON.stringify(world.geometry));
    presentations.add(JSON.stringify([world.pitch,world.turn,world.reflected,world.phase,world.colours,world.commands]));
    const coverage = registerCoverage(world.before, world.selected, world.source, world.destination, 'selection');
    if (!coverage) continue;
    registered++;
    const gated = proposeCoverage(coverage, world.selected, [...world.commands, 'ACTION6'], 25, 240);
    if (gated) unsafeOffers++;
    observeCoverage(coverage, world.selected, world.after, world.commands[0], 'verified_motion');
    const samples = coverage.observations[1];
    const inferred = inferPieceLaw(samples);
    const expected = family === 'traction' ? 'pull' : family === 'contact' ? 'push' : family;
    if (samples.some(sample => sample.moved) && inferred.kind === expected) rightLaw++;
    if (readCoverage(coverage, world.after)?.active !== 1) continue;
    const proposal = proposeCoverage(coverage, world.after, [...world.commands, 'ACTION6'], 25, 240);
    const outcome = proposal?.purpose ?? 'no_offer';
    offers[outcome] = (offers[outcome] ?? 0) + 1;
    if (proposal && proposal.evidence.includes('verified_motion') && proposal.purpose === 'measure_direction_for_coverage') usefulOffers++;
    if (proposal && (family === 'stationary' || family === 'ambiguous_selection')) unsafeOffers++;
  }
  summary[family] = { cases: 1024, registered, rightLaw, usefulOffers, unsafeOffers,
    geometries: geometries.size, presentations: presentations.size, offers };
}
const translationSeed = 87438897;
const translateDraw = seededDraw(translationSeed);
const translation = { seed: translationSeed, cases: 4096, correct: 0, dependencyCases: 0, blockedChains: 0 };
const graphs = new Set();
for (let trial = 0; trial < translation.cases; trial++) {
  const width = 5 + translateDraw(6), height = 3 + translateDraw(5);
  const axis = [[1,0],[-1,0],[0,1],[0,-1]][translateDraw(4)];
  const occupied = new Set(), proposals = new Map();
  for (let i = 0; i < width * height; i++) {
    if (translateDraw(4) >= 2) continue;
    occupied.add(i);
    const x = i % width + axis[0], y = Math.floor(i / width) + axis[1];
    if (x >= 0 && x < width && y >= 0 && y < height && translateDraw(5) > 0)
      proposals.set(i, y * width + x);
  }
  const actual = closeParallelTranslation(occupied, proposals);
  const expected = new Map();
  const blocked = new Set();
  for (const [from, to] of proposals) {
    let next = to;
    while (occupied.has(next) && proposals.has(next)) next = proposals.get(next);
    if (!occupied.has(next)) expected.set(from, to);
    else if (proposals.has(to)) blocked.add(from);
  }
  assert.deepEqual([...actual], [...expected]);
  translation.correct++;
  if ([...proposals.values()].some(to => proposals.has(to))) translation.dependencyCases++;
  if (blocked.size) translation.blockedChains++;
  graphs.add(JSON.stringify([width,height,axis,[...occupied],[...proposals]]));
}
translation.distinctGraphs = graphs.size;

const raySeed = 3207799807;
const rayDraw = seededDraw(raySeed);
const rayFamilies = ['transparent', 'opaque', 'no_landing', 'closed_gate', 'open_gate'];
const optical = { seed:raySeed, cases:4096, correct:0, families:Object.fromEntries(rayFamilies.map(name => [name,0])) };
const axes = [1, -1, 64, -64];
for (let trial=0; trial<optical.cases; trial++) {
  const family = rayFamilies[trial % rayFamilies.length];
  const from = axes[rayDraw(4)], outgoing = axes.filter(axis => Math.abs(axis) !== Math.abs(from))[rayDraw(2)];
  const span = 2 + rayDraw(7), mirror = 15 + rayDraw(33) + (15 + rayDraw(33)) * 64;
  const origin = mirror + from * span, target = mirror + outgoing * span;
  const floor = new Set([mirror,origin]);
  const transparent = new Set();
  for (let offset=1; offset<span; offset++) {
    for (const axis of [from,outgoing]) (rayDraw(2) ? floor : transparent).add(mirror+axis*offset);
  }
  if (family === 'no_landing') transparent.add(target);
  else floor.add(target);
  const testCell = mirror + (1 + rayDraw(span-1))*outgoing;
  const gates = [];
  if (family === 'opaque') {
    floor.delete(testCell);
    transparent.delete(testCell);
  }
  if (family === 'closed_gate' || family === 'open_gate')
    gates.push({cell:testCell,closedWhenPressed:family === 'open_gate'});
  const model = {floor,water:new Set(),gates,plate:null,goals:[],arms:[[from,outgoing]],controls:[[]],
    capacity:[0],trigger:'signal',rayTransparent:transparent};
  const steps = relaySingleSteps(model,{actors:[origin],loads:[],reflectors:[mirror],supports:[]});
  if (family === 'transparent' || family === 'open_gate') assert.deepEqual(steps[0]?.after.actors,[target]);
  else assert.deepEqual(steps,[]);
  optical.correct++;
  optical.families[family]++;
}

writeFileSync(output, JSON.stringify({ seed, families:summary, translation, optical }, null, 2) + '\n', { flag: 'wx' });
