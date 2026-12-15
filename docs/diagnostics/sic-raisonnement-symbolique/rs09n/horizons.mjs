import assert from 'node:assert/strict';
import { rail } from './lecteur.mjs';
import fs from 'node:fs';
const prev = JSON.parse(fs.readFileSync(process.argv[2]));
const list = prev.experiment.interactions.filter((t) => t.questions.some((q) => q.id === 'C16'));
const number = (e) => +e.source.split(':revision:')[1].split(':')[0];
const { key, moves, project, track, observedExchanges } = rail;
const outcome = (b, m, p) => ({ ...b, stock: p.stock, trains: p.trains });
const signature = (b) =>
  JSON.stringify([b.trains.map((t) => [t.col, t.bays.map((y) => y.box)]), b.stock.map((c) => c.box)]);
// Recherche en largeur indépendante du classement pondéré. Même projection physique.
function earliest(b, m, connected, max) {
  const p = project(b, m);
  if (p.filled || p.exposed) return [key(m.rail)];
  let frontier = [{ board: outcome(b, m, p), path: [key(m.rail)] }];
  const seen = new Set([signature(frontier[0].board)]);
  for (let i = 1; i < max; i++) {
    const next = [];
    for (const node of frontier) {
      for (const option of moves(node.board, connected)) {
        const q = project(node.board, option);
        if (!q) continue;
        const path = [...node.path, key(option.rail)];
        if (q.filled || q.exposed) return path;
        const board = outcome(node.board, option, q),
          id = signature(board);
        if (seen.has(id)) continue;
        seen.add(id);
        next.push({ board, path });
      }
    }
    frontier = next;
  }
  return null;
}
assert.equal(list.length, 20);
const checks = [];
for (const e of list) {
  const report = prev.experiment.reports.find((r) => r.source === e.source);
  if (!report.tests.some((t) => t.inputs.length)) continue;
  const { board: b, move } = e,
    net = track(e.source, b).connected;
  const passive = project(b, { ...move, col: b.trains[move.train].col, travel: 0 });
  const predictions = observedExchanges(b, outcome(b, move, passive));
  const options = [];
  for (const option of new Set([key(move.rail), ...report.tests.flatMap((t) => t.inputs)])) {
    const m = e.options.find((t) => key(t.rail) === option);
    const p = project(b, m);
    const d = earliest(b, m, net, 5);
    const row = {
      option,
      selected: option === key(move.rail),
      recipient: observedExchanges(b, outcome(b, m, p)),
      disturbed: p.disturbed,
      filled: p.filled,
      exposed: p.exposed,
      firstPath: d,
    };
    options.push(row);
    console.log(number(e), option, row.disturbed, d?.length, d);
  }
  checks.push({
    g: number(e),
    level: e.level,
    passive: predictions,
    tests: report.tests.map(({ from, to, inputs }) => ({ from, to, inputs })),
    options,
  });
}
const path = new URL('horizons.json', import.meta.url);
if (process.argv[3] === 'capture')
  fs.writeFileSync(path, JSON.stringify(checks, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(checks, JSON.parse(fs.readFileSync(path)));
