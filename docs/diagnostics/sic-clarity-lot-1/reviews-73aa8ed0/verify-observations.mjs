// Independent checks on the three frozen sessions. Does not run SIC or assign any verdict.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const read = path => readFileSync(new URL(path, import.meta.url));
const sourceSha = '73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817';
const canonical = value => !value || typeof value !== 'object' ? value
  : Array.isArray(value) ? value.map(canonical)
    : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
const hash = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');

function verifySession(game) {
  const proof = JSON.parse(gunzipSync(read('../native-73aa8ed0/' + game + '-source-proof.json.gz')));
  const review = JSON.parse(read(game + '-editorial-73aa8ed0.json'));
  assert.equal(proof.sourceSha, sourceSha);
  assert.equal(review.sourceSha, sourceSha);
  assert.equal(review.examples.length, 3 * proof.examples.length);
  let references = 0;
  for (const [i, action] of proof.examples.entries()) {
    assert.equal(action.sequence, i + 1);
    assert.equal(action.choice.capturedAt.sequence, i);
    assert.equal(hash(action.publicBefore), action.publicBeforeSha256);
    assert.equal(hash(action.publicAfter), action.publicAfterSha256);
    if (i) assert.equal(proof.examples[i - 1].publicAfterSha256, action.publicBeforeSha256);
    for (const key of ['capturedBeforeCommand', 'evidenceAvailableBeforeCommand',
      'sourceFactsComposeText', 'capturedClauseRendersExactText']) assert.equal(action.machineChecks[key], true);
    for (const [j, channel] of ['reason', 'expectation', 'result'].entries()) {
      const row = review.examples[3 * i + j];
      assert.equal(row.channel, channel);
      assert.equal(row.sequence, action.sequence);
      assert.equal(row.composedText, action.phrases[channel]);
      assert.equal(row.legacyText, action.legacy[channel]);
      assert.ok(row.reviewedSourceFacts.length);
      for (const path of new Set(row.reviewedSourceFacts)) {
        let part = path.startsWith('examples[') ? proof : action;
        for (const key of path.replace(/\[(\d+)\]/g, '.$1').split('.')) {
          assert.ok(part != null && Object.hasOwn(part, key), row.id + ' ' + path);
          part = part[key];
        }
        references++;
      }
    }
  }
  const actions = proof.examples.length;
  return { examples: proof.examples, counts: { game, actions, publicHashes: actions * 2, joins: actions - 1, references } };
}

function checkFaces(rows) {
  const emptyCorners = [], priorFaces = [];
  for (const a of rows) {
    const f = a.choice.facts;
    const [x, y] = f.click;
    const after = a.publicAfter.frames[0];
    assert.equal(a.publicBefore.frame[y][x], f.faceColor);
    assert.deepEqual(a.command.data, { x, y });
    if (f.priorFaceRef) {
      const previous = rows.find(r => r.receipt.nativeCheck.observationRef === f.priorFaceRef);
      assert.ok(previous && previous.sequence < a.sequence && a.choice.evidence.includes(f.priorFaceRef));
      assert.equal(previous.choice.facts.faceColor, f.faceColor);
      assert.equal(previous.receipt.nativeCheck.matched, true);
      priorFaces.push([previous.sequence, a.sequence]);
    }
    if (f.compound) {
      const mask = f.expectedColoredPixels;
      const l = Math.min(...mask.map(p => p[0])), t = Math.min(...mask.map(p => p[1]));
      assert.ok(a.phrases.expectation.includes('(' + (l + 1) + ', ' + (t + 1) + ')'));
      const [left, top, right, bottom] = f.worldBox;
      const colors = new Set(mask.map(p => p[2]));
      let seen = 0;
      for (let j = top + 1; j < bottom; j++) for (let i = left + 1; i < right; i++)
        if (colors.has(after[j][i])) seen++;
      assert.equal(seen, mask.length);
      assert.equal(new Set(mask.map(([i, j]) => i + ',' + j)).size, mask.length);
      for (const [i, j, ink] of mask) assert.equal(after[j][i], ink);
      if (!colors.has(after[t][l])) emptyCorners.push(a.sequence);
    }
  }
  // Compare the actual top mask, side widths and lower edges across both rises.
  const pixels = (frame, ink) => frame.slice(1, 43).flatMap((row, j) =>
    row.flatMap((color, i) => i > 0 && i < 63 && color === ink ? [[i, j + 1]] : []));
  const box = points => [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1])),
    Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))];
  const rise = rows[2].choice.facts.rise;
  assert.equal(rise, 6);
  for (const a of rows.slice(1, 3)) {
    const first = a.publicBefore.frame, second = a.publicAfter.frames[0];
    assert.equal(pixels(first, 9).length, 26);
    assert.deepEqual(pixels(second, 9), pixels(first, 9).map(([x, y]) => [x, y - rise]));
    for (const ink of [8, 14]) {
      const [l, t, r, b] = box(pixels(first, ink));
      assert.deepEqual(box(pixels(second, ink)), [l, t - rise, r, b]);
    }
  }
  assert.equal(emptyCorners.length, 30);
  return { rise, emptyCorners, priorFaces };
}

function checkInventory(rows) {
  const reserve = frame => frame[62].slice(16, 43).filter(v => v === 6).length;
  const differences = [], disagreements = [];
  for (const a of rows) {
    const f = a.choice.facts;
    const before = a.publicBefore.frame;
    const after = a.officialCompletion ? a.publicAfter.frames[0] : a.publicAfter.frame;
    if (f.expected) {
      const [y, x] = f.expected;
      const piece = after.slice(y * 5 + 2, y * 5 + 5).map(row => row.slice(x * 5 + 5, x * 5 + 8));
      assert.deepEqual(piece, [[0, 0, 0], [0, 9, 0], [0, 0, 0]]);
    }
    if (f.beforeEnergy != null) assert.equal(reserve(before), f.beforeEnergy);
    if (f.afterEnergy != null && f.afterEnergy !== reserve(after))
      differences.push({ action: a.sequence, projected: f.afterEnergy, measured: reserve(after) });
    if (a.receipt.nativeCheck.matched === false) {
      const [l, t, r, b] = f.slotBoxes[0];
      const slot = frame => frame.slice(t, b + 1).map(row => row.slice(l, r + 1));
      disagreements.push({ action: a.sequence, slotChanged: hash(slot(before)) !== hash(slot(after)) });
    }
  }
  const unlock = rows[131];
  assert.deepEqual(unlock.choice.facts.inventoryAfter, unlock.choice.facts.inventoryBefore);
  assert.equal(unlock.receipt.nativeCheck.reason, 'inventory_key_consumed_after_unlock');
  assert.deepEqual(rows[132].choice.facts.inventoryBefore, [null]);
  assert.deepEqual(differences.map(d => d.action), [81, 107, 141]);
  assert.equal(disagreements.length, 8);
  assert.deepEqual(disagreements.filter(d => d.slotChanged).map(d => d.action), [132]);
  return { differences, disagreements };
}

function checkSlots(rows) {
  let selections = 0, squares = 0, submissions = 0;
  const rings = [];
  for (const a of rows) {
    const f = a.choice.facts;
    if (a.officialCompletion) {
      assert.deepEqual(f.contents, f.targets);
      assert.equal(a.publicAfter.levelsCompleted, a.publicBefore.levelsCompleted + 1);
      submissions++;
      continue;
    }
    const next = rows[a.sequence].choice.facts;
    for (const key of ['active', 'contents', 'available'])
      assert.deepEqual(next[key], f['expected' + key[0].toUpperCase() + key.slice(1)]);
    const [x, y] = f.sourceBox;
    const before = a.publicBefore.frame, after = a.publicAfter.frame;
    const changed = before.reduce((n, r, j) => n + r.filter((ink, i) => after[j][i] !== ink).length, 0);
    if (f.stage === 'select_matching_token') {
      assert.equal(changed, 20);
      for (let j = y - 1; j <= y + 4; j++) for (let i = x - 1; i <= x + 4; i++) {
        if (i === x - 1 || j === y - 1 || i === x + 4 || j === y + 4) {
          assert.notEqual(before[j][i], 0);
          assert.equal(after[j][i], 0);
        }
      }
      selections++;
      continue;
    }
    assert.equal(f.stage, 'place_selected_token');
    assert.equal(changed, 53);
    const token = f.targets[f.slot], ring = typeof token === 'string';
    const ink = ring ? Number(token.split(':')[1]) : token;
    const [l, t, r, b] = f.slotBox;
    const left = Math.floor((l + r) / 2) - 1, top = Math.floor((t + b) / 2) - 1;
    assert.equal(a.publicAfter.frames.length, 7);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const color = ring && i > 0 && i < 3 && j > 0 && j < 3 ? 4 : ink;
      assert.equal(before[y + j][x + i], color);
      for (const frame of a.publicAfter.frames) assert.equal(frame[top + j][left + i], color);
    }
    if (ring) rings.push(a.sequence);
    else squares++;
  }
  assert.deepEqual([selections, squares, rings.length, submissions], [58, 48, 10, 8]);
  return { selections, squares, rings, submissions };
}

const results = Object.entries({ ISOS: checkFaces, KEYD: checkInventory, SB26: checkSlots }).map(([game, verify]) => {
  const { examples, counts } = verifySession(game);
  return { ...counts, observations: verify(examples) };
});
console.log(JSON.stringify({ sourceSha, results }, null, 2));
