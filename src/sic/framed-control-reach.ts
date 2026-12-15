import type { FramedOffer, FramedRecord } from '../logos-engine/v6-framed-transfer-observation.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { compareReach, reviewReach, type ReachTest } from './inner-voice-control-reach.ts';
import type { NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';
export const bandInput = (o: FramedOffer) =>
  observedCommandKey({ action_ref: 'ACTION6', data: { x: o.point_x, y: o.point_y } });
function control(o: FramedOffer) {
  const [a, b] = o.patches;
  if (
    o.patches.length !== 2 ||
    !a ||
    !b ||
    !o.facts.parallel_solid_band_mutually_unique ||
    a.value !== b.value ||
    o.facts.candidate_execution_count !== 0
  )
    return;
  const [l, t, r, u] = o.bbox;
  if (
    l == null ||
    t == null ||
    r == null ||
    u == null ||
    o.point_x < l ||
    o.point_x > r ||
    o.point_y < t ||
    o.point_y > u
  )
    return;
  const along = o.patches.every(({ bbox: q }) => q[0] === l && q[2] === r);
  const down = o.patches.every(({ bbox: q }) => q[1] === t && q[3] === u);
  if (along === down) return;
  const axis = along ? 'column' : 'row';
  const channel = JSON.stringify([axis, along ? t + u : l + r]);
  const signature = JSON.stringify([axis, a.value, along ? u - t : r - l]);
  const reach = along ? r - l + 1 : u - t + 1;
  return {
    command: bandInput(o),
    channel,
    signature,
    reach,
    bounds: JSON.stringify(o.patches.map((p) => p.bbox)),
  };
}
function reading(span: FramedRecord) {
  const [x, y] = span.orthogonal_interval ?? [];
  if (
    !Number.isSafeInteger(x) ||
    !Number.isSafeInteger(y) ||
    !['column', 'row'].includes(span.axis) ||
    !span.current_frame_ref
  )
    return;
  return { channel: JSON.stringify([span.axis, x + y]), source: span.current_frame_ref };
}
export function chooseBandProbe(
  offers: FramedOffer[],
  spans: readonly FramedRecord[],
  source: string,
  remaining: number,
) {
  const probes = offers.flatMap((o) => control(o) ?? []);
  if (probes.length !== offers.length || new Set(probes.map((p) => p.signature)).size !== 1) return;
  const replies = spans.map(reading);
  if (replies.some((r) => !r)) return;
  return compareReach(
    source,
    probes,
    replies.map((r) => r!),
    remaining,
  );
}
export function observeBandProbe(
  test: ReachTest,
  source: string,
  after: string,
  cmd: NativeCommand,
  first: NativeRows,
  second: NativeRows,
  spans: readonly FramedRecord[],
) {
  let distance = null;
  if (spans.length === 1) {
    const s = spans[0]!,
      read = reading(s);
    const offset = s.axis === 'column' ? 1 : 0;
    if (
      read?.channel === test.probe.channel &&
      read.source === after &&
      s.action_point?.[1] === cmd.data.x &&
      s.action_point[0] === cmd.data.y &&
      s.delta?.[1 - offset] === 0 &&
      Number.isSafeInteger(s.delta[offset])
    ) {
      distance = Math.abs(s.delta[offset]);
    }
  } else if (!spans.length && first.length && JSON.stringify(first) === JSON.stringify(second)) distance = 0;
  return reviewReach(test, source, after, observedCommandKey(cmd), distance);
}
