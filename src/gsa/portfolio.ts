/** Equivalent keys must admit the same macro actions, including at a join.
 * Reverse edges carry the FORWARD action from the predecessor. */
export interface Space<S, A> {
  key(state: S): string;
  solved(state: S): boolean;
  successors(state: S): Iterable<[A, S]>;
  // Return null only for a proved impossibility. Lower scores run first.
  scores(state: S, reverse: boolean): readonly number[] | null;
  inverse?: { roots: Iterable<S>; predecessors(state: S): Iterable<[A, S]> };
}

type Link<S, A> = { state: S; depth: number; closed: boolean; via?: { action: A; parent: Link<S, A> } };
type Entry<T> = { item: T; priority: number };

export class Queue<T> {
  private readonly tie?: (a: T, b: T) => number;
  constructor(tie?: (a: T, b: T) => number) { this.tie = tie; }
  private less(a: Entry<T>, b: Entry<T>) {
    return (
      a.priority < b.priority || (a.priority === b.priority && !!this.tie && this.tie(a.item, b.item) < 0)
    );
  }
  private heap: Entry<T>[] = [];
  push(item: T, priority: number) {
    const h = this.heap;
    let i = h.length;
    const entry = { item, priority };
    while (i && this.less(entry, h[(i - 1) >> 1]!)) {
      h[i] = h[(i - 1) >> 1]!;
      i = (i - 1) >> 1;
    }
    h[i] = entry;
  }
  pop() {
    const h = this.heap,
      first = h[0],
      tail = h.pop();
    if (tail && h.length) {
      let i = 0;
      while (2 * i + 1 < h.length) {
        let j = 2 * i + 1;
        if (j + 1 < h.length && this.less(h[j + 1]!, h[j]!)) j++;
        if (!this.less(h[j]!, tail)) break;
        h[i] = h[j]!;
        i = j;
      }
      h[i] = tail;
    }
    return first?.item;
  }
}

export function search<S, A>(model: Space<S, A>, start: S, limit = 250000) {
  type Node = Link<S, A>;
  const side = () => ({ seen: new Map<string, Node>(), queues: [] as Queue<Node>[], turn: 0 });
  const forward = side(),
    backward = side();
  let expanded = 0;
  function path(node?: Node) {
    const actions: A[] = [];
    while (node?.via) {
      actions.push(node.via.action);
      node = node.via.parent;
    }
    return actions;
  }
  function insert(state: S, reverse: boolean, via?: Node['via']) {
    const here = reverse ? backward : forward;
    const key = model.key(state);
    if (here.seen.has(key)) return;
    const node = { state, via, depth: via ? via.parent.depth + 1 : 0, closed: false };
    if (!reverse && model.solved(state)) return path(node).reverse();
    const meet = (reverse ? forward : backward).seen.get(key);
    if (meet)
      return path(reverse ? meet : node)
        .reverse()
        .concat(path(reverse ? node : meet));
    const scores = model.scores(state, reverse);
    if (!scores) return;
    if (!scores.length || (here.queues.length && scores.length !== here.queues.length))
      throw Error('Expected a fixed number of search priorities');
    here.seen.set(key, node);
    scores.forEach((value, i) => (here.queues[i] ??= new Queue<Node>()).push(node, value + node.depth));
  }
  let actions = insert(start, false);
  if (model.inverse && !actions) {
    for (const root of model.inverse.roots) {
      if (!model.solved(root)) throw Error('Invalid reverse root');
      actions = insert(root, true);
      if (actions) break;
    }
  }
  while (!actions && expanded < limit) {
    const reverse = !!model.inverse && expanded % 2 === 1 && backward.queues.length > 0;
    const here = reverse ? backward : forward;
    const queue = here.queues[here.turn++ % here.queues.length];
    let parent = queue?.pop();
    while (parent?.closed) parent = queue?.pop();
    if (!parent) {
      if (!reverse) return { status: 'exhausted' as const, expanded };
      backward.queues.length = 0;
      continue;
    }
    parent.closed = true;
    expanded++;
    const edges = reverse ? model.inverse!.predecessors(parent.state) : model.successors(parent.state);
    for (const [action, state] of edges) {
      actions = insert(state, reverse, { action, parent });
      if (actions) break;
    }
  }
  return actions ? { status: 'solved' as const, actions, expanded } : { status: 'budget' as const, expanded };
}
