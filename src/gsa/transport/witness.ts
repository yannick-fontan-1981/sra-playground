import type { Witness } from '../search-coordinator.ts';
import type { Endpoint, Shift, World } from './world.ts';
import type { SearchTree } from './tree.ts';
import { canonicalKey, validated } from './run.ts';
import type { Perimeter } from './perimeter.ts';

/** Untrusted cross-worker mail never grants authority to move or prune.
 * Validate the key, its operator component and the whole suffix. */
export function readTarget(w: World, post: Witness<Shift>): Endpoint | undefined {
  if (
    !post?.reverse ||
    typeof post.key !== 'string' ||
    post.key.length > 32 * (w.goals.length + 1) ||
    !Array.isArray(post.actions)
  )
    return;
  const raw = post.key.split('/');
  if (raw.length !== 2) return;
  const boxes = raw[0] ? raw[0].split(',').map(Number) : [],
    player = Number(raw[1]);
  if (
    boxes.length !== w.goals.length ||
    new Set(boxes).size !== boxes.length ||
    boxes.includes(player) ||
    !w.live[player] ||
    boxes.some((p) => !w.live[p])
  )
    return;
  const state = { boxes, player };
  if (w.key(state) !== post.key) return;
  const actions = post.actions;
  for (const a of actions)
    if (!a || !w.live[a.from] || !Number.isInteger(a.dir) || a.dir < 0 || a.dir >= w.degree) return;
  const goal = w.follow(state, actions);
  if (!goal || !w.solved(goal.boxes)) return;
  return { state, actions };
}

/** Keep predecessor links only; all queues, scores and heuristics can be
 * released after a restart. A delayed suffix may still complete a path. */
export class PreviousPaths {
  readonly index = new Map<string, number>();
  readonly parent: Int32Array;
  readonly segments: Shift[][];
  readonly refs = new Map<string, { id: number; via: Shift[] }>();
  readonly bytes: number;
  constructor(tree: SearchTree, perimeter?: Perimeter) {
    const n = tree.nodes.length;
    this.parent = new Int32Array(n);
    this.segments = [];
    let bytes = 0;
    for (const x of tree.nodes) {
      const key = canonicalKey(x.state.boxes, x.state.player),
        actions = x.via?.via ?? [];
      this.parent[x.id] = x.parent;
      this.segments.push(actions);
      this.index.set(key, x.id);
      bytes += 132 + key.length * 2 + actions.length * 32;
    }
    if (perimeter)
      for (const [key, entry] of perimeter.refs)
        if (!this.index.has(key)) {
          this.refs.set(key, entry);
          bytes += 156 + key.length * 2 + entry.via.length * 32;
        }
    this.bytes = bytes;
  }
  route(key: string) {
    const ref = this.refs.get(key);
    const id = this.index.get(key) ?? ref?.id;
    if (id === undefined) return;
    const path: Shift[][] = ref ? [ref.via] : [];
    for (let i = id; i >= 0; i = this.parent[i]!) {
      if (path.length > this.parent.length + 1) throw Error('Previous path contains a cycle');
      path.push(this.segments[i]!);
    }
    return path.reverse().flat();
  }
}
export class RetainedPaths {
  private readonly records: PreviousPaths[] = [];
  bytes = 0;
  add(tree: SearchTree, limit: number, perimeter?: Perimeter) {
    const part = new PreviousPaths(tree, perimeter);
    if (part.bytes > limit) return;
    this.records.push(part);
    this.bytes += part.bytes;
    this.trim(limit);
  }
  trim(limit: number) {
    while (this.records.length && (this.records.length > 4 || this.bytes > limit))
      this.bytes -= this.records.shift()!.bytes;
  }
  meet(w: World, key: string, suffix: Shift[]) {
    for (const p of this.records) {
      const path = p.route(key);
      if (path) {
        const win = validated(w, path.concat(suffix));
        if (win) return win;
      }
    }
  }
  get length() {
    return this.records.length;
  }
}
