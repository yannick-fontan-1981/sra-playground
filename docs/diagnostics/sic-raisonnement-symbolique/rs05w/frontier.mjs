import { readFileSync } from 'node:fs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { replay, gateMark, occupiedControl, diagonalAperture } from '../rs05v/replay.mjs';
import { interpretation } from '../rs05v/extension.mjs';
import { boundary, tiles } from '../rs05o/observe.mjs';
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const { runs } = read('../rs05o/receipts.json');
export async function* frontier() {
  for (const r of read('../rs05v/receipts.json')) {
    const prior = runs.find((x) => x.label === 'joint' && x.code === r.code);
    const executed = [...prior.executed, ...r.orders];
    const { memory, game, b } = await replay({ code: r.code, credit: r.credit, executed });
    const prefix = executed.length,
      frame = await publicFrameHash(b.frame);
    yield { code: r.code, level: b.level, prefix, frame, memory, game, b };
  }
}
export function describe({ code, level, prefix, frame, memory, b }) {
  const { shape, cargo } = memory;
  const map = tiles(b.frame, shape);
  const distinct = [...map]
    .filter(([, t]) => !t.cells.every((x) => x === t.center))
    .map(([n, t]) => ({
      n,
      cells: t.cells,
      actor: t.actor,
      mark: t.mark,
      gate: gateMark(t.cells, shape.pitch, shape.floor),
      diagonal: diagonalAperture(t.cells, shape.pitch, shape.floor),
    }));
  const failures = [];
  const basis = [b.frame, memory, gateMark, occupiedControl];
  const old = boundary(...basis, interpretation(), diagonalAperture, (reason) => failures.push(reason));
  return {
    code,
    level,
    prefix,
    frame,
    shape,
    cargo,
    distinct,
    accepted: !!old,
    failures,
    exchanges: memory.model()?.exchanges,
  };
}
