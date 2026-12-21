// Isolated, retrospective branch. Never used by a live solver.
import {
  publicFrameHash,
  measureNativeObservation,
  geometricComponents,
} from '../../../../../src/logos-engine/v6-native-observer.ts';
import { legendLayout } from '../../../../../src/sic/legend-layout.ts';
import { activePigment } from '../../../../../src/sic/legend-recolor.ts';
const action = (actionId, data) => ({ type: 'action', actionId, data });
export async function probe(q, b, s) {
  if (q.id === 'C12' && (await publicFrameHash(b.frame)) === q.probe[1]) {
    const other = b.availableActionIds.find((i) => i !== s.id && i !== 6);
    if (!other) return;
    const test = async (n) => (await publicFrameHash(n.frame)) === q.predict[0][1];
    return { input: action(other), compare: async (a, c) => ({ phase: [await test(a), await test(c)] }) };
  }
  if (
    q.id === 'C18' &&
    q.state === 'waiting' &&
    q.control?.startsWith('ACTION6:') &&
    b.availableActionIds.includes(6)
  ) {
    const [x, y] = q.control.slice(8).split(',').map(Number);
    const measure = (n) => {
      const region = (id) => {
        const [u, v] = id.slice(4).split(',').map(Number);
        const match = geometricComponents(b.frame).find((p) =>
          p.mask.some(([i, j]) => i + p.bbox[0] === u && j + p.bbox[1] === v),
        );
        if (!match) return null;
        const moved = geometricComponents(n.frame).filter(
          (p) => p.color === match.color && JSON.stringify(p.mask) === JSON.stringify(match.mask),
        );
        const before = geometricComponents(b.frame).filter(
          (p) => p.color === match.color && JSON.stringify(p.mask) === JSON.stringify(match.mask),
        );
        if (moved.length !== 1 || before.length !== 1) return null;
        return moved[0].bbox.slice(0, 2).map((x, i) => x - match.bbox[i]);
      };
      const a = region(q.probe[1]),
        z = region(q.predict[0][1]);
      return { a, z, opposed: a && z && a.some(Boolean) ? a.every((d, i) => d === -z[i]) : null };
    };
    return { input: action(6, { x, y }), compare: (a, c) => [measure(a), measure(c)] };
  }
  if (q.id === 'C25' && b.availableActionIds.includes(6)) {
    const scene = legendLayout(
      b.frame,
      await measureNativeObservation(
        {
          frame_rows: b.frame,
          frame_hash: await publicFrameHash(b.frame),
          level: b.level,
          levels_completed: b.levelsCompleted,
          state: b.state,
          available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
        },
        1,
        'isolated',
      ),
      true,
    );
    if (!scene) return;
    const ink = (n) => activePigment(n.frame, scene.wells);
    const initial = ink(b),
      well = scene.wells.find((w) => w.value !== initial);
    if (initial == null || !well || q.predict[0][1] !== 'ink' + initial) return;
    const [x, y] = well.cells[0];
    return {
      input: action(6, { x, y }),
      compare: (a, c) => ({
        initial,
        alternative: well.value,
        selection: [ink(a), ink(c)],
        credit: [a.levelsCompleted > b.levelsCompleted, c.levelsCompleted > b.levelsCompleted],
      }),
    };
  }
}
