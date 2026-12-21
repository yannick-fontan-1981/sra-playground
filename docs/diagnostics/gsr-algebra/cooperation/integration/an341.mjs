import { replays } from './an289-receipts.mjs';
import { probe } from './an144-probe.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { read, publish } from './an316-io.mjs';
const inc = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const point = (x) => (x?.startsWith('obj/') ? x.slice(4).split(',').map(Number) : null);
function locate(tree, point) {
  if (!point) return;
  const hits = [...tree.unique.values()].filter((p) =>
    p.mask.some(([x, y]) => x + p.bbox[0] === point[0] && y + p.bbox[1] === point[1]),
  );
  return hits.length === 1 ? hits[0].id : undefined;
}
const board = ([frame, , level, levelsCompleted, state, availableActionIds]) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});

const total = {},
  reports = [];
for await (const { code, packets, programs, effects } of replays(true)) {
  const counts = {};
  const count = (k, reason) => {
    inc(counts, k + '/' + reason);
    inc(total, k + '/' + reason);
  };
  for (const [i, { plan }] of programs.entries()) {
    for (const job of plan) {
      const k = job.id;
      if (!['C12', 'C18', 'C25'].includes(k) || (k === 'C18' && !job.issued)) continue;
      const before = packets[i],
        action = effects[i][1];
      if (k === 'C12' && (await publicFrameHash(before[0])) !== job.probe[1]) {
        count(k, 'wrong phase');
        continue;
      }
      const check = k === 'C25' && (await probe(job, board(before), action));
      if (k === 'C25' && !check) {
        count(k, 'unbound');
        continue;
      }
      const t = k === 'C18' && new MotionTree(before[0]);
      const a = t && locate(t, point(job.probe[1])),
        b = t && locate(t, point(job.predict[0][1]));
      if (t && (!a || !b || a === b)) {
        count(k, 'unresolved');
        continue;
      }
      let changed = false,
        reason = 'no match';
      const u = [0, 0],
        v = [0, 0];
      for (let j = 1; j <= 3; j++) {
        const p = packets[i + j],
          command = effects[i + j - 1]?.[1];
        if (!p || p[2] !== before[2] || p[3] !== before[3] || p[4] !== 'NOT_FINISHED') {
          reason = 'interrupted';
          break;
        }
        changed ||= JSON.stringify(command) !== JSON.stringify(action);
        let match;
        if (k === 'C12') match = (await publicFrameHash(p[0])) === job.predict[0][1];
        if (k === 'C25') {
          const r = await check.compare(board(p), board(p));
          if (r.selection[0] == null) {
            reason = 'unreadable';
            break;
          }
          match = r.selection[0] !== r.initial;
        }
        if (t) {
          t.forecast(command);
          t.observe(p[0]);
          if (!t.unique.has(a) || !t.unique.has(b)) {
            reason = 'unresolved';
            break;
          }
          for (const axis of [0, 1]) {
            u[axis] += t.unique.get(a).step[axis];
            v[axis] += t.unique.get(b).step[axis];
          }
          match = u.some(Boolean) && u.every((z, axis) => z === -v[axis]);
        }
        if (match) {
          reason = 'at ' + j + (changed ? ' changed command' : ' same command');
          break;
        }
      }
      count(k, reason);
    }
  }
  reports.push({ code, counts });
}
publish('AN341.json', { total, reports });
console.log(JSON.stringify(total));
