import type { World } from './world.ts';

type AccessTree = { parent: Int32Array; first: Int32Array; next: Int32Array };

/** For each destination, a spanning tree certifies one route per site.
 * Removing a site invalidates its descendants and every edge using that
 * site as a support. Repair only those pieces by flooding inwards from
 * surviving routes. An item may never detour through a site excluded by
 * the initial side-aware distance table, even on a later repair. */
export class BlockerIndex {
  private readonly w: World;
  private readonly pull: boolean;
  private readonly trees: AccessTree[];
  private readonly lost: Uint8Array;
  private readonly changed: Int32Array;
  private readonly queue: Int32Array;
  constructor(w: World, pull: boolean, base: readonly Int32Array[]) {
    this.w = w;
    this.pull = pull;
    this.lost = new Uint8Array(w.size);
    this.changed = new Int32Array(w.size);
    this.queue = new Int32Array(w.size);
    this.trees = w.goals.map((g, j) => this.tree(g, base[j]!));
  }
  get bytes() {
    return this.w.size * (9 + 12 * this.trees.length);
  }
  private tree(root: number, allow: Int32Array): AccessTree {
    const { w, pull, queue } = this;
    const parent = new Int32Array(w.size).fill(-2);
    const first = new Int32Array(w.size).fill(-1),
      next = new Int32Array(w.size);
    parent[root] = -1;
    queue[0] = root;
    let length = 1;
    for (let i = 0; i < length; i++) {
      const p = queue[i]!;
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(p, d);
        if (q < 0 || parent[q] !== -2 || allow[q]! < 0) continue;
        const stance = pull ? w.back(p, d) : w.next(q, d);
        if (stance < 0) continue;
        parent[q] = p;
        // A support can be shared by several tree edges.
        next[q] = first[stance]!;
        first[stance] = q;
        queue[length++] = q;
      }
    }
    return { parent, first, next };
  }
  row(blocked: number, ignoreTargets: boolean) {
    const { w, pull, queue, changed, lost } = this;
    const out = new Uint8Array(w.size);
    if (ignoreTargets && w.goal[blocked]) return out;
    for (const { parent, first, next } of this.trees) {
      let count = 0,
        length = 0;
      const mark = (p: number) => {
        if (!lost[p]) {
          lost[p] = 1;
          changed[count++] = p;
        }
      };
      if (parent[blocked] !== -2) mark(blocked);
      for (let p = first[blocked]!; p >= 0; p = next[p]!) mark(p);
      for (let i = 0; i < count; i++) {
        const p = changed[i]!;
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d);
          if (q >= 0 && parent[q] === p) mark(q);
        }
      }
      // Look for an alternative incoming arc from the surviving forest.
      for (let i = 0; i < count; i++) {
        const q = changed[i]!;
        if (q === blocked) continue;
        for (let d = 0; d < w.degree; d++) {
          const p = w.next(q, d);
          if (p < 0 || lost[p] || parent[p] === -2) continue;
          const stance = pull ? w.next(p, d) : w.back(q, d);
          if (stance < 0 || stance === blocked) continue;
          lost[q] = 0;
          queue[length++] = q;
          break;
        }
      }
      for (let i = 0; i < length; i++) {
        const p = queue[i]!;
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d);
          if (q < 0 || !lost[q] || q === blocked) continue;
          const stance = pull ? w.back(p, d) : w.next(q, d);
          if (stance < 0 || stance === blocked) continue;
          lost[q] = 0;
          queue[length++] = q;
        }
      }
      for (let i = 0; i < count; i++) {
        const p = changed[i]!;
        if (lost[p] && p !== blocked && (!ignoreTargets || !w.goal[p])) out[p] = 1;
        lost[p] = 0;
      }
    }
    return out;
  }
}
