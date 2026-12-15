import {
  chartEdgeKey,
  chartPointKey,
  routeChart,
  type MeasuredChart,
  type ChartPoint,
  type ChartEdge,
} from '../logos-engine/v6-chart-navigation-geometry.ts';
import { compareContinuations } from './inner-voice-continuations.ts';

const same = (a: ChartPoint, b: ChartPoint) => a[0] === b[0] && a[1] === b[1];
const root = (e: ChartEdge) => JSON.stringify([chartPointKey(e.from), chartPointKey(e.to)].sort());

// A breadth-first search returns one shortest path. Distinguish *all* its
// possible first moves by checking the minimal suffix after each link.
export function chartContinuations(
  chart: MeasuredChart,
  positions: readonly ChartPoint[],
  target: ChartPoint,
  excluded: ReadonlySet<string>,
  blocked: readonly string[],
  directions: Readonly<Record<string, ChartPoint>>,
  available: readonly string[],
  history: string,
  remaining: number,
) {
  const commands = Object.keys(directions).filter((k) => available.includes(k));
  const models = positions.map(chartPointKey),
    paths: Map<string, ChartEdge[]>[] = [];
  for (const point of positions) {
    const shortest = routeChart(chart, point, target, excluded, blocked);
    if (!shortest?.length) return { reason: 'missing_route_from_possible_position' as const };
    if (shortest.length > remaining) return { reason: 'route_exceeds_budget' as const };
    const routes = new Map<string, ChartEdge[]>();
    const outgoing = chart.links.filter((e) => same(e.from, point) && !blocked.includes(chartEdgeKey(e)));
    for (const command of commands) {
      const matches = outgoing.filter((e) => same(e.delta, directions[command]!));
      if (matches.length !== 1) continue;
      const first = matches[0]!;
      if (!same(first.to, target) && excluded.has(chartPointKey(first.to))) continue;
      const rest = same(first.to, shortest[0]!.to)
        ? shortest.slice(1)
        : routeChart(chart, first.to, target, new Set([...excluded, chartPointKey(point)]), blocked);
      if (rest && rest.length + 1 === shortest.length) routes.set(command, [first, ...rest]);
    }
    if (!routes.size) return { reason: 'directional_command_unavailable' as const };
    paths.push(routes);
  }
  const viability = compareContinuations(
    history,
    models,
    commands,
    paths.map((p, i) => ({
      history,
      observation: history,
      model: models[i]!,
      allowed: [...p.keys()],
      grounds: new Map([...p].map(([k, path]) => [k, path.map(root)])),
    })),
  );
  const command = viability?.common[0];
  if (!viability || !command) return { reason: 'first_directions_disagree' as const };
  const routes = paths.map((p) => p.get(command)!);
  return { command, routes, viability };
}
