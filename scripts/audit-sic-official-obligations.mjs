/** Audit archived evidence without importing a level, a game core, or a solver. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

const [output, markerLedger] = process.argv.slice(2);
assert.ok(output);
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const decode = async path => JSON.parse(await read(path));
async function optional(path) {
  try { return await decode(path); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = values => [...values].sort();
const noPositions = { actions: false, coordinates: false, stageTurns: false, stageLabels: false };

// Interpret literals only. The AST parser never evaluates game or level code.
function literal(node) {
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) {
    const entries = node.properties.map(property => {
      assert.ok(ts.isPropertyAssignment(property));
      assert.ok(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name));
      return [property.name.text, literal(property.initializer)];
    });
    assert.equal(new Set(entries.map(([name]) => name)).size, entries.length);
    return Object.fromEntries(entries);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return literal(node.expression);
  throw new Error('Nonliteral syntax in published level: ' + ts.SyntaxKind[node.kind]);
}

function publishedLevels(source, game) {
  const module = ts.createSourceFile('levels.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const declarations = module.statements.filter(ts.isVariableStatement).flatMap(row => [...row.declarationList.declarations]);
  const selected = declarations.filter(row => ts.isIdentifier(row.name) && row.name.text === game + '_LEVELS');
  assert.equal(selected.length, 1, game + ' level declaration');
  const specs = literal(selected[0].initializer);
  assert.equal(specs.length, 8, game + ' levels');
  return specs;
}

function movement(before, after, position = item => item) {
  const positions = items => new Set(items.map(item => JSON.stringify(position(item))));
  const first = positions(before), second = positions(after);
  assert.equal(first.size, before.length);
  assert.equal(second.size, after.length);
  return { appeared: [...second].filter(item => !first.has(item)).length,
    disappeared: [...first].filter(item => !second.has(item)).length };
}

const samePoint = (a, b) => a.x === b.x && a.y === b.y;

// Relax actor, stone and enemy collisions. Keep initial support locations fixed
// and grant every platform and gate access. Connectivity can then disprove
// walking alone even in this more permissive world.
function relaxedMovementCuts(spec) {
  const { rows, platforms = [], gates = [] } = spec;
  const width = rows[0].length;
  assert.ok(rows.every(row => row.length === width));
  const id = ({ x, y }) => y * width + x;
  const availablePlatforms = new Set(platforms.map(platform => id(platform.at)));
  const floor = [...rows.join('')].map((glyph, at) =>
    glyph !== '#' && (glyph !== '~' || availablePlatforms.has(at)));
  const actors = [...rows.join('')].flatMap((glyph, at) => 'WTZBM'.includes(glyph) ? [at] : []);
  const goals = [...rows.join('')].flatMap((glyph, at) => glyph === 'g' ? [at] : []);
  assert.ok(actors.length > 0 && actors.length === goals.length);

  function deficit(excluded) {
    const component = Array(floor.length).fill(-1);
    let serial = 0;
    for (const [start, allowed] of floor.entries()) {
      if (!allowed || start === excluded || component[start] !== -1) continue;
      const queue = [start];
      component[start] = serial;
      for (const at of queue) {
        const x = at % width, y = Math.floor(at / width);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, next = ny * width + nx;
          if (nx < 0 || nx >= width || ny < 0 || ny >= rows.length || next === excluded
            || !floor[next] || component[next] !== -1) continue;
          component[next] = serial;
          queue.push(next);
        }
      }
      serial++;
    }
    const demands = Array(serial).fill(0);
    let excludedGoals = 0;
    for (const goal of goals) {
      if (component[goal] < 0) excludedGoals++;
      else demands[component[goal]]++;
    }
    for (const actor of actors) if (component[actor] >= 0) demands[component[actor]]--;
    return excludedGoals + demands.reduce((sum, balance) => sum + Math.max(0, balance), 0);
  }

  const minimumArrivalsOutsideInitialComponent = deficit(-1);
  const conditionalCutSites = [...gates.map((gate, i) => ['gate', i + 1, gate]),
    ...platforms.map((platform, i) => ['platform', i + 1, platform])]
    .flatMap(([kind, slot, device]) => {
      const site = id(device.at);
      if (actors.includes(site)) return [];
      const extra = deficit(site) - minimumArrivalsOutsideInitialComponent;
      assert.ok(extra >= 0);
      return extra ? [{ kind, slot, role: goals.includes(site) ? 'goal_site' : 'transit_site',
        additionalArrivalsRequiredWithoutSite: extra }] : [];
    });
  return { minimumArrivalsOutsideInitialComponent, conditionalCutSites };
}

function checkpoint(previous, next, aliases) {
  const actors = next.heroes.map(hero => hero.kind);
  assert.equal(new Set(actors).size, actors.length);
  assert.equal(new Set(next.heroes.map(hero => JSON.stringify(hero.at))).size, actors.length);
  assert.ok(Object.values(next.circuits).every(value => typeof value === 'boolean'));
  const pressures = ordered(Object.keys(next.circuits).filter(id => next.circuits[id]).map(id => aliases.get(id)));
  assert.ok(pressures.every(id => id !== undefined));
  if (!previous) return { observedRoles: ordered(actors), pressureHeld: pressures };
  assert.deepEqual(ordered(actors), ordered(previous.heroes.map(hero => hero.kind)));
  assert.deepEqual(ordered(Object.keys(next.circuits)), ordered(Object.keys(previous.circuits)));
  const moved = ordered(next.heroes.filter(hero => !samePoint(hero.at,
    previous.heroes.find(candidate => candidate.kind === hero.kind).at)).map(hero => hero.kind));
  const resources = Object.fromEntries(['stones', 'supports', 'monsters', 'mirrors'].flatMap(kind => {
    const delta = kind === 'mirrors' ? movement(previous.mirrors, next.mirrors, item => item.at) : movement(previous[kind], next[kind]);
    return delta.appeared || delta.disappeared ? [[kind, delta]] : [];
  }));
  const rotated = next.mirrors.filter(mirror => previous.mirrors.some(candidate =>
    samePoint(candidate.at, mirror.at) && candidate.facing !== mirror.facing)).length;
  const changed = Object.entries(next.circuits).filter(([id, value]) => previous.circuits[id] !== value);
  return { moved, resources, rotated, pressureOn: ordered(changed.filter(([, value]) => value).map(([id]) => aliases.get(id))),
    pressureOff: ordered(changed.filter(([, value]) => !value).map(([id]) => aliases.get(id))) };
}

const reportDir = 'docs/diagnostics/sic-plan-arbitration/';
const old = markerLedger ? JSON.parse(await readFile(markerLedger, 'utf8'))
  : await decode(reportDir + 'cycle-29-registre-couverture-ss10-ss25.json');
const oldLevels = new Map(old.levels.map(row => [row.game + '/' + row.level, row]));
const levels = [];
const reviewKinds = new Map();

const knownStatuses = new Set(['unsolvable', 'solved', 'limit']);
function review(path, rows, level, hashBound) {
  return rows.flatMap((row, i) => {
    if (row.level !== undefined && row.level !== level) return [];
    assert.ok(knownStatuses.has(row.status), String(row.status));
    const outcome = { unsolvable: 'queue_exhausted', solved: 'alternative_wins', limit: 'inconclusive_limit' }[row.status];
    return [{ kind: 'global_rule_restriction', path, index: i + 1, exactCurrentMap: hashBound,
      outcome, label: row.name ?? row.label }];
  });
}

for (let number = 10; number <= 25; number++) {
  const game = 'SS' + number, directory = 'experiments/sinking-star-ss' + number + '/';
  const [source, published, authorRoutes, designReview] = await Promise.all([
    read(directory + 'src/levels.ts'), optional(directory + 'validation/levels-report.json'),
    decode(directory + 'tests/witnesses.json'), optional(directory + 'validation/design-report.json'),
  ]);
  const specs = publishedLevels(source, game);
  const necessityFiles = number === 10 ? await Promise.all([
    'level1-necessity.json', 'levels2-4-necessity.json', 'level5-necessity.json',
  ].map(async name => ({ path: directory + 'reference/' + name, data: await decode(directory + 'reference/' + name) }))) : [];
  assert.equal(authorRoutes.length, 8);
  for (const [i, spec] of specs.entries()) {
    const level = i + 1;
    const author = await decode(directory + 'reference/level' + level + '-design.json');
    assert.deepEqual(author.spec, spec, game + '/' + level + ' source/design discrepancy');
    const witness = authorRoutes.find(row => row.level === level);
    assert.deepEqual(author.actions, witness.actions, game + '/' + level + ' author witness discrepancy');
    const archived = published?.levels.find(row => row.level === level);
    const specDigest = hash(spec), actionDigest = hash(witness.actions);
    const archiveBound = archived?.mapSha256 === specDigest && archived.witnessSha256 === actionDigest
      && archived.solved === true;
    const stageCountMatchesArchive = archiveBound && archived.recordedStages === author.stages.length;
    const design = designReview?.levels?.find(row => row.level === level);
    const reviewBound = design?.mapSha256 === specDigest
      && (design.actionsSha256 === undefined || design.actionsSha256 === actionDigest);
    const aliases = new Map((spec.circuits ?? []).map(({ id }, slot) => [id, 'C' + (slot + 1)]));
    const topology = (spec.circuits ?? []).map(circuit => ({
      id: aliases.get(circuit.id), requiredButtons: circuit.buttons.length,
      gateConditions: ordered((spec.gates ?? []).filter(gate => gate.circuit === circuit.id).map(gate => gate.closedWhen)),
      platformConditions: ordered((spec.platforms ?? []).filter(platform => platform.circuit === circuit.id)
        .map(platform => platform.activeWhen)),
    }));
    assert.ok(author.stages.length > 0);
    const checkpoints = author.stages.map((stage, slot) => {
      assert.ok(Number.isInteger(stage.turn) && stage.turn >= 0 && stage.turn <= witness.actions.length);
      const previous = author.stages[slot - 1];
      if (previous) assert.ok(stage.turn >= previous.turn);
      return checkpoint(previous, stage, aliases);
    });
    const reviews = [];
    for (const { path, data } of necessityFiles) {
      if (data.level !== undefined && data.level !== level && data.level !== spec.id) continue;
      reviews.push(...review(path, data.ablations ?? data.results, level,
        (data.specSha256 ?? data.mapSha256) === specDigest));
    }
    for (const [j, item] of (design?.localChecks ?? []).entries()) {
      assert.ok(typeof item.scope === 'string' && item.scope.length > 0);
      reviews.push({ kind: 'local_branch_or_witness_check', index: j + 1, exactCurrentMap: reviewBound });
    }
    for (const [j, item] of (designReview?.counterBranches ?? []).entries()) {
      if (item.level !== level) continue;
      reviews.push({ kind: 'local_counter_branch', index: j + 1, exactCurrentMap: reviewBound,
        outcome: item.complete ? 'alternative_wins' : 'local_result_only' });
    }
    for (const item of reviews) reviewKinds.set(item.kind, (reviewKinds.get(item.kind) ?? 0) + 1);
    const indexed = oldLevels.get(game + '/' + level);
    assert.ok(indexed);
    const independentlyCheckedStageCount = reviewBound && Array.isArray(design.stages)
      && design.stagesChecked === author.stages.length && design.stages.length === author.stages.length
      && design.stages.every((stage, j) => {
        const original = author.stages[j];
        return stage.turn === original.turn && stage.label === original.label
          && /^[0-9a-f]{64}$/.test(stage.physicalStateSha256)
          && hash(stage.circuits) === hash(original.circuits);
      }) ? author.stages.length : 0;
    levels.push({ game, level, sourceSpecSha256: specDigest, witnessSha256: actionDigest,
      archivedWin: archiveBound ? 'hash_bound' : 'without_published_hash_bound_report',
      completionUndo: archiveBound && archived.completionUndo === true,
      stageCountMatchesArchive, independentlyCheckedStageCount,
      sourceDesignMatch: true, topology, relaxedMovement: relaxedMovementCuts(spec), checkpoints, reviews,
      indicators: { published: indexed.marked, locallyCertified: indexed.locallyCertified },
      exhaustiveLevelRequirements: 'open', matchedSicLevelCertificate: 'absent',
    });
  }
}

assert.equal(levels.length, 128);
const coverage = {
  levels: levels.length, exactSourceDesignBindings: levels.filter(row => row.sourceDesignMatch).length,
  hashBoundAuthorWins: levels.filter(row => row.archivedWin === 'hash_bound').length,
  hashBoundCompletionUndo: levels.filter(row => row.completionUndo).length,
  orderedCheckpoints: levels.reduce((sum, row) => sum + row.checkpoints.length, 0),
  checkpointsOnHashBoundArchivesWithMatchingCount: levels.reduce((sum, row) =>
    sum + (row.stageCountMatchesArchive ? row.checkpoints.length : 0), 0),
  checkpointsInBoundIndependentStageReview: levels.reduce((sum, row) => sum + row.independentlyCheckedStageCount, 0),
  walkingAloneRuledOutWithAllDevicesAvailable: levels.filter(row =>
    row.relaxedMovement.minimumArrivalsOutsideInitialComponent > 0).length,
  levelsWithConditionalSiteCut: levels.filter(row => row.relaxedMovement.conditionalCutSites.length > 0).length,
  conditionalSiteCuts: levels.reduce((sum, row) => sum + row.relaxedMovement.conditionalCutSites.length, 0),
  conditionalTransitSiteCuts: levels.reduce((sum, row) => sum + row.relaxedMovement.conditionalCutSites.filter(x =>
    x.role === 'transit_site').length, 0),
  reviews: Object.fromEntries(reviewKinds),
  boundRuleAblationsExhausted: levels.reduce((sum, row) => sum + row.reviews.filter(x =>
    x.kind === 'global_rule_restriction' && x.exactCurrentMap && x.outcome === 'queue_exhausted').length, 0),
  boundLevelsWithExhaustion: levels.filter(row => row.reviews.some(x => x.kind === 'global_rule_restriction'
    && x.exactCurrentMap && x.outcome === 'queue_exhausted')).length,
  completeNecessaryAndAlternativeGraphs: 0,
  exhaustiveNeedDenominator: null,
  matchedSicLevelCertificates: 0,
};
const rows = levels.map(row => '    ' + JSON.stringify(row));
await writeFile(output, '{\n  "coverage": ' + JSON.stringify(coverage) + ',\n  "contains": ' + JSON.stringify(noPositions)
  + ',\n  "levels": [\n' + rows.join(',\n') + '\n  ]\n}\n');
console.log(JSON.stringify(coverage));
