import assert from 'node:assert/strict';

// Replay-specific checks on the archived images. All coordinates here are zero-based.
export function verifyLastSeries(game, packet, reading) {
  const ref = n => packet(n).receipt.nativeCheck.observationRef;
  const checkPrior = (p, earlier, value) => {
    assert.ok(earlier < p.action && value && p.evidence.includes(value));
    assert.equal(value, ref(earlier));
  };
  if (game === 'SYME') {
    assert.equal(reading.length, 78);
    assert.ok(reading.every(row => row.candidate.Check === null));
    const prior = packet(26), next = packet(27), last = packet(78);
    assert.equal(prior.after.frame[22][16], 8);
    assert.deepEqual(prior.after.frame, next.before.frame);
    assert.equal(next.decisionRef, ref(26));
    assert.deepEqual(next.facts.sources, [{ point: [44,26], value: 9 }]);
    assert.equal(next.before.frame[26][44], 9);
    assert.equal(next.after.frames[1][30][16], 9);
    assert.deepEqual(last.facts.sources.map(s => s.point), [[8,22],[52,22],[8,34]]);
    assert.deepEqual(last.facts.priorRewrites.map(r => r.actual), [10,12,10,10,10,10]);
    assert.equal(last.facts.effectKnown, false);
    assert.equal(last.facts.expected, 9);
    for (const { point: [x,y], value } of last.facts.sources) {
      assert.equal(value, 9);
      assert.equal(last.before.frame[y][x], value);
      assert.equal(last.after.frames[1][y][x], value);
    }
    // A flash later in the completion animation is not a local repair.
    const [cx, cy] = last.facts.point;
    let local = 0, other = 0;
    last.after.frames[1].forEach((row, y) => row.forEach((ink, x) => {
      if (ink === last.before.frame[y][x]) return;
      if (y >= cy && y < cy + 3 && x >= cx && x < cx + 3) {
        assert.equal(ink, 9);
        local++;
      } else other++;
    }));
    assert.deepEqual([local, other], [9, 3]);
    return;
  }
  if (game === 'TN36') {
    assert.equal(reading.length, 138);
    for (let n = 65; n <= 70; n++) {
      const p = packet(n), f = p.facts;
      assert.equal(f.routeSelection.edits, 14);
      assert.equal(f.remainingEdits, 71 - n);
      assert.equal(f.column, 5);
      assert.equal(f.bit, n - 65);
      checkPrior(p, 55, f.effect.ref);
      assert.equal(f.effect.hue, f.goalPose.hue);
      assert.deepEqual(f.selected, [p.command.data.x, p.command.data.y]);
      const [l,t,r,b] = f.settingBox;
      let changed = 0, meter = 0;
      p.after.frame.forEach((row,y) => row.forEach((ink,x) => {
        if (p.before.frame[y][x] === ink) return;
        if (y === 1) { meter++; return; }
        assert.ok(l <= x && x <= r && t <= y && y <= b);
        assert.equal(p.before.frame[y][x], 1);
        assert.equal(ink, 5);
        changed++;
      }));
      assert.deepEqual([changed, meter], [3, 1]);
    }
    const p = packet(138), f = p.facts;
    checkPrior(p, 103, f.wait.ref);
    checkPrior(p, 114, f.hazard.ref);
    assert.deepEqual(f.hazard.steps.map(s => s.instruction), [2,3,4,5]);
    assert.deepEqual(f.program, f.wanted);
    assert.equal(f.program[3], f.wait.word);
    let [x,y] = f.start.at;
    for (const [i, word] of f.program.entries()) {
      if (word !== f.wait.word) {
        const motion = f.effects.find(effect => effect.word === word);
        checkPrior(p, [102,124,102,null,102,132][i], motion.ref);
        x += motion.motion[0];
        y += motion.motion[1];
      } else assert.equal(i, 3);
      assert.deepEqual(f.path[i], [x,y]);
      assert.ok(!f.hazard.steps.some(s => s.instruction === i && s.cells.some(([a,b]) => x === a && y === b)));
      const center = axis => f.origin[axis] + f.size * [x,y][axis] + Math.floor((f.size-1)/2);
      assert.equal(p.after.frames[i+1][center(1)][center(0)], 11);
    }
    assert.deepEqual([x,y], f.target);
    assert.deepEqual(f.path[2], f.path[3]);
    assert.equal(p.after.levelsCompleted, 7);
    return;
  }
  assert.equal(game, 'WEAV');
  assert.equal(reading.length, 199);
  const matches = (p, frame) => {
    const { reference } = p.facts.scene;
    const [rx, ry] = p.proposal.sicSituationCard.reference;
    let result = 0;
    reference.forEach((row,y) => row.forEach((ink,x) => {
      assert.equal(p.before.frame[ry+2*y][rx+2*x], ink);
      if (frame[20+6*y][20+6*x] === ink) result++;
    }));
    return result;
  };
  for (const n of [18,19,21,22,23,25,26,27]) {
    const p = packet(n);
    checkPrior(p, 5, p.facts.pair.proof);
    assert.equal(p.facts.pair.owner, 0);
  }
  for (const n of [19,23,27]) {
    const p = packet(n);
    assert.equal(matches(p, p.after.frames[0]), 9);
    assert.equal(p.after.levelsCompleted, n === 27 ? 1 : 0);
  }
  const sample = packet(45), row = packet(179), last = packet(199);
  assert.equal(sample.after.frames[0][20][20], 10);
  assert.equal(sample.facts.axis, 1);
  checkPrior(last, 45, last.facts.pair.proof);
  assert.deepEqual(last.facts.pair.commands, ['ACTION2','ACTION4']);
  assert.equal(last.facts.pair.owner, 1);
  assert.equal(row.after.frames[0][38][38], 10);
  assert.equal(last.facts.desired, 14);
  assert.equal(last.after.frames[0][38][38], 14);
  assert.equal(matches(last, last.before.frame), 15);
  assert.equal(matches(last, last.after.frames[0]), 16);
  assert.equal(last.after.levelsCompleted, 6);
}

// The first matching frame is evidence of a color match, not a completion signal.
export function verifyCentersSupplement(supplement, reading, digest) {
  assert.equal(supplement.sourceSha, reading[0].proof.sourceSha);
  assert.equal(supplement.runId, 48583312102);
  assert.deepEqual(supplement.actions.map(p => p.action), [16,17,19,20,23,24,27,75,76,79]);
  for (const p of supplement.actions) {
    assert.deepEqual(p.proof, reading[p.action-1].proof);
    for (const key of ['before','after','summary']) assert.equal(digest(p[key]),p.proof[key+'Sha256']);
    const { origin, pitch, size } = p.layout;
    const f = p.summary.choice.facts;
    const matched = frame => f.scene.reference.reduce((sum,row,y) => sum + row.filter((ink,x) =>
      frame[origin[1]+pitch[1]*y+Math.floor(size[1]/2)][origin[0]+pitch[0]*x+Math.floor(size[0]/2)] === ink).length,0);
    const startsMatched = [17,20,24,76].includes(p.action);
    assert.equal(matched(p.before.frame), startsMatched ? 9 : 8);
    assert.equal(matched(p.after.frames[0]), startsMatched ? 8 : 9);
    if (startsMatched) {
      assert.ok(f.selecting);
      assert.ok(f.progress < f.length);
    }
    assert.equal(p.after.levelsCompleted - p.before.levelsCompleted, [27,79].includes(p.action) ? 1 : 0);
  }
}
