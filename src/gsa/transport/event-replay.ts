import type { State } from '../push-step.ts';
import { ordered, type World } from './world.ts';
import { replaced } from './routes.ts';
import { anchored } from './known-path.ts';
import type { EventPolicy, EventRank } from './event-policy.ts';

/** A state-path file describes observed configurations. It requires no
 * solution. Missing edges are useful diagnostic results, so only the
 * individual states are checked on input. */
export function readStates(w: World, source: string) {
  const site = new Map(w.cells.map((p) => [w.labels[p], p]));
  function local(n: string) {
    const p = site.get(Number(n));
    if (!/^[0-9]+$/.test(n) || p === undefined) throw Error('Unknown site in path ' + n);
    return p;
  }
  return source
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const fields = line.split('|');
      if (fields.length !== 2) throw Error('Expected load locations | operator location');
      const boxes = ordered(fields[0]!.trim().split(/\s+/).map(local));
      const text = fields[1]!.trim();
      const player = /^-\d+$/.test(text) ? w.start.player : local(text);
      if (boxes.length !== w.goals.length || new Set(boxes).size !== boxes.length || boxes.includes(player))
        throw Error('Invalid replay configuration');
      return { boxes, player };
    });
}
export function writeStates(w: World, states: State[]) {
  return states
    .map((s) => s.boxes.map((p) => w.labels[p]).join(' ') + ' | ' + w.labels[s.player] + '\n')
    .join('');
}
function fields(r: EventRank) {
  return [-r[0], r[1], r[2], r[3], r[4]];
}
export function replayEvents(policy: EventPolicy, frames: State[]) {
  const { w, run } = policy;
  let cost = 0;
  const steps = [];
  for (let i = 1; i < frames.length; i++) {
    const state = anchored(w, frames[i - 1]!);
    const target = anchored(w, frames[i]!);
    const parent = policy.root(state, true);
    const all = policy.expand({ rank: parent, state });
    const window = run.cfg['fa2-edge-win'];
    const choices = window > 0 ? all.slice(0, window + 1) : all;
    const count = choices.length;
    const rank = choices.findIndex(
      (e) =>
        e.anchor === target.player &&
        replaced(state.boxes, e.index, e.to).every((p, j) => target.boxes[j] === p),
    );
    const edge = choices[rank];
    const row = { k: i, parent: fields(parent), count };
    if (!edge) {
      steps.push({ ...row, generated: false });
      continue;
    }
    // The wire record dedicates seven bits to advisor IDs. Advisor 8
    // still grants a zero-cost move even when its bit is not serialized.
    const weight = Number(!edge.votes);
    cost += weight;
    const free = choices.filter((e) => e.votes);
    const debug = run.cfg['fa2-debug']
      ? free.map((e) => ({
          from: w.labels[e.from],
          to: w.labels[e.to],
          votes: e.votes & 127,
          fields: fields(e.score),
          distance: -e.score[5],
        }))
      : undefined;
    steps.push({
      ...row,
      generated: true,
      rank,
      free: free.length,
      weight,
      votes: edge.votes & 127,
      child: fields(edge.score),
      cost,
      debug,
    });
  }
  return steps;
}
export function formatSteps(rows: ReturnType<typeof replayEvents>) {
  const text = ([p, c, r, o, h]: number[]) => `(pck ${p} cn ${c} rm ${r} oop ${o} hs ${h})`;
  const lines = [];
  for (const row of rows) {
    const prefix = `k${row.k} parent${text(row.parent)} n=${row.count}`;
    if (!('child' in row)) {
      lines.push(prefix + ' NOT GENERATED');
      continue;
    }
    for (const m of row.debug ?? [])
      lines.push(
        `   w0 adv=${m.votes.toString(2).padStart(8, '0')} box ${m.from}->${m.to} ${text(m.fields)} dist ${m.distance}`,
      );
    lines.push(
      `${prefix} free=${row.free} rank=${row.rank} w=${row.weight} adv=${row.votes.toString(2).padStart(7, '0')} child${text(row.child)} cumw=${row.cost}`,
    );
  }
  return lines;
}
