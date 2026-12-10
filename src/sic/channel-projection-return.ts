import type { NativeCommand, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { FallbackProjection } from './fallback-projections.ts';
import { observedTrackedRegions } from './completion-evidence.ts';
import { composePairedChannelsReturn, measurePairedChannelsReturn, readPairedChannelsReturn } from './paired-channels-explanation.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Measure an exploratory click only after execution. Keep the public-input
 * owner separate from the dedicated route family, including on completion. */
export function channelProjectionRecord(projection: FallbackProjection | undefined, command: NativeCommand,
  before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  if (!projection || projection.check.kind !== 'channel' || projection.command.action_ref !== 'ACTION6'
    || command.action_ref !== 'ACTION6' || projection.command.data.x !== command.data.x
    || projection.command.data.y !== command.data.y || !projection.choice?.criterion.startsWith('channels.')) return;
  const { memory: { plan: { layout, threads } }, tile: step } = projection.check;
  const route = threads.find(thread => same(thread.pair.from.point, step.pair.from.point)
    && same(thread.pair.to.point, step.pair.to.point));
  if (!route || !same(step.tile.box, projection.choice.facts.selectedBox)) return;
  const measurement = measurePairedChannelsReturn({ before, after, first, second, frames, layout, step, route: route.clicks });
  if (!measurement?.returned) return;
  const resolutionObservation = { schema: 'sic.channel-projection.v1', beforeRef: before.observation_ref,
    afterRef: after.observation_ref, measurement };
  const resolutionAnimation = measurement.completedLevel === null ? observedTrackedRegions(frames, second, [
    { label: 'Selected cell on the route', box: measurement.selectedBox },
    ...measurement.returned.allOutlets.map(outlet => ({ label: 'Outlet compared with its planned color', box: outlet.after.box })),
    ...(measurement.merging ? measurement.returned.sources.map(source => ({ label: 'Source at the junction', box: source.after.box })) : []),
    ...measurement.returned.remaining.slice(0, 1).map(box => ({ label: 'Next closed cell on this route', box })),
  ]) : undefined;
  return { resolutionObservation, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

export function channelProjectionFinding(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean) {
  const check = receipt.nativeCheck, record = check?.observationFacts;
  if (check?.family !== 'sic_public_input_exploration' || !check.observationRef || receipt.command !== 6
    || !choice.criterion.startsWith('channels.') || record?.schema !== 'sic.channel-projection.v1'
    || record.beforeRef !== choice.capturedAt.observationRef || record.afterRef !== check.observationRef) return;
  const result = readPairedChannelsReturn(record.measurement, choice.capturedAt.observationRef, check.observationRef);
  if (!result?.returned || result.completedLevel !== (won ? receipt.fromLevel : null)) return;
  const facts = choice.facts;
  const { selected, outlets, sources, remaining, neighbors } = result.returned;
  const [l, t, r, b] = result.selectedBox;
  if (!same(receipt.clickPosition, [Math.floor((l + r) / 2), Math.floor((t + b) / 2)])
    || !same(facts.selectedBox, result.selectedBox) || result.result !== facts.result || result.merging !== facts.merging
    || result.remainingBefore.length !== facts.remaining || !same(result.remainingBefore[0], result.selectedBox)
    || !same(facts.outletBoxes, outlets.map(o => o.after.box)) || !same(facts.sourceBoxes, sources.map(s => s.after.box))
    || selected.before.ink !== result.closed || selected.after.ink === result.closed
    || !same(remaining, result.remainingBefore.slice(1)) || neighbors.some(n => n.before.ink !== n.after.ink)
    || result.merging && !result.returned.mixtureConfirmed || !won && check.matched === false) return;
  return composePairedChannelsReturn(result);
}
