import { constraintRules } from './constraints.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { arrows, inRay } from '../sic/indicated-jump.ts';
import { jumps, displacement } from '../sic/highlighted-route.ts';
import { light, lightPitch } from '../sic/lit-route.ts';
import {
  measuredFields,
  symmetryEvidence,
  periodicHypotheses,
  type ConstraintTable,
} from '../logos-engine/v6-field-constraints.ts';
import { fieldConsensus } from '../sic/field-consensus.ts';
import { measureSlotLayout, readSlotState } from '../logos-engine/v6-slot-substitution.ts';
import { measurePortableSlotLayout, readPortableSlotState } from '../sic/portable-slot-call.ts';
import {
  visualLayout,
  visualSequenceConfiguration,
  explainVisual,
} from '../logos-engine/v6-visual-sequences.ts';
import { visualRelation } from '../sic/visual-sequence-relations.ts';
import { path, click, center, same, type Board, type Prediction } from './autonomous.ts';

type Emit = (p: Prediction) => void;
const transforms = ['horizontal', 'vertical', 'half_turn', 'diagonal', 'antidiagonal'];
function repairs(b: Board, offer: Emit) {
  for (const field of measuredFields(b.o)) {
    const models: { hits: number; table: ConstraintTable }[] = [];
    for (const name of transforms) {
      const r = symmetryEvidence(field, name);
      if (r) models.push({ table: r[0], hits: Number(r[1].unchanged_pairs) });
    }
    for (const m of fieldConsensus(field, transforms)) models.push({ table: m.table, hits: m.unchanged });
    if (field.values.size <= 144 && new Set(field.values.values()).size <= 8)
      for (const [, table, e] of periodicHypotheses(field, 2))
        models.push({ hits: Number(e.unchanged_pairs), table });
    // An edit must be entailed by every undominated model.
    const frontier = models.filter(
      (m) =>
        m.hits > 0 &&
        m.table.size > 0 &&
        !models.some(
          (n) =>
            n.hits >= m.hits &&
            n.table.size <= m.table.size &&
            (n.hits > m.hits || n.table.size < m.table.size),
        ),
    );
    if (!frontier.length) continue;
    const edits = [...frontier[0]!.table].sort((a, b) => b[1].sources.size - a[1].sources.size);
    for (const [cell, v] of edits) {
      const expected = [...v.eq][0];
      if (
        expected === undefined ||
        v.actual === expected ||
        !frontier.every((m) => m.table.get(cell)?.eq.size === 1 && m.table.get(cell)?.eq.has(expected))
      )
        continue;
      const [x, y] = cell.split(',').map(Number) as [number, number];
      const [w, h] = field.size;
      const hits = b.inputs.filter(
        (c) =>
          c.action_ref === 'ACTION6' &&
          c.data.x! >= x &&
          c.data.x! < x + w &&
          c.data.y! >= y &&
          c.data.y! < y + h,
      );
      if (hits.length !== 1) continue;
      offer({
        rule: 'invariant',
        operations: ['H08', 'Q04', 'E04'],
        cost: 1,
        support: 4,
        command: hits[0]!,
        test: (t) => t.rows[y]?.[x] === expected,
      });
      break;
    }
  }
}
export function gridRules() {
  const constraints = constraintRules();
  let terrain: Pick<NonNullable<ReturnType<typeof jumps>>, 'ground' | 'highlight'> | null = null;
  let ring: number | null = null,
    prior: ReturnType<typeof light> = null;
  let slots: ReturnType<typeof measureSlotLayout> = null;
  let portable: ReturnType<typeof measurePortableSlotLayout> = null;
  return async (b: Board, offer: Emit) => {
    const { o, rows } = b;
    await constraints(b, offer);
    const symbols = arrows(rows, ring);
    if (symbols) {
      const { actor, terminal, pitch } = symbols;
      const seq = path(
        actor.point,
        (p) => same(p, terminal),
        (p) => {
          const from = symbols.arrows.find((x) => same(x.point, p));
          return from
            ? [terminal, ...symbols.arrows.map((x) => x.point)].filter((t) => inRay(from, t, pitch))
            : [];
        },
        (p) => p.join(),
        b.left,
      );
      if (seq?.length) {
        const dest = seq[0]!;
        offer({
          rule: 'rays',
          operations: ['H01', 'R02'],
          support: 8,
          cost: seq.length,
          command: click(dest),
          test: (t) => {
            const after = arrows(t.rows, actor.color);
            if (!after) return;
            if (same(after.actor.point, dest)) {
              ring = actor.color;
              return true;
            }
            return false;
          },
        });
      }
    }
    const seen = jumps(rows, terrain) ?? jumps(rows, null);
    const leap = seen?.scene;
    if (leap) {
      const seq = path(
        leap.actor,
        (t) => same(t.point, leap.goal.point),
        (t) =>
          t === leap.actor ? leap.moves : leap.tiles.filter((u) => same(displacement(t, u), leap.offsets)),
        (t) => t.point.join(),
        b.left,
      );
      if (seq?.length) {
        const dest = seq[0]!.point;
        offer({
          rule: 'offset',
          operations: ['H01', 'R02'],
          support: 8,
          cost: seq.length,
          command: click(dest),
          test: (t) => {
            const next = jumps(t.rows, seen);
            if (next && same(next.scene.actor.point, dest))
              terrain = { ground: next.ground, highlight: next.highlight };
            return next ? same(next.scene.actor.point, dest) : undefined;
          },
        });
      }
    }
    const scene = light(rows, prior);
    if (scene) {
      const { tiles, goal, actor } = scene;
      const start = tiles.find((t) => same(t.point, actor));
      if (start) {
        // A click follows a shortest path computed by the game. Check
        // intermediate exposure before choosing a nearer stopping tile.
        const wave = (at: typeof start) => {
          const visited = new Map([[at.point.join(), { tile: at, depth: 0, light: 0 }]]);
          for (const current of visited.values()) {
            const [x, y] = current.tile.point;
            for (const [dx, dy] of [
              [1, 0],
              [0, 1],
              [-1, 0],
              [0, -1],
            ] as const) {
              const p = [x + dx * lightPitch, y + dy * lightPitch];
              if (visited.has(p.join())) continue;
              const tile = tiles.find((v) => same(v.point, p));
              if (tile)
                visited.set(p.join(), { tile, depth: current.depth + 1, light: current.light + tile.lit });
            }
          }
          return visited;
        };
        const target = tiles.find((t) => same(t.point, goal));
        const from = wave(start),
          to = target ? wave(target) : undefined;
        const remaining = (t: typeof start) => to?.get(t.point.join())?.depth ?? Infinity;
        const safe = [...from.values()]
          .filter((v) => v.depth && remaining(v.tile) < remaining(start))
          .sort(
            (a, b) => a.light - b.light || remaining(a.tile) - remaining(b.tile) || a.depth - b.depth,
          )[0]?.tile;
        if (safe) {
          const [x, y] = safe.point;
          offer({
            rule: 'safe-prefix',
            operations: ['H01', 'P08', 'R02'],
            cost: 1,
            support: 7,
            command: click([x + 1, y + 1]),
            test: (t) => {
              const next = light(t.rows, scene);
              if (!next) return;
              prior = next;
              return same(next.actor, safe.point);
            },
          });
        }
      }
    }
    if (!slots && !portable) {
      slots = measureSlotLayout(o, rows);
      if (!slots) portable = measurePortableSlotLayout(o, rows);
    }
    const layout = slots ?? portable;
    const state = slots
      ? readSlotState(rows, slots)
      : portable
        ? readPortableSlotState(rows, portable)
        : null;
    if (layout && state) {
      const [free, items, active] = state;
      const hues: unknown[] = portable ? portable.tokens.map((t) => t.value) : slots!.hues;
      const missing = items.flatMap((x, i) => (layout.targets[i] !== x ? [i] : []));
      const dest = active === null ? undefined : missing.find((i) => layout.targets[i] === hues[active]);
      const select = hues.findIndex((h, i) => free[i] && missing.some((j) => layout.targets[j] === h));
      const rect =
        dest !== undefined ? layout.slots[dest] : select >= 0 ? layout.inventory[select] : undefined;
      const cmd = rect
        ? click(center(rect))
        : !missing.length && o.available_action_refs.includes('ACTION5')
          ? { action_ref: 'ACTION5', data: {} }
          : undefined;
      if (cmd)
        offer({
          rule: 'bijection',
          operations: ['C01', 'Q04', 'P03'],
          support: 10,
          cost: 1,
          command: cmd,
          test: (t) => {
            const next = slots ? readSlotState(t.rows, slots) : readPortableSlotState(t.rows, portable!);
            return next
              ? dest === undefined
                ? next[2] === select
                : next[1][dest] === layout.targets[dest]
              : undefined;
          },
        });
    }
    if (!slots && !portable && !scene && !leap && !symbols) {
      repairs(b, offer);
      const display = (await visualLayout(o, rows)) ?? (await visualLayout(o, rows, true));
      if (display && display.options.length <= 12 && display.active.rasters.length <= 12) {
        const { active, options, background } = display;
        const cards = active.rasters.map((r, i) => (i === active.missing ? null : r));
        const proofs = await Promise.all(
          options.map((v) =>
            explainVisual(cards, active.missing, v.raster, background, visualSequenceConfiguration()),
          ),
        );
        const strict = options.filter((_, i) => proofs[i]);
        const valid = strict.length
          ? strict
          : options.filter((v) => visualRelation(cards, active.missing, v.raster, background));
        if (valid.length === 1)
          offer({
            rule: 'period',
            operations: ['L08', 'Q04'],
            support: 8,
            cost: 1,
            command: click(center(valid[0]!.box)),
          });
      }
    }
  };
}
