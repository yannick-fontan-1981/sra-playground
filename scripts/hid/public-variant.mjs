// Diagnostics only. The projection never enters the child environment.
// Mirror both the horizontal control axes and the addressed points. The
// parent retains original native observations for every receipt and replay.
import assert from 'node:assert/strict';
const mirror = (i) => (i === 3 ? 4 : i === 4 ? 3 : i);
export function surface(kind = 'native') {
  assert.ok(['native', 'rename', 'reflect', 'unseen', 'joint'].includes(kind));
  const joint = kind === 'joint';
  const reflected = joint || kind === 'reflect';
  return {
    seedDomain: joint ? 'AN753/joint' : kind === 'unseen' ? 'AN753/test' : 'I1',
    observe(packet) {
      if (kind === 'rename') return { ...packet, frame: packet.frame.map((r) => r.map((v) => (v + 5) % 16)) };
      if (!reflected) return packet;
      return {
        ...packet,
        frame: packet.frame.map((r) => (joint ? r.map((v) => (5 * v + 9) % 16) : [...r]).reverse()),
        availableActionIds: packet.availableActionIds.map(mirror).sort((a, b) => a - b),
      };
    },
    physical(command, width) {
      if (!reflected) return command;
      if (command.actionId === 6)
        return { ...command, data: { ...command.data, x: width - 1 - command.data.x } };
      return { ...command, actionId: mirror(command.actionId) };
    },
  };
}
