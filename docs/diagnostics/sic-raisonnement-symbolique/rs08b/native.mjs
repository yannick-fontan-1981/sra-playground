import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import '../rs05o/native.mjs';
const original = globalThis.experimentAudit,
  choices = new Map(),
  events = [];
globalThis.experimentAudit = () => ({ ...original(), events });
globalThis.offerChannel = (source, selected, layout, read, reached, apart) => {
  if (!selected) return;
  const { pair, tile, point, questions, completes } = selected;
  const n = Number(source.split(':revision:')[1].split(':')[0]);
  const { pitch } = layout;
  choices.set([n, ...point].join(','), (first, second, boundary) => {
    const before = read(first, ...tile.point, pitch);
    const event = { source, point, questions, completes, closed: before.color === layout.closed };
    if (boundary) return event;
    const local = read(second, ...tile.point, pitch);
    const pigments = new Set([pair.color, pair.from.color, pair.other?.color]);
    const colored = pigments.has(local.color);
    const visible = new Set(
      layout.tiles
        .filter((t) => pigments.has(read(second, ...t.point, pitch).color))
        .map((t) => t.point.join(',')),
    );
    const queue = [tile.point],
      seen = new Set();
    while (queue.length) {
      const [x, y] = queue.pop(),
        key = x + ',' + y;
      if (seen.has(key) || !visible.has(key)) continue;
      seen.add(key);
      queue.push([x + pitch, y], [x - pitch, y], [x, y + pitch], [x, y - pitch]);
    }
    const connected = [pair.from, pair.other].some((t) => t && seen.has(t.point.join(',')));
    const outlets = [pair.to, ...(pair.branches ?? [])];
    const sink = outlets.every((t) => seen.has(t.point.join(',')));
    return {
      ...event,
      changed: local.color !== before.color,
      colored,
      connected,
      sink,
      separate: apart({ ...selected, state: { layout } }, first, second),
      prior: reached(first, pair, pitch),
      reached: reached(second, pair, pitch),
    };
  });
};
globalThis.followChoice = (effect, n, first, second) => {
  const { x, y } = effect[1] ?? {};
  const test = choices.get([n, x, y].join(','));
  if (!test) return;
  const event = test(first.frame, second.frame, effect[5] > first.levelsCompleted);
  events.push(event);
  if (process.env.RS_QUESTIONS) appendFileSync(process.env.RS_QUESTIONS, JSON.stringify(event) + '\n');
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const hook = (at, body) => {
      const src = String(mod.source).replaceAll('\r', '');
      assert.equal(src.split(at).length, 2);
      return { ...mod, source: src.replace(at, body + at) };
    };
    if (url.endsWith('/sic/paired-channels.ts'))
      return hook(
        'return selected;\n}\n\nexport function channelOpeningEffect',
        'globalThis.offerChannel(source,selected,layout,measureTile,endpointReached,separatedReturn);',
      );
    if (url.endsWith('/scripts/check-sic-chronological.mjs'))
      return hook(
        "process.send({ kind:'command-applied'",
        'globalThis.followChoice(effects.at(-1),effects.length,previous,board);',
      );
    return mod;
  },
});
