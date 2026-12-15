import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

const events = [],
  rails = new Map(),
  contacts = new Map(),
  report = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...report(), interactions: events });
globalThis.emitInteraction = (before, after, p, i, extra) => {
  const source = before.observation_ref;
  const item = {
    source,
    after: after.observation_ref,
    index: i,
    kind: p.kind,
    input: p.actions[i],
    level: before.levels_completed + 1,
    credit: after.levels_completed > before.levels_completed,
    ...extra,
  };
  assert.ok(item.questions.every((q) => q.source === source));
  events.push(item);
  if (process.env.RS_INTERACTIONS) appendFileSync(process.env.RS_INTERACTIONS, JSON.stringify(item) + '\n');
};
globalThis.checkRails = (source, network, board, available, removed) => {
  const key = ({ col, row }) => col + ',' + row;
  const rail = new Set(board.rails.map(key));
  const occupied = (cell) =>
    board.trains.some((t) => t.row === cell.row && t.col <= cell.col && cell.col < t.col + t.length);
  const baseline = board.rails.flatMap((button) => {
    if (occupied(button)) return [];
    const candidates = board.trains
      .flatMap((train, i) => {
        if (train.row !== button.row) return [];
        const col = button.col < train.col ? button.col : button.col - train.length + 1;
        const first = Math.min(train.col, col),
          last = Math.max(train.col, col) + train.length - 1;
        for (let j = first; j <= last; j++)
          if (
            !rail.has(key({ row: train.row, col: j })) ||
            ((j < train.col || j >= train.col + train.length) && occupied({ row: train.row, col: j }))
          )
            return [];
        return [{ train: i, rail: button, col, travel: Math.abs(col - train.col) }];
      })
      .sort((a, b) => a.travel - b.travel);
    return candidates[0] && candidates[0].travel !== candidates[1]?.travel ? [candidates[0]] : [];
  });
  assert.deepEqual(available, baseline);
  rails.set(source, { board, links: network.links, options: available, removed });
};
globalThis.railAction = (before, after, proposal, a, b, exchanges) => {
  const { board, links, options, removed } = rails.get(before.observation_ref);
  assert.deepEqual(board, a);
  const train = board.trains[proposal.move.train],
    wanted = proposal.move.col;
  const start = Math.min(train.col, wanted),
    end = Math.max(train.col, wanted) + train.length;
  const span = links.filter((q) => {
    const [col, row] = q.probe[2].split(',').map(Number);
    return row === train.row && col > start && col < end;
  });
  assert.equal(span.length, end - start - 1);
  globalThis.emitInteraction(before, after, proposal, 0, {
    questions: [...span, ...proposal.reciprocal],
    move: proposal.move,
    options,
    removed,
    board,
    settled: b,
    effects: b ? exchanges(a, b) : [],
  });
};
globalThis.recordContact = (source, questions) => contacts.set(source, questions);
globalThis.transportAction = (before, after, p, i, returned, reverse) => {
  const questions = contacts.get(before.observation_ref) ?? (i === 0 ? p.interactions : undefined);
  assert.ok(questions);
  globalThis.emitInteraction(before, after, p, i, {
    questions,
    arrangement: p.route[i].before,
    push: p.route[i].push,
    reverse,
    returned,
  });
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.includes('/src/sic/')) return mod;
    const name = url.split('/').at(-1);
    let source = String(mod.source).replaceAll('\r', '');
    function add(at, body) {
      assert.equal(source.split(at).length, 2, name);
      source = source.replace(at, () => at + body);
    }
    switch (name) {
      case 'observed-rail-transfers.ts':
        add(
          'const available = moves(board, network.connected);',
          'globalThis.checkRails(observation.observation_ref,network,board,available,moves(board,new Set()));',
        );
        add(
          'record(before, after, command, first, second, proposal, _index, frames) {',
          `
 globalThis.railAction(before,after,proposal,findBoard(first,proposal.grid),before.level_epoch===after.level_epoch?findBoard(second,proposal.grid):null,observedExchanges);`,
        );
        break;
      case 'transport-contact.ts':
        add(
          "const contact = interactions.some(q => q.id === 'C22' && q.probe[2] === proposal.actions[index]!.action_ref);",
          'globalThis.recordContact(observation.observation_ref,interactions);',
        );
        add(
          '...(restored && prior ? { reverse: { origin: prior.before, ...restored } } : {}) } : null;',
          'globalThis.transportAction(before,after,proposal,index,scene&&sameGeometry(layers(scene),proposal.geometry)?jointStatePair(scene):null,transition?.reverse);',
        );
        break;
      default:
        return mod;
    }
    return { ...mod, source };
  },
});
