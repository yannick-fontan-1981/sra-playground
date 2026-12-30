/** Each state exposes a fixed number of directed ports. A negative
 * successor marks an absent edge. Target identities are independent bits,
 * with no limit on the number of destinations or ports. */
export interface ReachGraph {
  degree: number;
  next: (vertex: number, port: number) => number;
  targets: (vertex: number) => bigint;
}

/** A partition belongs to exactly one immutable graph. Its reachable
 * target sets can outlive the shared depth-first workspace. */
export class ReachGroups {
  readonly group: Int32Array;
  readonly closure: bigint[] = [0n];
  constructor(size: number) {
    this.group = new Int32Array(size);
  }
  get bytes() {
    return this.group.byteLength + 64 * this.closure.length;
  }
}

/** Iterative Tarjan traversal of the as yet unknown part of the graph.
 * An SCC is completed only when all its outgoing components have final
 * answers, so one union answers every query originating in that SCC. */
export class ReachWorkspace {
  private readonly entered: Int32Array;
  private readonly low: Int32Array;
  private readonly active: Int32Array;
  private readonly path: Int32Array;
  private readonly ports: Int32Array;
  constructor(size: number) {
    this.entered = new Int32Array(size);
    this.low = new Int32Array(size);
    this.active = new Int32Array(size);
    this.path = new Int32Array(size);
    this.ports = new Int32Array(size);
  }
  get bytes() {
    return this.entered.byteLength * 5;
  }
  resolve(graph: ReachGraph, saved: ReachGroups, start: number): bigint {
    if (start < 0) return 0n;
    const { group, closure } = saved;
    if (group[start]) return closure[group[start]!]!;
    const { entered, low, active, path, ports } = this;
    if (start >= group.length || group.length > entered.length) throw RangeError('Invalid reach query');
    let count = 0,
      top = 0,
      depth = 0;
    function enter(v: number) {
      entered[v] = low[v] = ++count;
      active[top++] = v;
      path[depth] = v;
      ports[depth++] = 0;
    }
    enter(start);
    while (depth) {
      const v = path[depth - 1]!,
        d = ports[depth - 1]!;
      if (d < graph.degree) {
        ports[depth - 1] = d + 1;
        const to = graph.next(v, d);
        if (to < 0 || group[to]) continue;
        if (!entered[to]) enter(to);
        else low[v] = Math.min(low[v]!, entered[to]!);
        continue;
      }
      depth--;
      if (depth) {
        const back = path[depth - 1]!;
        low[back] = Math.min(low[back]!, low[v]!);
      }
      if (entered[v] !== low[v]) continue;
      const id = closure.length,
        end = top;
      let bits = 0n;
      do {
        const member = active[--top]!;
        group[member] = id;
        entered[member] = 0;
        bits |= graph.targets(member);
      } while (active[top] !== v);
      for (let i = top; i < end; i++) {
        const member = active[i]!;
        for (let k = 0; k < graph.degree; k++) {
          const to = graph.next(member, k);
          if (to >= 0 && group[to] !== id) bits |= closure[group[to]!]!;
        }
      }
      closure.push(bits);
    }
    return closure[group[start]!]!;
  }
}
