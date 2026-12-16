// Replay instrumentation only. Observe the normal service and its proposed
// motion readings. Never submit an action or expose the recorder to a reader.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const record = (kind, detail) =>
    appendFileSync(process.argv[4] + '.audit', JSON.stringify({ kind, ...detail }) + '\n');
  globalThis.recordTheoryAudit = record;
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith('/sic/motion-study.ts')) {
        const hook = 'const kept = decision.propose.keep;';
        let src = String(r.source);
        if (process.env.M03_READER_ONLY === '1') {
          const call = 'const probe = reachableContrast(';
          if (src.split(call).length !== 2) throw Error('Inquiry ablation location has changed');
          src = src.replace(call, 'const probe = undefined && reachableContrast(');
        }
        if (src.split(hook).length !== 2) throw Error('Motion audit location has changed');
        r.source = src.replace(
          hook,
          hook +
            `
        globalThis.recordTheoryAudit('review', {
          before, after, actor:s.actor, input:s.input, expected:s.expected,
          offered:s.forecasts, actual:observed, revised:forecasts, kept,
          delayed:!!later, contact:!!s.contact, candidates:m.candidates[s.actor],
          origin:s.before
        });`,
        );
      }
      return r;
    },
  });
  const { V6AgentService } = await import('../../../../src/runtime/v6-agent-service.ts');
  const handle = V6AgentService.prototype.handle;
  const digest = (frame) => createHash('sha256').update(JSON.stringify(frame)).digest('hex');
  const sessions = new WeakMap();
  V6AgentService.prototype.handle = async function (op, signal) {
    const prior = sessions.get(this);
    const response = await handle.call(this, op, signal);
    const board = op.observation ?? prior?.board;
    if (op.type === 'advance') {
      if (!prior?.ticket || prior.ticket.id !== op.ticketId || !op.observation)
        throw Error('Unmatched ticket');
      const { id, actionRef, data, observationRef } = prior.ticket;
      record('ticket', {
        id,
        actionRef,
        data,
        observationRef,
        level: prior.board.level,
        frame: digest(prior.board.frame),
        after: digest(board.frame),
        credits: board.levelsCompleted,
      });
    }
    sessions.set(this, { board, ticket: response.ticket });
    return response;
  };
}
