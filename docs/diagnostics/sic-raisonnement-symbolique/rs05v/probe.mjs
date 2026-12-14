import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { supportedFrame, readableAperture } from './layers.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { boundary, tiles } from '../rs05o/observe.mjs';
import { route } from '../rs05o/route.mjs';
import { check } from '../rs05o/controller.mjs';
import { replay, gateMark, occupiedControl, diagonalAperture, address } from './replay.mjs';
const { runs } = JSON.parse(readFileSync(new URL('../rs05o/receipts.json', import.meta.url)));
const result = [];
for (const r of runs.filter((x) => x.label === 'joint')) {
  const notes = [];
  let { memory, game, b } = await replay(r);
  const old = boundary(b.frame, memory, gateMark, occupiedControl);
  const v = boundary(b.frame, memory, gateMark, occupiedControl, ({ unknown, map }) => {
    for (const n of unknown) notes.push({ n, cells: map.get(n).cells });
    return {};
  });
  const planned = v && route(v.model, v.start, v.initial.active, 240, { weight: 2 });
  const row = {
    code: r.code,
    credit: r.credit,
    commands: r.executed.length,
    ref: await publicFrameHash(b.frame),
    old: !!old,
    notes,
    partial: !!v,
    initial: v?.initial,
    gates: v?.model.gates,
    goals: v?.model.goals,
    expanded: planned?.expanded,
    cost: planned?.cost,
    closest: planned?.closest,
  };
  if (v) {
    row.exchange = v.model.exchanges;
    row.joint = v.model.jointMotion;
    row.pull = v.model.pull;
    const m = v.model;
    const missing = [];
    for (const t of notes) {
      const arms = diagonalAperture(t.cells, memory.shape.pitch, memory.shape.floor);
      if (arms) {
        v.start.reflectors.push(t.n);
        m.arms.push(arms.map(([x, y]) => x + 64 * y));
        m.floor.add(t.n);
      } else if (
        memory.shape.mask.every((i) => t.cells[i] === t.cells[(t.cells.length - 1) / 2]) &&
        t.cells[0] !== t.cells[(t.cells.length - 1) / 2]
      ) {
        if (t.cells[0] === memory.shape.floor) m.floor.add(t.n);
        else m.water.add(t.n);
      } else missing.push(t.n);
    }
    row.diagonals = m.arms;
    row.other = missing;
    m.exchanges = m.exchanges.map((t) => t && { ...t, bent: true });
    const alt = route(m, v.start, v.initial.active, 240, { weight: 2 });
    const view = tiles(b.frame, memory.shape);
    const supported = missing.flatMap((n) => {
      const tile = view.get(n);
      const measured = supportedFrame(n, tile.center, tile.cells, view, memory.shape);
      return measured ? [measured] : [];
    });
    for (const t of supported) m.floor.add(t.cell);
    row.supported = supported;
    const glyphs = v.start.reflectors.map((n) => view.get(n).cells);
    row.overlays = [];
    m.exchanges = m.exchanges.map((t) => t && { ...t, cargo: t.cargo ?? Boolean(t.actor) });
    const extra = route(m, v.start, v.initial.active, 240, { weight: 2 });
    if (extra.line) {
      let active = v.initial.active,
        n = 0;
      const physical = [];
      outer: for (const t of extra.line) {
        const inputs = [];
        if (active !== t.actor)
          inputs.push(
            address([t.before.actors[t.actor] % 64, t.before.actors[t.actor] >> 6].join(','), memory.shape),
          );
        inputs.push({ action_ref: t.action });
        active = t.actor;
        for (const cmd of inputs) {
          const id = Number(cmd.action_ref.slice(6)),
            expected = id === 6 ? t.before : t.after;
          b = await game.dispatch({ type: 'action', actionId: id, ...(id === 6 ? { data: cmd.data } : {}) });
          const status =
            b.levelsCompleted > r.credit ? 'credit' : check(v, memory, gateMark, expected, active, b.frame);
          if (status === 'match')
            for (const [j, spot] of expected.reflectors.entries()) {
              const tile = tiles(b.frame, memory.shape).get(spot);
              assert.ok(
                readableAperture(
                  glyphs[j],
                  tile.cells,
                  memory.shape.floor,
                  memory.shape.inks[active],
                  expected.actors[active],
                  spot,
                  m.jointMotion[active]?.pieceReach,
                ),
              );
              if (glyphs[j].join() !== tile.cells.join())
                row.overlays.push({
                  n: n + 1,
                  spot,
                  active,
                  at: expected.actors[active],
                  actual: tile.cells,
                });
            }
          const entry = { n: ++n, active, id, status };
          physical.push(entry);
          if (status !== 'match') {
            if (status !== 'credit') {
              entry.expected = expected;
              entry.objects = [...tiles(b.frame, memory.shape)]
                .filter(
                  ([p, tile]) => tile.actor >= 0 || expected.loads.includes(p) || expected.actors.includes(p),
                )
                .map(([p, x]) => [p, x.cells]);
            }
            break outer;
          }
        }
      }
      row.physical = physical;
    }
    row.transfer = {
      cost: extra.cost,
      expanded: extra.expanded,
      closest: extra.closest,
      first: extra.line?.slice(0, 5).map((t) => [t.action, t.before.actors, t.after.actors]),
    };
    row.bent = {
      cost: alt.cost,
      expanded: alt.expanded,
      closest: alt.closest,
      first: alt.line?.slice(0, 4).map((t) => [t.action, t.before.actors, t.after.actors]),
    };
  }
  result.push(row);
}
console.log(JSON.stringify(result, null, 2));
