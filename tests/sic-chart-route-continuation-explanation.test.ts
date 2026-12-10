import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeObservation, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { chartEdgeKey } from '../src/logos-engine/v6-chart-navigation-geometry.ts';
import { createSicChartRoute } from '../src/sic/chart-route.ts';
import { chartRouteExplanation, composeChartRouteReturn, readChartRouteReturn } from '../src/sic/chart-route-explanation.ts';
import { measureChartSlotConsumption, measureChartUnchangedRoom, measureChartRegisteredView } from '../src/sic/chart-route-continuation-explanation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-chart-route-899b8ac5-returns.json.gz', import.meta.url))).toString());
const sample = (action: number) => fixture.samples.find((s: any) => s.action === action);
const observation = (packet: any, ref: string): NativeObservation => ({ observation_ref: ref, level_epoch: Number(ref.match(/:epoch:(\d+)/)![1]),
  level: packet.level, levels_completed: packet.levelsCompleted, state: packet.state, frame_hash: ref.split(':frame:')[1],
  available_action_refs: packet.availableActionIds.map((id: number) => 'ACTION' + id), palette: packet.palette }) as NativeObservation;
async function record(action: number) {
  const s = sample(action), family = createSicChartRoute(), before = observation(s.before, s.evidence.beforeRef), after = observation(s.after, s.evidence.afterRef);
  const proposal = structuredClone(s.proposal);
  const result = await family.record!(before, after, { action_ref: 'ACTION' + s.command.id, data: {} },
    s.before.frame, s.after.frame, proposal, 0, s.after.frames);
  const facts = readChartRouteReturn(result.resolutionObservation, before.observation_ref, after.observation_ref);
  assert.ok(facts, `native A${action} return must be readable`);
  const clause = composeChartRouteReturn(facts); assert.ok(isReasoningClause(clause));
  return { s, before, after, proposal, result, facts, family, state: family.state().state as any, text: renderSentence(clause, s.before.palette) };
}

test('all 22 retained native returns keep the original position, opened-link and visit state', async () => {
  for (const s of fixture.samples) {
    const r = await record(s.action);
    if (s.expectedNativeState) for (const key of ['positions', 'open', 'visited']) assert.deepEqual(r.state[key], s.expectedNativeState[key], `A${s.action}: ${key}`);
    assert.deepEqual(s.proposal, r.proposal, 'Explanation measurement does not mutate the selected proposal');
  }
});

test('A3 names cyan consumption and the measured right-border reaction which makes the recorded link available', async () => {
  const r = await record(3); assert.equal(r.facts.kind, 'slot_consumption');
  if (r.facts.kind !== 'slot_consumption') return;
  assert.deepEqual(r.facts.slots, [{ box: [18, 53, 24, 59], before: [10], after: [] }]);
  assert.equal(r.facts.boundary.beforePixels, 66); assert.equal(r.facts.boundary.afterPixels, 0);
  assert.equal(r.facts.boundary.beforeFrameIndex, 0); assert.equal(r.facts.boundary.frameIndex, 22);
  assert.equal(r.facts.acquiredMarkRef, sample(3).evidence.beforeRef, 'The immediately preceding gain is the recorded supporting observation');
  assert.match(r.text, /Cyan disappeared from the slot at pixel \(22, 57\)/);
  assert.match(r.text, /rightmost border changed from 66 pixels to 0 pixels/);
  assert.match(r.text, /comparison of frame 1 and frame 23/);
  assert.match(r.text, /next route can include the cyan connection between the room at pixel \(30, 29\) and the room at pixel \(36, 29\)/);
});

test('all ten native consumptions preserve their actual color, boundary side and previous gain reference', async () => {
  for (const n of [3, 11, 25, 28, 37, 45, 51, 59, 65, 68]) {
    const r = await record(n); assert.equal(r.facts.kind, 'slot_consumption');
    if (r.facts.kind !== 'slot_consumption') continue;
    assert.ok(r.facts.beforeInventory.includes(r.facts.ink)); assert.ok(!r.facts.afterInventory.includes(r.facts.ink));
    assert.ok(r.facts.boundary.beforePixels > r.facts.boundary.afterPixels);
    assert.ok(r.facts.acquiredMarkRef); assert.equal(r.facts.boundary.side, [28, 51].includes(n) ? 'top' : 'right');
    assert.ok(r.state.open.includes(chartEdgeKey(r.facts.link)));
  }
  const last = await record(68); assert.match(last.text, /Orange disappeared from the slot at pixel \(38, 57\)/);
  assert.match(last.text, /61 pixels to 0 pixels/);
  assert.match(last.text, /room at pixel \(48, 21\) and the room at pixel \(53, 21\)/);
});

test('A4 preserves both possible rooms and A5 states which one can finish on the current move', async () => {
  const unchanged = await record(4); assert.equal(unchanged.facts.kind, 'unchanged_room');
  assert.match(unchanged.text, /view of the room remained unchanged/);
  assert.match(unchanged.text, /does not confirm the crossing/);
  assert.match(unchanged.text, /possible room at pixel \(30, 29\) and the possible room at pixel \(36, 29\)/);
  const s = sample(5), choice = chartRouteExplanation(s.choiceFacts, s.evidence.cited);
  const captured = captureChoiceRationale(choice, { observationRef: s.evidence.beforeRef, sequence: 4, level: 1, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  const why = renderSentence(captured.clause, s.before.palette);
  assert.match(why, /2 possible rooms agree on Right/);
  assert.match(why, /2 moves from the possible room at pixel \(30, 29\)/);
  assert.match(why, /current move can reach the yellow mark at pixel \(42, 29\) from the possible room at pixel \(36, 29\)/);
  assert.doesNotMatch(why, /2 moves from 2 possible rooms/);
  const complete = await record(5);
  assert.match(complete.text, /from 1 of 2 possible rooms/);
  assert.match(complete.text, /inferred origin at the room at pixel \(36, 29\) if the arrival/);
  assert.match(complete.text, /does not confirm the landing/);
});

test('all eight registered charts preserve correspondence, unique current position and retained acquisitions', async () => {
  const counts = new Map([[33, 6], [42, 6], [44, 12], [47, 12], [49, 20], [56, 6], [58, 18], [66, 18]]);
  for (const [n, count] of counts) {
    const r = await record(n); assert.equal(r.facts.kind, 'registered_chart');
    if (r.facts.kind !== 'registered_chart') continue;
    assert.equal(r.facts.sharedConnections.length, count);
    assert.deepEqual(r.state.positions, [r.facts.currentPosition]);
    assert.match(r.text, /returned position cue confirms the room/);
    assert.match(r.text, r.facts.revelation?.probes.length ? /can begin the route.*from the room/ : /next route can begin from the room/);
    if (n === 33) {
      assert.deepEqual(r.facts.earlierPosition, [38, 19]); assert.deepEqual(r.facts.currentPosition, [29, 22]);
      assert.match(r.text, /projected room at pixel \(39, 20\) on the earlier map/);
    }
    if (n === 66) { assert.equal(r.facts.retainedOpen.length, 2); assert.equal(r.facts.retainedVisits.length, 2); }
  }
});

test('the five native map revelations answer the unfinished-level question and expose the test allowed next', async () => {
  const cases = [
    { action: 33, rooms: 6, connections: 8, mark: [35, 16], ink: 6, moves: 2, command: 'ACTION4' },
    { action: 42, rooms: 5, connections: 6, mark: [32, 16], ink: 10, moves: 1, command: 'ACTION1' },
    { action: 47, rooms: 6, connections: 8, mark: [38, 13], ink: 12, moves: 1, command: 'ACTION1' },
    { action: 56, rooms: 10, connections: 12, mark: [23, 19], ink: 10, moves: 1, command: 'ACTION1' },
    { action: 66, rooms: 6, connections: 10, mark: [47, 15], ink: 12, moves: 1, command: 'ACTION1' },
  ];
  for (const expected of cases) {
    const r = await record(expected.action); assert.equal(r.facts.kind, 'registered_chart');
    if (r.facts.kind !== 'registered_chart') continue;
    const d = r.facts.revelation; assert.ok(d);
    assert.equal(d.beforeCompleted, d.afterCompleted); assert.equal(d.level, r.s.level);
    assert.equal(d.addedRooms.length, expected.rooms); assert.equal(d.addedConnections.length, expected.connections);
    assert.equal(d.probes.length, 1); const probe = d.probes[0]!;
    assert.deepEqual(probe.mark, expected.mark); assert.equal(probe.ink, expected.ink);
    assert.equal(probe.route.length, expected.moves); assert.equal(probe.input, expected.command);
    assert.equal(probe.provisional, expected.action === 66);
    assert.match(r.text, new RegExp(`game did not record the completion of level ${r.s.level}`));
    const measured = expected.action === 66 ? 1 : expected.connections;
    assert.match(r.text, new RegExp(`${expected.rooms} additional rooms and ${measured} additional connection${measured === 1 ? '' : 's'}`));
    if (expected.action === 66) {
      assert.match(r.text, /9 possible connections remain unconfirmed/);
      assert.doesNotMatch(r.text, /10 additional connections|18 possible connections/);
    } else assert.doesNotMatch(r.text, /possible connections remain unconfirmed/);
    assert.match(r.text, /visible slots do not contain/);
    assert.match(r.text, /can begin the route of \d moves? from the room.*to test the/);
    const nativeNext = await r.family.propose(r.after, r.s.after.frame, [], 100) as any;
    assert.ok(nativeNext); assert.deepEqual(nativeNext.explanationTarget, { point: expected.mark, ink: expected.ink });
    assert.equal(nativeNext.actions[0].action_ref, expected.command, 'The published possibility agrees with the actual next native choice, without importing future observations');
    if (expected.action === 66) assert.match(r.text, /route includes an unconfirmed connection/);
  }
});

test('A66 distinguishes one measured connection from nine undirected possibilities without changing facts or route', async () => {
  const r = await record(66);
  if (r.facts.kind !== 'registered_chart' || !r.facts.revelation) throw new Error('Missing native A66 revelation');
  const d = r.facts.revelation, baseline = structuredClone(r.facts), state = structuredClone(r.family.state());
  assert.equal(d.addedConnections.length, 10); assert.equal(d.unconfirmed.length, 18);
  assert.match(r.text, /returned map showed 6 additional rooms and 1 additional connection/);
  assert.match(r.text, /9 possible connections remain unconfirmed/);
  assert.match(r.text, /keeps 2 open connections and 2 recorded visits/);
  assert.match(r.text, /Up can begin the route of 1 move.*orange mark at pixel \(48, 16\)/);
  assert.match(r.text, /route includes an unconfirmed connection/);
  // Reverse every listed undirected addition and duplicate the directed uncertainty witnesses.
  // A count of nine possibilities must not become eighteen, nor depend on link orientation.
  const reversed = { ...r.facts, revelation: { ...d,
    addedConnections: d.addedConnections.map(edge => ({ from: edge.to, to: edge.from })),
    unconfirmed: [...d.unconfirmed].reverse().concat(d.unconfirmed) } };
  const reread = readChartRouteReturn(reversed, r.before.observation_ref, r.after.observation_ref);
  assert.ok(reread); assert.equal(renderSentence(composeChartRouteReturn(reread), r.s.before.palette), r.text);
  // Erasing uncertainty cannot turn the compact -1 annotations into measured connections.
  assert.equal(readChartRouteReturn({ ...r.facts, revelation: { ...d, unconfirmed: [] } }, r.before.observation_ref, r.after.observation_ref), undefined);
  assert.deepEqual(r.facts, baseline); assert.deepEqual(r.family.state(), state);
  const next = await r.family.propose(r.after, r.s.after.frame, [], 100) as any;
  assert.ok(next); assert.equal(next.actions[0].action_ref, 'ACTION1');
  assert.deepEqual(next.explanationTarget, { point: [47, 15], ink: 12 });
});

test('ordinary registered views retain their sites without inventing an extension or a new exploration', async () => {
  for (const action of [44, 49, 58]) {
    const r = await record(action); assert.equal(r.facts.kind, 'registered_chart'); if (r.facts.kind !== 'registered_chart') continue;
    assert.deepEqual(r.facts.revelation?.addedRooms, []); assert.deepEqual(r.facts.revelation?.addedConnections, []);
    assert.deepEqual(r.facts.revelation?.probes, []);
    assert.doesNotMatch(r.text, /additional room|additional connection|did not record|to test/);
  }
});

test('revelation readers preserve structural facts through canonical serialization and reject invented continuation', async () => {
  for (const action of [33, 66]) {
    const r = await record(action); if (r.facts.kind !== 'registered_chart' || !r.facts.revelation) throw new Error('Missing native revelation');
    const d = r.facts.revelation, read = (revelation: unknown) => readChartRouteReturn({ ...r.facts, revelation }, r.before.observation_ref, r.after.observation_ref);
    const reorder = (value: any): any => Array.isArray(value) ? value.map(reorder) : value && typeof value === 'object'
      ? Object.fromEntries(Object.keys(value).sort().reverse().map(key => [key, reorder(value[key])])) : value;
    assert.ok(read(reorder(d)), 'Object key order must not change evidence qualification');
    assert.equal(read({ ...d, afterCompleted: d.beforeCompleted + 1 }), undefined);
    assert.equal(read({ ...d, addedRooms: [...d.addedRooms, r.facts.currentPosition] }), undefined);
    assert.equal(read({ ...d, addedConnections: [...d.addedConnections, r.facts.sharedConnections[0]] }), undefined);
    assert.equal(read({ ...d, probes: [{ ...d.probes[0], mark: [0, 0] }] }), undefined);
    assert.equal(read({ ...d, probes: [{ ...d.probes[0], route: [] }] }), undefined);
    assert.equal(read({ ...d, availableInputs: [] }), undefined);
    assert.equal(read({ ...d, inventory: [d.probes[0]!.ink] }), undefined);
    if (action === 66) {
      assert.equal(read({ ...d, unconfirmed: [] }), undefined);
      assert.equal(read({ ...d, probes: [{ ...d.probes[0], provisional: false }] }), undefined);
    }
  }
});

test('missing frames, unchanged inventory, another level and an unrelated scene change cannot certify a consumption', async () => {
  const r = await record(3); assert.equal(r.facts.kind, 'slot_consumption'); if (r.facts.kind !== 'slot_consumption') return;
  const f = r.facts, args = { before: r.before, after: r.after, input: f.input, first: r.s.before.frame, second: r.s.after.frame,
    frames: r.s.after.frames, sourceChart: r.proposal.local.chart, returnedChart: r.state.chart, ink: f.ink,
    edge: r.state.chart.links.find((edge: any) => chartEdgeKey(edge) === chartEdgeKey(f.link)), bounds: f.boundary.box,
    beforeFrameIndex: f.boundary.beforeFrameIndex, frameIndex: f.boundary.frameIndex, acquiredMarkRef: f.acquiredMarkRef!, recordedOpen: r.state.open };
  assert.ok(measureChartSlotConsumption(args));
  assert.equal(measureChartSlotConsumption({ ...args, frames: [] }), undefined);
  assert.equal(measureChartSlotConsumption({ ...args, first: args.second }), undefined);
  assert.equal(measureChartSlotConsumption({ ...args, after: { ...r.after, level_epoch: 2 } }), undefined);
  assert.equal(measureChartSlotConsumption({ ...args, recordedOpen: [] }), undefined);
  const changed = structuredClone(args.second); changed[0][0] = changed[0][0] === 1 ? 2 : 1;
  assert.equal(measureChartSlotConsumption({ ...args, second: changed }), undefined);
  const future = measureChartSlotConsumption({ ...args, acquiredMarkRef: r.after.observation_ref });
  assert.ok(future); assert.equal(future.acquiredMarkRef, null, 'Future evidence is never presented as a prior pickup');
  for (const rows of [[], [[]], [[5]], [null]] as unknown as NativeRows[]) {
    assert.equal(measureChartSlotConsumption({ ...args, first: rows }), undefined);
    assert.equal(measureChartSlotConsumption({ ...args, second: rows }), undefined);
  }
});

test('an ambiguous scene or changed chart cannot acquire a location just because a candidate position was supplied', async () => {
  const r = await record(33), args = { before: r.before, after: r.after, input: 'ACTION1', first: r.s.before.frame, second: r.s.after.frame,
    sourceChart: r.proposal.local.chart, returnedChart: r.state.chart, earlierCandidates: r.proposal.edges.map((e: any) => e.to),
    previousOpen: r.proposal.local.open, returnedOpen: r.state.open, previousVisits: r.proposal.local.visited, returnedVisits: r.state.visited };
  assert.ok(measureChartRegisteredView(args));
  assert.equal(measureChartRegisteredView({ ...args, earlierCandidates: [[1, 1], [2, 2]] }), undefined);
  assert.equal(measureChartRegisteredView({ ...args, returnedChart: { ...args.returnedChart, current: [1, 1] } }), undefined);
  assert.equal(measureChartRegisteredView({ ...args, second: sample(67).after.frame }), undefined);
  assert.equal(measureChartRegisteredView({ ...args, second: [] }), undefined);
  assert.equal(measureChartRegisteredView({ ...args, after: { ...r.after, levels_completed: r.after.levels_completed + 1 } }), undefined);
  const u = await record(4); assert.equal(u.facts.kind, 'unchanged_room'); if (u.facts.kind !== 'unchanged_room') return;
  const unchanged = { before: u.before, after: u.after, input: 'ACTION4', first: u.s.before.frame, second: u.s.after.frame,
    fieldBottom: u.facts.fieldBottom, previousRooms: u.facts.previousRooms, attemptedRooms: u.facts.attemptedRooms, possibleRooms: u.facts.possibleRooms };
  assert.ok(measureChartUnchangedRoom(unchanged));
  assert.equal(measureChartUnchangedRoom({ ...unchanged, possibleRooms: [u.facts.possibleRooms[0]!] }), undefined);
  const altered = structuredClone(unchanged.second); altered[0][0] = 1;
  assert.equal(measureChartUnchangedRoom({ ...unchanged, second: altered }), undefined);
});

test('continuation readers reject invented witnesses, malformed arrays and collapsed possible origins', async () => {
  for (const n of [3, 4, 33]) {
    const r = await record(n), read = (value: unknown) => readChartRouteReturn(value, r.before.observation_ref, r.after.observation_ref);
    assert.equal(read({ ...r.facts, afterRef: 'future' }), undefined);
    if (r.facts.kind === 'slot_consumption') {
      assert.equal(read({ ...r.facts, slots: [null] }), undefined);
      assert.equal(read({ ...r.facts, boundary: { ...r.facts.boundary, afterPixels: r.facts.boundary.beforePixels } }), undefined);
      assert.equal(read({ ...r.facts, boundary: { ...r.facts.boundary, side: 'left' } }), undefined);
      assert.equal(read({ ...r.facts, connectionRecorded: false }), undefined);
      assert.equal(read({ ...r.facts, acquiredMarkRef: r.after.observation_ref }), undefined);
    } else if (r.facts.kind === 'unchanged_room') {
      assert.equal(read({ ...r.facts, possibleRooms: [r.facts.possibleRooms[0]] }), undefined);
      assert.equal(read({ ...r.facts, previousRooms: [null] }), undefined);
    } else if (r.facts.kind === 'registered_chart') {
      assert.equal(read({ ...r.facts, sharedConnections: [null] }), undefined);
      assert.equal(read({ ...r.facts, sharedConnections: [...r.facts.sharedConnections, r.facts.sharedConnections[0]] }), undefined);
      assert.equal(read({ ...r.facts, currentPosition: [1, 1] }), undefined);
      assert.equal(read({ ...r.facts, currentBox: [0, 0, 2, 2] }), undefined);
      assert.equal(read({ ...r.facts, retainedOpen: [{ from: [1, 1], to: [2, 2] }] }), undefined);
    }
  }
});
