import assert from 'node:assert/strict';
import test from 'node:test';
import { chartEdgeKey, chartPointKey, type ChartEdge, type ChartRectangle, type MeasuredChart } from '../src/logos-engine/v6-chart-navigation-geometry.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { createSicChartRoute } from '../src/sic/chart-route.ts';
import { measureCompactChart } from '../src/sic/compact-chart.ts';
import { readNativeResolution } from '../src/sic/native-resolution.ts';
import { cropObservedAnimation } from '../src/sic/completion-evidence.ts';

const node = (x: number, y: number, inside: number): ChartRectangle => ({
  center: [x, y], bbox: [x - 2, y - 2, x + 2, y + 2], size: 5, edge: 3, corner: 3, inside, center_value: inside,
});

function link(from: ChartRectangle, to: ChartRectangle, annotation: number): ChartEdge[] {
  const dx = Math.sign(to.center[0] - from.center[0]), dy = Math.sign(to.center[1] - from.center[1]);
  return [{ from: from.center, to: to.center, delta: [dx, dy], annotation },
    { from: to.center, to: from.center, delta: [-dx, -dy], annotation }];
}

test('a room that already revealed a chart can be crossed on the return from a key', async () => {
  const origin = node(2, 8, 9), revealed = node(8, 8, 9), current = node(14, 8, 9), exit = node(20, 8, 9);
  const keyRoom = node(14, 2, 5), slot = node(4, 16, 0);
  const chart: MeasuredChart = { nodes: [origin, revealed, current, exit, keyRoom],
    links: [...link(origin, revealed, 13), ...link(revealed, current, 13), ...link(current, exit, 5), ...link(current, keyRoom, 13)],
    origin: origin.center, current: current.center, pitch: 6, goal_annotation_hypothesis: 9,
    slots: [slot], slot_background: 0, field_bottom: 14, evidence: ['chart'], epoch: 1 };
  const rows = Array.from({ length: 20 }, () => Array<number>(24).fill(0));
  rows[16]![4] = 5;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'with-key', level: 1,
    levels_completed: 0, state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] }, 1);
  const family = createSicChartRoute();
  const state = { chart, positions: [keyRoom.center], open: [], visited: [chartPointKey(keyRoom.center)],
    attempts: [], evidence: ['chart'], frame: observation.frame_hash, chartRooms: [revealed, current].map(room => chartPointKey(room.center)) };
  family.restore({ state });
  const proposal = await family.propose(observation, rows, [], 4);
  assert.equal(proposal?.actions[0]?.action_ref, 'ACTION2');
  assert.deepEqual(proposal?.edges[0]?.to, current.center);
  assert.ok(proposal);
  const beforeClick = rows.map(row => [...row]);
  beforeClick[1]![1] = 2;
  const open = rows.map(row => [...row]);
  open[16]![4] = 0;
  const closed = open.map(row => [...row]);
  closed[2]![23] = 5;
  const observationAfterOpening = { ...observation, frame_hash: 'boundary-open' };
  const boundary = await family.record!(observation, observationAfterOpening, proposal.actions[0]!, beforeClick, open, proposal, 0, [closed, open]);
  assert.match(boundary.reviewEvidence ?? '', /disappear from part of the right boundary/);
  assert.equal(boundary.resolutionAnimation?.beforeFrameIndex, 0);
  assert.equal(boundary.resolutionAnimation?.frameIndex, 1);
  assert.match(cropObservedAnimation(boundary.resolutionAnimation!, beforeClick, [closed, open])?.beforeLabel ?? '', /Animation frame 1/);

  const chartBoardRef = 's:epoch:1:revision:2:frame:chart';
  const unresolvedRoomRef = 's:epoch:1:revision:3:frame:with-key';
  family.restore({ state: { ...state, positions: [revealed.center, current.center], chartBoardRef,
    evidence: [chartBoardRef, unresolvedRoomRef] } });
  const uncertain = await family.propose(observation, rows, [], 4);
  assert.ok(uncertain);
  assert.equal(uncertain.actions[0]?.action_ref, 'ACTION4');
  assert.equal(uncertain.landingOptions, 1);
  const resolution = readNativeResolution({
    sessionId: 's', sequence: 2, level: 1, phase: 'authorised_not_executed',
    lastDecision: family.id, proposal: { ...uncertain, binding: { observation_ref: unresolvedRoomRef } },
    trace: [{ kind: 'proposal', family: family.id }, { kind: 'before_guard', family: family.id, index: 0, admitted: true }],
  });
  assert.deepEqual(resolution?.resolutionEvidence?.projectedPaths?.paths, [
    [revealed.center, current.center, exit.center], [current.center, exit.center],
  ]);
  assert.match(resolution?.resolutionEvidence?.why ?? '', /1 of the 2 possible locations/);
  assert.match(resolution?.resolutionEvidence?.expected ?? '', /chart room at row 9, column 15/);
  assert.equal(resolution?.resolutionEvidence?.observations.find(source => source.primary)?.observationRef, unresolvedRoomRef);
  assert.ok(resolution?.resolutionEvidence?.observations.some(source => source.observationRef === chartBoardRef));
  const officialReturn = { ...observation, level_epoch: 2, levels_completed: 1 };
  const result = await family.record!(observation, officialReturn, uncertain.actions[0]!, rows, rows, uncertain, 0, [rows]);
  assert.match(result.reviewEvidence ?? '', /If the marker triggered the advance, SIC was likely in the chart room at row 9, column 15/);
  assert.match(result.reviewEvidence ?? '', /provides no position mark that confirms where the move ended/);
  const flash = rows.map(row => row.map(() => 1));
  const alternate = rows.map(row => row.map(() => 2));
  const nextRoom = rows.map(row => row.map(() => 3));
  const frames = [flash, alternate, flash, alternate, nextRoom];
  const animated = await family.record!(observation, officialReturn, uncertain.actions[0]!, rows, nextRoom, uncertain, 0, frames);
  assert.equal(animated.resolutionCompletion, undefined);
  assert.match(animated.reviewEvidence ?? '', /The chart predicted that Right.*1 of the 2 plausible positions/);
  assert.match(animated.reviewEvidence ?? '', /animation alternates two views without showing where the move ended/);
  assert.deepEqual(animated.resolutionAnimation, { beforeFrameIndex: 0, frameIndex: 1, bounds: [0, 0, 23, 19], comparison: 'level_transition' });
  const proof = cropObservedAnimation(animated.resolutionAnimation!, rows, frames);
  assert.equal(proof?.label, 'Level transition');
  assert.deepEqual(proof?.before, flash);
  assert.deepEqual(proof?.after, alternate);
});

test('register touching rooms and read a gated edge from the room boundary', async () => {
  const origin = node(12, 30, 9), previous = { ...node(18, 30, 9), corner: 0 }, landing = node(24, 30, 9);
  const retained: MeasuredChart = { nodes: [origin, previous, landing], pitch: 6,
    links: [...link(origin, previous, 13), ...link(previous, landing, 13)], origin: origin.center, current: previous.center,
    goal_annotation_hypothesis: 9, slots: [], slot_background: 4, field_bottom: 53, evidence: ['old-chart'], epoch: 1 };
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(5));
  for (const spec of [
    { ...node(12, 30, 9), center_value: 0 }, node(17, 30, 9),
    { ...node(22, 30, 9), corner: 0 }, node(22, 25, 12), node(27, 30, 9),
  ]) {
    const [l, t, r, b] = spec.bbox;
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
      rows[y]![x] = (x === l || x === r) && (y === t || y === b) ? spec.corner
        : x === l || x === r || y === t || y === b ? spec.edge : spec.inside!;
    }
    rows[spec.center[1]]![spec.center[0]] = spec.center_value;
  }
  for (let y = 23; y <= 36; y++) rows[y]!.fill(12, 58);
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'compact', level: 1, levels_completed: 0,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] }, 1);
  const chart = measureCompactChart(rows, observation, retained, [landing.center]);
  assert.ok(chart);
  assert.equal(chart.pitch, 5);
  assert.deepEqual(chart.current, [22, 30]);
  const exit = chart.links.find(edge => chartEdgeKey(edge) === chartEdgeKey({ from: [22, 30], to: [27, 30] }));
  assert.equal(exit?.annotation, 12);
  assert.ok(chart.unconfirmed.includes(chartEdgeKey({ from: [22, 30], to: [22, 25] })));
  assert.equal(measureCompactChart(rows, observation, retained, [previous.center]), null);
});
