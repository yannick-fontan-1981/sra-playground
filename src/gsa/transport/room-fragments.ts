import type { Rooms } from './rooms.ts';

export type Passages = Array<number[] | undefined>;

/** Condense an open corridor into its boundary cells. Include occupied
 * boundary sites. Whether they connect to another room depends on which
 * ranking rule is being evaluated, and can change without a new flood. */
function fill({ w, labels }: Rooms, occ: Uint8Array, links: Passages, seen: Set<number>, p: number) {
  if (p < 0 || occ[p] || labels[p]! >= 0 || seen.has(p)) return;
  const edge: number[] = [],
    boundary = new Set<number>(),
    queue = [p];
  seen.add(p);
  for (const x of queue) {
    links[x] = edge;
    for (let d = 0; d < w.degree; d++) {
      const y = w.next(x, d);
      if (y < 0) continue;
      if (labels[y]! >= 0) {
        if (!boundary.has(y)) {
          boundary.add(y);
          edge.push(y);
        }
      } else if (!occ[y] && !seen.has(y)) {
        queue.push(y);
        seen.add(y);
      }
    }
  }
}

export function passages(layout: Rooms, occ: Uint8Array) {
  const links: Passages = Array(layout.w.size),
    seen = new Set<number>();
  for (const p of layout.w.cells) fill(layout, occ, links, seen, p);
  return links;
}

/** A child can merge corridors at the source and split one at the
 * destination. The next child restores only these components. */
export function passageEdits(layout: Rooms, base: Passages) {
  const { w, labels } = layout;
  let overlay: Passages | undefined;
  const dirty = new Set<number>();
  return (mask: Uint8Array, from: number, to: number) => {
    if (labels[from]! >= 0 && labels[to]! >= 0) return base;
    if (!overlay) overlay = base.slice();
    for (const p of dirty) overlay[p] = base[p];
    dirty.clear();
    if (labels[to]! < 0) {
      dirty.add(to);
      overlay[to] = undefined;
    }
    fill(layout, mask, overlay, dirty, from);
    if (labels[to]! < 0) for (let d = 0; d < w.degree; d++) fill(layout, mask, overlay, dirty, w.next(to, d));
    return overlay;
  };
}

type Patch = { cells: number[]; touch: Set<number> };
/** Evaluate a room once per affected transfer. A fragment consists of
 * free cells connected inside the room or via a shared open corridor. */
export function fragments(
  { w, groups, labels }: Rooms,
  room: number,
  occ: Uint8Array,
  links: Passages,
  occupiedContact = true,
) {
  const seen = new Set<number>(),
    used = new Set<number[]>(),
    parts: Patch[] = [];
  for (const p of groups[room]!) {
    if (occ[p] || seen.has(p)) continue;
    const cells = [p],
      touch = new Set<number>();
    seen.add(p);
    const visit = (q: number) => {
      const r = labels[q]!;
      if (r !== room) {
        if (occupiedContact || !occ[q]) touch.add(r);
      } else if (!seen.has(q) && !occ[q]) {
        cells.push(q);
        seen.add(q);
      }
    };
    for (const x of cells)
      for (let d = 0; d < w.degree; d++) {
        const y = w.next(x, d);
        if (y < 0) continue;
        if (labels[y]! >= 0) visit(y);
        else {
          const edge = links[y];
          if (!edge || used.has(edge)) continue;
          used.add(edge);
          for (const q of edge) visit(q);
        }
      }
    parts.push({ cells, touch });
  }
  return parts;
}

export function nearby({ w, labels }: Rooms, links: Passages, p: number, out: Set<number>) {
  for (let d = 0; d < w.degree; d++) {
    const y = w.next(p, d);
    if (y < 0) continue;
    if (labels[y]! >= 0) out.add(labels[y]!);
    else for (const q of links[y] ?? []) out.add(labels[q]!);
  }
}

function missing(edges: Set<number>, touch: Set<number>) {
  let lost = 0;
  for (const r of edges) if (!touch.has(r)) lost++;
  return lost;
}

/** On a grid, the neighbourhood considered here includes the eight
 * sites surrounding the destination. On an arbitrary port graph a
 * bypass is just a connected set of sites up to two edges away. */
function localDeletion(layout: Rooms, room: number, occ: Uint8Array, to: number) {
  const { w, labels } = layout;
  const near = new Set<number>(),
    patch = new Set<number>();
  const add = (p: number, sites: Set<number>) => {
    for (let d = 0; d < w.degree; d++) {
      const x = w.next(p, d);
      if (x >= 0 && x !== to && labels[x] === room && !occ[x]) sites.add(x);
    }
  };
  add(to, near);
  if (near.size < 2) return near.size;
  const seed = near.values().next().value!;
  for (const p of near) {
    patch.add(p);
    add(p, patch);
  }
  const reachable = [seed];
  patch.delete(seed);
  for (const x of reachable) {
    near.delete(x);
    if (near.size === 0) return 1;
    for (let d = 0; d < w.degree; d++) {
      const y = w.next(x, d);
      if (patch.delete(y)) reachable.push(y);
    }
  }
  return -1;
}

/** FESS charges each missing neighbour of each free fragment.
 * A fully occupied room contributes one empty fragment. */
export function roomLosses(layout: Rooms, occupied: Uint8Array) {
  const { w, adjacent, labels, groups } = layout;
  const base = passages(layout, occupied),
    edit = passageEdits(layout, base);
  const saved: Array<Patch | undefined> = Array(w.size);
  function loss(id: number, mask: Uint8Array, links: Passages, parent = false) {
    const edges = adjacent[id]!;
    if (!edges.size) return 0;
    const pieces = fragments(layout, id, mask, links, false);
    if (!pieces.length) return edges.size;
    let n = 0;
    for (const part of pieces) {
      if (parent) for (const p of part.cells) saved[p] = part;
      n += missing(edges, part.touch);
    }
    return n;
  }
  const byRoom = groups.map((_, r) => loss(r, occupied, base, true));
  const parent = byRoom.reduce((a, b) => a + b, 0);
  const interior = (p: number, r: number) => {
    for (let d = 0; d < w.degree; d++) {
      const y = w.next(p, d);
      if (y >= 0 && labels[y] !== r) return false;
    }
    return true;
  };
  const child = (changed: Uint8Array, from: number, to: number) => {
    if (from === to) return parent;
    const a = labels[from]!,
      b = labels[to]!;
    if (a === b && a >= 0 && interior(from, a) && interior(to, a)) {
      const edges = adjacent[a]!;
      if (!edges.size) return parent;
      // An interior site contributes no contacts. First remove to. If
      // there is no local bypass it may have split the fragment.
      const after = localDeletion(layout, a, occupied, to);
      if (after < 0) return parent - byRoom[a]! + loss(a, changed, base);
      let n = parent - (after === 0 ? edges.size : 0);
      // Then open from and join only distinct surviving fragments.
      const merged = new Set<Patch>();
      for (let d = 0; d < w.degree; d++) {
        const y = w.next(from, d);
        if (y >= 0 && y !== to && saved[y]) merged.add(saved[y]!);
      }
      if (!merged.size) return n + edges.size;
      if (merged.size === 1) return n;
      const all = new Set<number>();
      for (const { touch } of merged) {
        n -= missing(edges, touch);
        for (const x of touch) all.add(x);
      }
      return n + missing(edges, all);
    }
    // Boundaries include occupied sites. This gives a conservative set
    // of neighbours for both the old and the new corridor components.
    const affected = new Set<number>();
    if (a >= 0) affected.add(a);
    if (b >= 0) affected.add(b);
    nearby(layout, base, from, affected);
    nearby(layout, base, to, affected);
    const links = edit(changed, from, to);
    if (links !== base) {
      nearby(layout, links, from, affected);
      nearby(layout, links, to, affected);
    }
    let n = parent;
    for (const id of affected) n += loss(id, changed, links) - byRoom[id]!;
    return n;
  };
  return { parent, child };
}
