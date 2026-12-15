// Passive observation of the unmodified native planner. The counters have
// no access to command authority. Only executed tickets can close a record.
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { bindContinuityPlan, collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';

const points = JSON.parse(readFileSync(process.env.RS_POINTS ?? new URL('points.json', import.meta.url)));
const loaded = new Set();
let current,
  phase = 'idle',
  ticket,
  plan,
  action;
const records = [],
  errors = [],
  frames = [];
const observed = new Map();
const counts = () => ({ functions: {}, questions: [], stops: [] });
let measure = counts();
const issue = (condition, reason) => {
  if (!condition) errors.push([records.length, phase, reason]);
};
globalThis.countRS = (name) => {
  if (phase === 'idle') return;
  measure.functions[name] = (measure.functions[name] ?? 0) + 1;
};
globalThis.noteStopRS = (input) => {
  if (phase !== 'idle') measure.stops.push({ ...input });
};
globalThis.openRS = (source, id, evidence, requested) => {
  if (phase === 'idle') return;
  let at = observed.get(source);
  if (!at) observed.set(source, (at = new Map()));
  const key = phase + id + (requested ? '!' : '?');
  if (at.has(key)) return;
  at.set(key, true);
  // Capture only the first witness of each rule at a given source per
  // mode and service operation. Do not pool terms across scenes or queries.
  measure.questions.push({ source, id, requested, terms: evidence.map((e) => e.terms) });
};
globalThis.beginRS = (operation) => {
  phase = operation.type;
  if (phase === 'advance') issue(action && ticket && operation.ticketId === ticket.id, 'unbound advance');
  measure = counts();
};
globalThis.finishRS = (op, reply) => {
  const trace = reply.snapshot?.trace ?? [];
  if (op.type === 'advance' && action && ticket) {
    const actual = collectContinuityReturn(ticket, plan, trace);
    action.after = measure;
    action.actual = actual;
    records.push(action);
    action = null;
  }
  if (op.type === 'init' || op.type === 'resume') current = measure;
  ticket = reply.ticket;
  plan = bindContinuityPlan(ticket, trace, plan);
  phase = 'idle';
  return reply;
};
globalThis.issuedRS = (command, board, proposal, actualPlan) => {
  if (!ticket) {
    issue(false, 'missing ticket');
    return;
  }
  const {
    observationRef: ref,
    decisionRevision,
    actionIndex: index,
    actionRef,
    nativeExecutionDigest: digest,
  } = ticket;
  issue(plan && actualPlan?.id === plan.id, 'plan mismatch');
  issue(
    proposal?.actions?.[index]?.action_ref === actionRef && actionRef === 'ACTION' + command.id,
    'input mismatch',
  );
  issue(
    command.id !== 6 || (command.data?.x === ticket.data?.x && command.data?.y === ticket.data?.y),
    'click mismatch',
  );
  action = {
    ref,
    decisionRevision,
    index,
    actionRef,
    digest,
    level: board.level,
    family: actualPlan?.family,
    origin: proposal?.binding?.observation_ref,
    length: proposal?.actions?.length,
    before: current ?? counts(),
    data: ticket.data ?? {},
    order: records.length + 1,
  };
  current = null;
  // The replay is already holding this public frame. Serialize only after
  // the last time budget has closed.
  frames.push(board.frame);
};
globalThis.resultRS = (code) => {
  const packet = { version: 1, code, loaded: [...loaded].sort(), errors, records };
  const output = process.argv[4] + '.' + code;
  writeFileSync(output + '.rs.gz', gzipSync(JSON.stringify(packet), { level: 3 }));
  writeFileSync(output + '.frames.gz', gzipSync(JSON.stringify(frames), { level: 3 }));
};
registerHooks({
  load(url, c, next) {
    const result = next(url, c);
    const file = url.match(/\/src\/sic\/([^/]+)\.ts$/)?.[1];
    const script = url.endsWith('/scripts/check-sic-chronological.mjs');
    if (!script && file !== 'expected-coherences' && !Object.hasOwn(points, file)) return result;
    let source = String(result.source).replaceAll('\r', '');
    const patch = (match, body) => {
      assert.equal(source.split(match).length, 2, match);
      source = source.replace(match, body);
    };
    if (script) {
      patch(
        'return await service.handle(operation);',
        'globalThis.beginRS(operation);return globalThis.finishRS(operation,await service.handle(operation));',
      );
      const loc = 'const previous=board; board=await game(';
      patch(loc, 'globalThis.issuedRS(action,board,agent.snapshot.proposal,plan);' + loc);
      patch(
        'const wall=performance.now()-start;',
        'globalThis.resultRS(code); const wall=performance.now()-start;',
      );
    } else if (file === 'expected-coherences') {
      const target = 'yield {\n        id: rule.id,';
      patch(target, 'globalThis.openRS(source,rule.id,evidence,only!==undefined);' + target);
    } else {
      const meta = points[file];
      assert.equal(createHash('sha256').update(source).digest('hex'), meta.sha, file);
      loaded.add(file);
      for (const { p, label, offset, fn } of meta.items) {
        assert.equal(source[offset - 1], '{', label);
        const check =
          p === 'P19'
            ? "if(t.phase==='transaction')"
            : p === 'P25'
              ? fn === 'askDelay'
                ? 'if(question)'
                : 'if(test)'
              : '';
        const op =
          check +
          'globalThis.countRS(' +
          JSON.stringify(label) +
          ');' +
          (p === 'P28' ? 'globalThis.noteStopRS(input);' : '');
        source = source.slice(0, offset) + op + source.slice(offset);
      }
    }
    return { ...result, source };
  },
});
