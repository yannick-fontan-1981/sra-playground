import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { answerReaction, chooseReaction, type Reaction } from './inner-voice-reactions.ts';
import {
  projectPursuit,
  projectRetreat,
  pursuitStateKey,
  pursuitPointKey as key,
  type PursuitDirection,
  type PursuitState,
  type PursuitTerrain,
} from './pursuit-forecast.ts';

type Orders = readonly (readonly PursuitDirection[])[];
type Forecast = {
  source: string;
  input: string;
  before: PursuitState;
  actor: NativePoint;
  conditional: NativePoint[];
  independent: NativePoint[];
  test?: Reaction;
};
const unique = (points: NativePoint[]) => [...new Map(points.map((p) => [key(p), p])).values()];

// Compare the same mobile, geometry and time step. The rival evolves
// from the original actor position. No neutral command is presumed.
export function forecastRetreat(
  source: string,
  terrain: PursuitTerrain,
  before: PursuitState,
  orders: Orders,
  input: PursuitDirection,
): Forecast | undefined {
  if (!source || !orders.length || before.peers.length !== 1) return;
  const conditional: NativePoint[] = [],
    independent: NativePoint[] = [];
  let actor: NativePoint | undefined;
  for (const order of orders) {
    const next = projectPursuit(before, terrain, input, order);
    if (!next || next.peers.length !== 1 || before.obstacles.some((p) => key(p) === key(next.actor))) return;
    const rival = projectRetreat(before.actor, before.peers, before.obstacles, terrain, order);
    if (!rival || rival.length !== 1) return;
    actor = next.actor;
    conditional.push(next.peers[0]!);
    independent.push(rival[0]!);
  }
  if (!actor) return;
  const row: Forecast = {
    source,
    input: input[0],
    before,
    actor,
    conditional: unique(conditional),
    independent: unique(independent),
  };
  if (row.conditional.length === 1 && row.independent.length === 1) {
    row.test = {
      source,
      input: row.input,
      subject: pursuitStateKey(before),
      conditional: key(row.conditional[0]!),
      independent: key(row.independent[0]!),
    };
  }
  return row;
}

export function chooseRetreat(options: Forecast[]) {
  const first = options[0];
  if (
    !first ||
    options.some(
      (t) => t.source !== first.source || pursuitStateKey(t.before) !== pursuitStateKey(first.before),
    )
  )
    return;
  const comparison = chooseReaction(
    first.source,
    options.map((t) => t.input),
    options.flatMap((t) => (t.test ? [t.test] : [])),
  );
  if (!comparison) return;
  const forecast = options.find((o) => o.input === comparison.selected.input)!;
  return { forecast, comparison };
}
export type RetreatTrial = NonNullable<ReturnType<typeof chooseRetreat>>;

export function reviewRetreat(
  trial: RetreatTrial,
  source: string,
  input: string,
  before: PursuitState | null,
  after: PursuitState | null,
) {
  const { forecast: f } = trial;
  if (
    source !== f.source ||
    input !== f.input ||
    !before ||
    pursuitStateKey(before) !== pursuitStateKey(f.before)
  )
    return 'untested';
  if (
    !after ||
    after.peers.length !== 1 ||
    key(after.actor) !== key(f.actor) ||
    pursuitStateKey({ ...before, obstacles: after.obstacles }) !== pursuitStateKey(before)
  )
    return 'unknown';
  const actual = key(after.peers[0]!);
  if (f.test) return answerReaction(f.test, source, input, pursuitStateKey(before), actual);
  // Preserve all leading orders. A tied prediction cannot justify a choice.
  const active = f.conditional.some((p) => key(p) === actual),
    passive = f.independent.some((p) => key(p) === actual);
  if (active && passive) return 'indistinguishable';
  if (!active && !passive) return 'neither';
  return 'ambiguous';
}
