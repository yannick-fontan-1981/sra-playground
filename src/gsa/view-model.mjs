import { measureFramedWindow } from '../logos-engine/v6-framed-window-observation.ts';
import { move, point } from './skill-geometry.mjs';
import { plan } from './skill-planning.mjs';
const key = JSON.stringify;
export class ViewSearch {
  boundary() {
    this.views = new Map();
    this.stop = false;
  }
  propose({ rows, o, left }) {
    const directions = [1, 2, 3, 4].filter((i) => o.available_action_refs.includes('ACTION' + i));
    if (this.stop || !directions.length || !o.available_action_refs.includes('ACTION6')) return;
    const s = measureFramedWindow(rows, true);
    if (!s || Math.min(s.reference.length, s.reference[0].length) < 4) return;
    // Binary outlines alone are also common in buttons and sockets. A
    // textured reference needs evidence beyond silhouette and background.
    if (new Set(s.reference.flat()).size < 3 || new Set(s.image.flat()).size < 3) return;
    const ref = key([s.reference, s.image_box, s.reference_box]);
    const view = key(s.image);
    if (s.matches.length === 1) {
      const [x, y] = s.matches[0];
      const aim = [
        s.image_box[0] + 1 + x + Math.floor(s.reference[0].length / 2),
        s.image_box[1] + 1 + y + Math.floor(s.reference.length / 2),
      ];
      return {
        action: point(aim),
        trace: { hypothesis: 'unique-window', nodes: s.examined_windows, alternatives: s.matches.length },
        verify: (_, won) => {
          this.stop = true;
          return won;
        },
      };
    }
    // A failed direction is local to a view. Return to the nearest view
    // with untested controls instead of cycling on an end stop.
    directions.sort((a, b) => Number(b === this.last) - Number(a === this.last));
    const route = plan(view, {
      id: (t) => t,
      left,
      goal: (t) => t === 'unknown',
      expand: (t) => directions.map((i) => ({ i, state: this.views.get(t)?.get(i) ?? 'unknown' })),
    });
    if (!route.path?.length) return;
    const { i, state } = route.path[0];
    return {
      action: move(i),
      exploration: state === 'unknown',
      trace: {
        hypothesis: state === 'unknown' ? 'change-view' : 'return-to-view',
        nodes: route.nodes,
        alternatives: directions.length,
        length: route.cost,
      },
      verify: (next, won) => {
        if (won) return true;
        const n = measureFramedWindow(next.rows, true);
        if (!n || key([n.reference, n.image_box, n.reference_box]) !== ref) {
          this.stop = true;
          return false;
        }
        const actual = key(n.image);
        if (!this.views.has(view)) this.views.set(view, new Map());
        this.views.get(view).set(i, actual);
        if (actual !== view) this.last = i;
        return state === 'unknown' ? actual !== view : actual === state;
      },
    };
  }
}
