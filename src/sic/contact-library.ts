import { gridPermanence } from './algebra/grid-permanence.ts';
import { fact, witnesses } from './algebra/inference.ts';
import type { Board } from './context-board.ts';
import type { NativeRows, PixelBox } from '../logos-engine/v6-native-observer.ts';

type Positions = ReadonlyMap<string, PixelBox>;
type Trace = { from: number; to: number; id: string };
type Role = 'pull' | 'push';
type Contact = { actor: number; axis: number; mode?: Role; tracks: Trace[] };

// Each operator receives observations or a projection, never game metadata.
// Require a unique outline assignment. A lost track is not a stationary object.
function project(b: Board, previous: Positions, current: Positions) {
  const { pitch, left, top } = b.grid;
  const site = ([x, y, r, d]: PixelBox) => {
    if (r - x + 1 !== pitch || d - y + 1 !== pitch || (x - left) % pitch || (y - top) % pitch) return;
    const n = (x - left + 64 * (y - top)) / pitch;
    if (n in b.cells) return n;
  };
  const traces: Trace[] = [];
  for (const [id, box] of previous) {
    const next = current.get(id);
    if (!next) continue;
    const from = site(box),
      to = site(next);
    if (from !== undefined && to !== undefined && from !== to) traces.push({ id, from, to });
  }
  return traces;
}

function track(board: Board, before: NativeRows, after: NativeRows) {
  const tracker = gridPermanence();
  return project(board, tracker.begin(before), tracker.locate(after));
}

function classify(board: Board, traces: Trace[]): Contact | undefined {
  const actor = board.active,
    from = board.positions[actor]!;
  const movers = traces.filter((t) => t.from === from);
  if (movers.length !== 1) return;
  const axis = movers[0]!.to - from;
  const cargo = traces.filter((t) => board.cells[t.from] === board.grid.roles[actor]!.load);
  const mode = { variable: 'mode' };
  const rows = [
    fact('prediction', { mode: 'push', source: from + axis, destination: from + 2 * axis }, 'ahead'),
    fact('prediction', { mode: 'pull', source: from - axis, destination: from }, 'behind'),
    ...cargo.map((t) => fact('motion', { source: t.from, destination: t.to }, t.id)),
  ];
  const source = { variable: 'source' },
    destination = { variable: 'destination' };
  const result = witnesses(
    rows,
    [
      { predicate: 'prediction', pattern: { mode, source, destination } },
      { predicate: 'motion', pattern: { source, destination } },
    ],
    64,
  );
  if (result.status !== 'complete' || result.value.length > 1) return;
  const value = result.value[0]?.values.mode;
  return { actor, axis, tracks: traces, ...(value === 'pull' || value === 'push' ? { mode: value } : {}) };
}

function revise(b: Board, contact: Pick<Contact, 'actor' | 'mode'>): Board {
  if (!b.delivery || !contact.mode) return b;
  const pulls = new Set(b.delivery.pulls);
  if (contact.mode === 'pull') pulls.add(contact.actor);
  else pulls.delete(contact.actor);
  return { ...b, delivery: { ...b.delivery, pulls: [...pulls] } };
}

export const contactLibrary = {
  track: { version: 1, needs: ['frames', 'lattice'], run: track },
  classify: { version: 1, needs: ['track', 'active', 'load'], run: classify },
  revise: { version: 1, needs: ['classify', 'delivery'], run: revise },
} as const;

export function observedContact(b: Board, before: NativeRows, after: NativeRows) {
  const traces = contactLibrary.track.run(b, before, after);
  const contact = contactLibrary.classify.run(b, traces);
  if (!contact) return;
  return { contact, board: contactLibrary.revise.run(b, contact) };
}
