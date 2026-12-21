import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createBrotliDecompress } from 'node:zlib';

export const lab = 'docs/diagnostics/gsr-algebra/cooperation/integration/';
export const digest = data => createHash('sha256').update(data).digest('hex');
export const observation = b => [
  b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds,
];
export const hash = b => digest(JSON.stringify(observation(b)));
export const seedFor = code => parseInt(digest('I1/' + code).slice(0, 8), 16);
export const sample = JSON.parse(readFileSync('docs/hid/HID-50-cas.json'));
export const source = 'a1080830693074ab978088c2a6eb863c71def346';
export const receipt = '0754d8af356882542df67529da57b47f9498ab35726e3442eec05f0f88d7ca8b';

export async function inputs() {
  assert.equal(sample.sourceCommit, source);
  assert.equal(sample.arm, 'active');
  assert.equal(sample.archive, lab + 'AN228c-native.br');
  assert.equal(digest(readFileSync(sample.archive)), receipt, 'Archive AN228c modifiée');
  const audit = JSON.parse(readFileSync(lab + 'AN288-transfer.json'));
  assert.equal(audit.source, source);
  const codes = new Set(sample.sample.map(x => x.code));
  const meta = new Map(), records = new Map();
  for await (const line of createInterface({
    input: createReadStream(sample.archive).pipe(createBrotliDecompress()),
  })) {
    const [file, body] = JSON.parse(line);
    const name = file.split('/').at(-1);
    const [code, arm] = name.split('.');
    if (arm !== 'active') continue;
    if (name === code + '.active.json') {
      assert(!meta.has(code));
      const m = JSON.parse(body);
      assert.equal(m.code, code);
      assert.equal(m.source, source);
      assert.equal(m.arm, arm);
      assert.equal(m.seed, seedFor(code));
      meta.set(code, m);
    } else if (codes.has(code) && name === code + '.active.2.gz') {
      assert(!records.has(code));
      records.set(code, body.trim().split('\n').map(JSON.parse));
    }
  }
  verifySplit(sample, audit.games, meta);
  assert.equal(records.size, codes.size);
  return { records, meta, games: new Map(audit.games.map(g => [g.code, g])) };
}

export function verifySplit(plan, games, meta) {
  assert.equal(meta.size, 137);
  assert.equal(new Set(games.map(g => g.code)).size, 137);
  assert.equal(new Set(games.map(g => g.fold)).size, 80);
  for (const g of games) assert.equal(meta.get(g.code)?.fold, g.fold, g.code);
  const folds = new Set(plan.developmentFolds);
  assert.equal(folds.size, 10);
  assert.equal(plan.sample.length, 50);
  assert.equal(new Set(plan.sample.map(x => x.id)).size, 50);
  assert.equal(new Set(plan.sample.map(x => x.code + ':' + x.ticket)).size, 50);
  assert.equal(new Set(plan.sample.map(x => x.code)).size, 10);
  assert.deepEqual(new Set(plan.sample.map(x => x.fold)), folds);
  for (const x of plan.sample) {
    assert.equal(x.fold, meta.get(x.code)?.fold);
    assert.equal(x.id, [x.code, x.level, x.step].join('/'));
    assert.equal(plan.sample.filter(y => y.code === x.code).length, 5);
  }
  const excluded = games.filter(g => folds.has(g.fold)).map(g => g.code).sort();
  assert.equal(excluded.length, 64);
  assert.deepEqual([...plan.excludedFromBlindEvaluation].sort(), excluded);
}

// Project before the native command. Never serialize the full agenda or the result event.
export function beforeDecision(code, level, step, board, pilot) {
  const { ticket, command, strategy, library } = pilot;
  const { plan, meaning, model } = library.agenda;
  const { entities, groups, unresolved, counts } = meaning.world;
  const visit = model?.visit;
  return structuredClone({
    id: [code, level, step].join('/'), code, level, step, ticket,
    frame: board.frame, palette: board.palette, available: board.availableActionIds,
    command, strategy, perception: { entities, groups, unresolved, counts },
    issued: plan.filter(q => q.issued).map(q => q.id),
    questions: plan.map(q => ({ id: q.id, probe: q.probe, prediction: q.predict, state: q.state })),
    visit: visit && { from: visit.from, to: visit.to, question: visit.question, expected: visit.expected },
  });
}

// The stored pre-action visit describes a hypothesis. Keep the pilot's proposed
// route, result events and scoring data out of the guided transfer view.
export function visitPrior(pilot) {
  const v = pilot.library.agenda.model?.visit;
  if (!v) return;
  const {model,observed,offsets,goal,remaining,direct,distance,extra,validated}=v;
  return structuredClone({model,observed,offsets,goal,remaining,direct,distance,extra,validated});
}

export function verifySample(entry, before) {
  for (const k of ['id', 'ticket', 'command', 'strategy', 'issued'])
    assert.deepEqual(before[k], entry[k], entry.id + ' / ' + k);
}

export function checkBoard(board, expected, ref) {
  assert.equal(hash(board), expected, 'Public observation mismatch');
  assert.equal(digest(JSON.stringify(board.frame)).slice(0, 16), ref.split(':').at(-1), 'Frame mismatch');
}
