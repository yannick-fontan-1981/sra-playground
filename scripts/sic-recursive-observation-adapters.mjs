import { rasterComponents } from '../src/logos-engine/v6-native-observer.ts';
import { observeDirectionalReturn } from '../src/sic/directional-return.ts';

const frame = (width, height) => Array.from({ length: height }, () => Array(width).fill(0));
const box = (x, y, width, height) => [x, y, x + width - 1, y + height - 1];
const equalBoxes = (a, b) => String(a) === String(b);

function landmarks(draw, ambiguous) {
  const width = 2 + draw(9), height = 2 + draw(9), x = 1 + draw(7), y = 1 + draw(7);
  const corner = 1 + draw(width - 1), depth = 1 + draw(height - 1);
  return { width, height, x, y, corner, depth, gap: 1 + draw(5), ambiguous, ink: 1 + draw(14) };
}

function landmarksFrame(spec) {
  const { x, y, width, height, corner, depth, gap, ambiguous, ink } = spec;
  const offset = width + gap;
  const rows = frame(x + 2 * width + gap + 2, y + height + 2);
  for (let dy = 0; dy < height; dy++) for (let dx = 0; dx < width; dx++) {
    if (dy < depth || dx < corner) {
      rows[y + dy][x + dx] = ink;
      if (ambiguous) rows[y + dy][x + dx + offset] = ink;
    }
  }
  return rows;
}

function motion(draw, adjacent) {
  const width = 3 + draw(5), height = 2 + draw(5), x = 1 + draw(7), top = 1 + draw(7);
  return { width, height, x, top, gap: adjacent ? 0 : 1 + draw(6), ink: 1 + draw(12),
    counter: draw(5), sideways: draw(2) === 1 };
}

function motionFrame(spec, origin, progress) {
  const rows = frame(spec.x + spec.width + 3, spec.start + spec.height + 3);
  for (let dy = 0; dy < spec.height; dy++) for (let dx = 0; dx < spec.width; dx++) {
    rows[origin + dy][spec.x + dx] = spec.ink + Number(dy >= Math.floor(spec.height / 2));
  }
  if (spec.sideways) rows.at(-1)[spec.counter + progress] = 15;
  return rows;
}

export const observationAdapters = {
  P01: {
    development: ['landmark'],
    qualification: ['indistinguishable-landmarks'],
    generate: (family, _seed, _index, draw) => landmarks(draw, family === 'indistinguishable-landmarks'),
    signature: ({ width, height, corner, depth, gap, ambiguous }) =>
      [width, height, corner, depth, ambiguous ? gap : null],
    certify(spec) {
      const { x, y, width, height, corner, depth, gap, ambiguous } = spec;
      const boxes = [box(x, y, width, height)];
      if (ambiguous) boxes.push(box(x + width + gap, y, width, height));
      return { boxes, area: width * depth + (height - depth) * corner };
    },
    accepted: oracle => oracle.boxes.length > 0,
    evaluate(spec, oracle) {
      const components = rasterComponents(landmarksFrame(spec)).filter(component => component.color === spec.ink);
      return { pass: components.length === oracle.boxes.length && components.every((component, i) =>
        equalBoxes(component.bbox, oracle.boxes[i]) && component.pixels.length === oracle.area),
      anchors: components.length };
    },
  },
  P12: {
    development: ['isolated-motion'],
    qualification: ['adjacent-motion'],
    generate: (family, _seed, _index, draw) => motion(draw, family === 'adjacent-motion'),
    signature: ({ width, height, gap, top, x, counter, sideways }) =>
      [width, height, gap, top, x, sideways ? counter : null],
    certify(spec) {
      const start = spec.top + spec.height + spec.gap;
      return { start, from: box(spec.x, start, spec.width, spec.height),
        to: box(spec.x, spec.top, spec.width, spec.height) };
    },
    accepted: oracle => oracle.start > 0,
    evaluate(spec, oracle) {
      const world = { ...spec, start: oracle.start };
      const before = motionFrame(world, oracle.start, 0), after = motionFrame(world, spec.top, 1);
      const scope = { sessionId: 'current', sequence: 1, command: 1, fromLevel: 1, toLevel: 1 };
      const moved = observeDirectionalReturn(scope, before, after, false);
      const stopped = observeDirectionalReturn({ ...scope, sequence: 2 }, after, after, false, moved);
      const foreign = observeDirectionalReturn({ ...scope, sequence: 2, sessionId: 'foreign' }, after, after, false, moved);
      const boundary = observeDirectionalReturn({ ...scope, toLevel: 2 }, before, after, true);
      const changed = structuredClone(after);
      changed[spec.top][spec.x] = 0;
      const refuted = observeDirectionalReturn(scope, before, changed, false);
      const clipped = spec.top < spec.height + spec.gap;
      const agreesAhead = clipped ? stopped.stationary?.ahead === null
        : stopped.stationary?.ahead?.every(row => row.every(pixel => pixel === 0)) === true;
      return { pass: equalBoxes(moved.translation?.from, oracle.from) && equalBoxes(moved.translation?.to, oracle.to)
        && equalBoxes(stopped.stationary?.box, oracle.to) && foreign.stationary === null
        && boundary.changes === null && refuted.translation === null && agreesAhead, commands: 2 };
    },
  },
};
