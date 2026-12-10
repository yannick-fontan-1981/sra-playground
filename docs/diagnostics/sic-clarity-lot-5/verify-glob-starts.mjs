// Offline cross-check of the first ten decisions, independent of any later win.
// Run after verify-glob-replay.py. Arguments: native ZIP, full SHA, ZIP SHA256.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fixedActive, fixedBands, fixedConnectedPorts, fixedFill, fixedPortRule,
  fixedProgramSamples, measureFixedScene } from '../../../src/logos-engine/v6-fixed-origin.ts';
import { programOriginExplanation, composeProgramOriginReturn, readProgramOriginReturn } from '../../../src/sic/program-origin-explanation.ts';
import { captureChoiceRationale } from '../../../src/sic/choice-rationale.ts';
import { renderSentence } from '../../../src/sic/reasoning-english.ts';

const [file, sourceSha, digest] = process.argv.slice(2);
const sha = data => createHash('sha256').update(data).digest('hex');
const extract = suffix => execFileSync('unzip', ['-p', file, 'series-glob.jsonl.' + suffix], { maxBuffer: 128 * 1024 * 1024 });
assert.equal(sha(readFileSync(file)), digest);
const document = JSON.parse(extract('pairs.json'));
assert.equal(document.sourceSha, sourceSha);
const pairs = document.pairs.slice(0, 10), data = extract('audit.jsonl');
assert.equal(pairs.length, 10);
const audit = pairs.map(({ evidence: e }) => {
  const bytes = data.subarray(e.offset, e.offset + e.bytes);
  assert.equal(sha(bytes), e.sha256);
  const row = JSON.parse(bytes);
  assert.equal(row.sourceSha, sourceSha);
  return row;
});
const center = ([l,t,r,b]) => [Math.floor((l+r)/2), Math.floor((t+b)/2)];
const display = point => point.map(x => x+1);
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const tested = [];
for (const [index, pair] of pairs.entries()) {
  const r = audit[index], f = pair.choiceFacts, e = pair.evidence;
  const before = r.publicBefore.frame, after = r.publicAfter.frame, frames = r.publicAfter.frames;
  const layout = measureFixedScene(before), nodes = layout.nodes.map(center);
  const locate = p => nodes.findIndex(n => same(n, p));
  const start = locate(f.origin), target = locate(f.target), fill = i => fixedFill(before, layout.nodes[i]);
  const positions = ids => ids.map(i => display(nodes[i]));
  assert.ok(start >= 0 && target >= 0 && start !== target);
  assert.deepEqual(layout.word, f.word);
  assert.deepEqual(nodes, f.nodes);
  assert.deepEqual(layout.boxes, f.instructionBoxes);
  assert.equal(r.sequence, index+1);
  const draft = programOriginExplanation(f, e.cited);
  assert.deepEqual(draft, r.rawChoice);
  const captured = captureChoiceRationale(draft, r.summary.choice.capturedAt);
  assert.deepEqual(captured, r.summary.choice);
  const render = c => renderSentence(c, r.publicBefore.palette);
  assert.equal(render(captured.clause), pair.composed.why);
  assert.equal(render(captured.expected), pair.composed.check);
  const obs = readProgramOriginReturn(r.receipt.nativeCheck.observationFacts, e.beforeRef, e.afterRef);
  assert.equal(render(composeProgramOriginReturn(obs)), pair.proposedObserved);
  assert.equal(r.summary.result, pair.inherited.observed);
  const rec = { action: index+1, level: pair.level, origin: display(f.origin), target: display(f.target),
    priorRefs: e.cited, observationRef: e.afterRef, sourceRow: e.sha256, immediate: true };
  if (!f.placed) {
    assert.equal(pair.command.id, 6);
    assert.deepEqual([pair.command.data.x,pair.command.data.y], f.origin);
    const placed = measureFixedScene(after);
    assert.deepEqual(placed.word, layout.word);
    assert.deepEqual(placed.boxes, layout.boxes);
    assert.deepEqual(placed.nodes, layout.nodes);
    assert.deepEqual(layout.nodes.flatMap((bounds,i) => fixedFill(after,bounds) === fill(i) ? [] : [i]), [start]);
    assert.equal(fixedFill(after, layout.nodes[start]), obs.placement.color);
    assert.ok(obs.placement.confirmed);
    rec.unchangedOtherNodes = nodes.length-1;
    rec.unchangedShapes = layout.word.length;
  } else {
    assert.equal(pair.command.id, f.launch);
    assert.equal(pairs[index-1].evidence.afterRef, e.beforeRef);
    if (f.comparison?.measuredBy) {
      const { measuredBy, ...projected } = f.comparison;
      assert.deepEqual(projected, pairs[index-1].choiceFacts.comparison);
      assert.equal(measuredBy, pairs[index-1].evidence.beforeRef);
      assert.deepEqual(f.previousTrial, pairs[index-1].choiceFacts.previousTrial);
      assert.ok(e.cited.includes(measuredBy) && e.cited.includes(f.previousTrial.beforeRef));
      rec.retainedTrial = index-1;
    } else assert.deepEqual(f.comparison, pairs[index-1].choiceFacts.comparison);
    const activeAt = (frame, step, p) => {
      const raster = frames[frame-1];
      assert.notDeepEqual(raster, after);
      assert.equal(fixedActive(raster, layout), step-1);
      assert.deepEqual(layout.nodes.flatMap((bounds,i) => fixedFill(raster,bounds) === fill(start) ? [i] : []), [locate(p)]);
      return { frame, step, site: display(p) };
    };
    rec.samples = obs.moves.map(m => activeAt(m.frame, m.instruction, m.to));
    if (obs.viaMark) rec.mark = activeAt(obs.viaMark.frame, obs.viaMark.instruction, obs.viaMark.point);
    if (obs.destinationWitness) rec.arrival = activeAt(obs.destinationWitness.frame, obs.destinationWitness.instruction, f.target);
  }
  if (f.probe) {
    const band = fixedBands(layout.nodes).slice(1,-1).sort((a,b) => b.length-a.length)[0];
    const candidates = band.map((node,i) => ({ node, rank: Math.abs(i-(band.length-1)/2) }))
      .filter(({node}) => !f.attempted.includes(node) && fill(node) === layout.common_fill)
      .sort((a,b) => a.rank-b.rank || nodes[a.node][0]-nodes[b.node][0]);
    assert.deepEqual(f.probe.band, band);
    assert.deepEqual(f.probe.candidates, candidates);
    assert.equal(start, candidates[0].node);
    rec.band = positions(band);
    rec.eligible = positions(candidates.map(c => c.node));
    rec.nearest = positions(candidates.filter(c => c.rank === candidates[0].rank).map(c => c.node));
  }
  if (f.previousTrial && !f.placed) {
    const prev = audit[index-1], t = f.previousTrial, color = fixedFill(prev.publicBefore.frame, layout.nodes[t.origin]);
    assert.equal(t.afterRef, r.decisionRef);
    assert.equal(t.beforeRef, prev.decisionRef);
    const trace = [prev.publicBefore.frame,...prev.publicAfter.frames].map(raster => {
      const occupied = layout.nodes.flatMap((bounds, i) => fixedFill(raster, bounds) === color ? [i] : []);
      return { active: fixedActive(raster, layout), node: occupied.length === 1 ? occupied[0] : null };
    });
    assert.deepEqual(fixedProgramSamples({ layout, trace }), t.samples);
    assert.deepEqual(t.moves, pairs[index-1].observationFacts.moves);
    rec.usedTrial = index;
    if (t.interruption) {
      assert.equal(fill(t.interruption.node), t.interruption.fill);
      assert.deepEqual(t.moves.at(-1).to, nodes[t.interruption.node]);
      assert.ok(t.moves.length < layout.word.length && layout.nodes.every((_,i) => fill(i) !== color));
      assert.deepEqual(f.repeat.blocked, layout.nodes.flatMap((_,i) => fill(i) === t.interruption.fill ? [i] : []));
      assert.deepEqual(f.repeat.alternatives.map(o => o.origin), [start]);
      rec.excluded = positions(f.repeat.blocked);
      rec.repeatTest = positions(f.repeat.nodes);
    }
  }
  if (!f.placed && f.comparison) {
    // Re-project from the retained rules and the BEFORE raster, never from the winning route.
    const tables = new Map();
    for (const [token,rules] of Object.entries(f.rules)) {
      if (!rules.length) continue;
      assert.equal(rules.length,1);
      const rule = rules[0];
      tables.set(token,rule[0] === 'connected_neighboring_band'
        ? fixedConnectedPorts(before, layout.nodes, rule[1], true)
        : fixedPortRule(layout.nodes, rule).map(n => [n]));
    }
    if (f.novel) {
      const n = layout.word.findIndex(token => !tables.has(token));
      assert.equal(n, layout.word.length-1);
      assert.equal(f.comparison.stationaryPrefix,n);
      for (const token of layout.word.slice(0,n)) {
        assert.ok(tables.get(token)[start].every(next => (next ?? start) === start));
      }
      assert.equal(f.novel.alternatives[0].origin,start);
      assert.equal(f.novel.movement,1);
      assert.ok(f.novel.alternatives.slice(1).every(o => o.movement > f.novel.movement));
      rec.distinctNodesAwayFromStart = f.novel.alternatives.map(o => o.movement);
      rec.stationaryPrefix = n;
    } else {
      const paths = new Map();
      for (let i=0; i<nodes.length; i++) {
        if (fill(i) !== layout.common_fill || f.attempted.includes(i)) continue;
        let current = [i];
        const path = [];
        for (const token of layout.word) {
          current = [...new Set(current.flatMap(n => tables.get(token)[n]))];
          if (current.includes(null) || !current.length) break;
          path.push(current);
        }
        if (path.length === layout.word.length && same(current,[target])) paths.set(i,path);
      }
      assert.deepEqual(f.comparison.compatible,[...paths.keys()]);
      rec.compatible = positions([...paths.keys()]);
      if (paths.size === 1) {
        assert.deepEqual(f.comparison.path, paths.get(start));
        rec.loopSites = f.comparison.loops.map((loop,i) => {
          assert.equal(loop[0], paths.get(start)[0][i]);
          assert.equal(loop.length,layout.word.length-1);
          assert.equal(loop.at(-1),loop[0]);
          for (let k=1; k<loop.length; k++) assert.deepEqual(tables.get(layout.word[k])[loop[k-1]], [loop[k]]);
          assert.deepEqual(tables.get(layout.word.at(-1))[loop.at(-1)],[target]);
          return positions(loop);
        });
      }
    }
  }
  tested.push(rec);
}
assert.deepEqual(tested.filter(r => r.usedTrial).map(r => [r.usedTrial,r.action]), [[2,3],[8,9]]);
assert.ok(tested[9].mark.frame < tested[9].arrival.frame && tested[9].mark.step === tested[9].arrival.step);
console.log(JSON.stringify({sourceSha, artifactSha256:digest, game:'GLOB', coordinateBase:1, frameBase:1,
  scope:'Ten pre-command choices and immediate observations. Separate text review and common admission required.',tested},null,2));
