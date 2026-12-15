import { createSicChartRoute } from '../../../../src/sic/chart-route.ts';
import { chartPointKey, routeChart } from '../../../../src/logos-engine/v6-chart-navigation-geometry.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
export async function example(
  variant = 0,
  { cut = false, reverse = false, available = [1, 2, 3, 4], limit = 8 } = {},
) {
  const pitch = [6, 7, 9][variant],
    ink = [9, 10, 12][variant];
  const nodes = [];
  function point(a, b, inside = null) {
    const [x, y] =
      variant === 1
        ? [35 - pitch * b, 7 + pitch * a]
        : variant === 2
          ? [42 - pitch * a, 38 - pitch * b]
          : [5 + pitch * a, 5 + pitch * b];
    const size = [5, 3, 7][variant],
      k = (size - 1) / 2;
    const r = {
      center: [x, y],
      bbox: [x - k, y - k, x + k, y + k],
      size,
      edge: 3 + variant,
      corner: 3 + variant,
      inside,
      center_value: inside ?? 0,
    };
    nodes.push(r);
    return r.center;
  }
  const origin = point(0, 1, ink),
    a = point(1, 1),
    b = point(1, 3),
    top = point(2, 1),
    goal = point(3, 1, ink);
  const west = point(1, 2),
    south = point(2, 3),
    bend = point(3, 3),
    east = point(3, 2);
  const links = [];
  function link(from, to) {
    links.push({
      from,
      to,
      delta: [Math.sign(to[0] - from[0]), Math.sign(to[1] - from[1])],
      annotation: 6 + variant,
    });
  }
  function path(...p) {
    for (let i = 1; i < p.length; i++) {
      link(p[i - 1], p[i]);
      link(p[i], p[i - 1]);
    }
  }
  path(origin, a, top, goal);
  path(b, west, a);
  path(b, south, bend, east);
  if (!cut) path(east, goal);
  if (reverse) links.reverse();
  const chart = {
    nodes,
    links,
    current: a,
    origin,
    pitch,
    goal_annotation_hypothesis: ink,
    slots: [],
    slot_background: 0,
    field_bottom: 48,
    evidence: ['chart'],
    epoch: 1,
  };
  const positions = [a, b];
  const rows = Array.from({ length: 50 }, () => Array(50).fill(0));
  const obs = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      available_action_refs: available.map((i) => 'ACTION' + i),
    },
    3,
  );
  const state = {
    chart,
    positions,
    open: [],
    visited: [],
    attempts: [],
    evidence: ['chart', 'unresolved'],
    frame: obs.frame_hash,
    chartRooms: positions.map(chartPointKey),
  };
  const family = createSicChartRoute();
  family.restore({ state });
  const p = await family.propose(obs, rows, {}, limit);
  const primary = positions.map((start) =>
    routeChart(chart, start, goal, new Set(), [])?.map((e) => e.delta),
  );
  return {
    variant,
    chart,
    goal,
    positions,
    obs,
    primary,
    proposal: p?.actions[0]?.action_ref ?? null,
    advice: p?.viability,
    family,
    p,
    rows,
  };
}
if (import.meta.main)
  for (const v of [0, 1, 2]) {
    for (const opt of [{}, { reverse: true }, { cut: true }]) {
      const r = await example(v, opt);
      console.log(v, opt, JSON.stringify(r.primary), r.proposal);
    }
  }
