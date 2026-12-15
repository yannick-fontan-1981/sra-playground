// One visible state suggests a sign. Only the return test below confirms it.
export const closesOnPress = (open: boolean, pressed: boolean) => open !== pressed;

/** Require the inverse appearance change on a distinct real action before
 * treating a distant, load-like mark as a control-dependent obstacle. */
export type RemotePhaseSample = {
  control: number;
  cell: number;
  pressed: boolean;
  solid: boolean;
  before: string;
  after: string;
  from: string;
  to: string;
};
export function confirmRemoteBarrier(previous: RemotePhaseSample | undefined, current: RemotePhaseSample) {
  if (
    !previous ||
    previous.to === current.to ||
    previous.control !== current.control ||
    previous.cell !== current.cell ||
    previous.pressed === current.pressed ||
    previous.solid === current.solid ||
    current.before !== previous.after ||
    current.after !== previous.before ||
    current.before === current.after
  )
    return;
  return {
    control: current.control,
    closedWhenPressed: closesOnPress(!current.solid, current.pressed),
    closed: current.solid ? current.after : current.before,
    open: current.solid ? current.before : current.after,
    evidence: [previous.from, previous.to, current.from, current.to],
  };
}
