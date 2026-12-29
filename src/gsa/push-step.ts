export type State = { player: number; boxes: number[] };
export function pushStep(floor: ReadonlySet<number>, directions: readonly number[]) {
  return function step(state: State, id: number): State {
    const d = directions[id - 1];
    if (!d) throw RangeError('Expected a direction');
    const player = state.player + d;
    if (!floor.has(player)) return state;
    if (!state.boxes.includes(player)) return { player, boxes: state.boxes };
    if (!floor.has(player + d) || state.boxes.includes(player + d)) return state;
    return { player, boxes: state.boxes.map((p) => (p === player ? p + d : p)) };
  };
}
