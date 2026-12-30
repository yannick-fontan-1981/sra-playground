import { Queue } from './portfolio.ts';

// Alternate exploration of different cells with exploitation of the best
// remaining entry. Both indices reference the same tickets. Popping one
// invalidates its other entry, so no work item can run twice.
export function featureCells<T>(newCellFirst = false) {
  type Ticket = { item: T; live: boolean };
  type Cell = { pending: Queue<Ticket>; count: number };
  const cells = new Map<string, Cell>();
  const best = new Queue<Ticket>();
  let exploit = true;
  let next: string | undefined;
  function take(queue: Queue<Ticket>) {
    let t;
    while ((t = queue.pop())) {
      if (!t.live) continue;
      t.live = false;
      return t;
    }
  }
  return {
    push(item: T, priority: number, signature: string, weight: number) {
      let cell = cells.get(signature);
      if (!cell) {
        cell = { pending: new Queue<Ticket>(), count: 0 };
        cells.set(signature, cell);
        if (newCellFirst) next = signature;
      }
      const ticket = { item, live: true };
      cell.count++;
      cell.pending.push(ticket, weight);
      best.push(ticket, priority);
    },
    pop() {
      exploit = !exploit;
      if (!exploit) return take(best)?.item;
      if (next !== undefined) {
        const id = next;
        next = undefined;
        const cell = cells.get(id)!;
        cells.delete(id);
        const t = take(cell.pending);
        if (t) {
          if (--cell.count > 0) cells.set(id, cell);
          return t.item;
        }
      }
      for (const [id, cell] of cells) {
        cells.delete(id);
        const t = take(cell.pending);
        if (t) {
          if (--cell.count > 0) cells.set(id, cell);
          return t.item;
        }
      }
    },
  };
}
