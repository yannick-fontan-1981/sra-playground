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
      const omit = process.env.M06_WITHOUT;
      if (url.endsWith('/sic/observed-actor-composition.ts')) {
        const pause = 'study.suspended=true;\n      }\n      if((!h.shape';
        const decide = 'const steps=offer.steps.slice(0,Math.min(remaining,16));';
        const setup =
          'if(actor.ink!==scene.active.ink&&h.guarded.includes(selectionSetupKey(o,test)))continue;';
        const reject = 'h.guarded.push(selectionSetupKey(b,p.offer.test));';
        const contact = "if(p.offer.kind==='test_observed_object_interaction'&&step.contact&&p.offer.test){";
        const src = String(r.source).replaceAll('\r\n', '\n');
        if ([pause, decide, setup, reject, contact].some((s) => src.split(s).length !== 2))
          throw Error('Decision audit point moved');
        r.source = src
          .replace(setup, omit === 'setup' ? '' : setup)
          .replace(
            reject,
            `globalThis.recordTheoryAudit('setupFailure', {
              source:b.observation_ref, after:a.observation_ref, repeated:h.guarded.includes(selectionSetupKey(b,p.offer.test)),
              reachedActor:after.active.ink === following.actor && after.active.cell === following.from,
              changedMark:!!following.contact && following.tile!==undefined && tileKey(after.tiles.get(following.contact))!==following.tile
            });` + reject,
          )
          .replace(
            contact,
            contact +
              `globalThis.recordTheoryAudit('objectReturn', {
              source:b.observation_ref, after:a.observation_ref,
              changed:tileKey(before.tiles.get(step.contact))!==tileKey(after.tiles.get(step.contact))
            });`,
          )
          .replace(
            pause,
            `globalThis.recordTheoryAudit('pause', {
              source:o.observation_ref, inherited:!!study.inherited, proposed:!!sequence?.length,
              reflectors:study.position.state.reflectors.length, gates:study.gates?.length ?? 0
            });` + pause,
          )
          .replace(
            decide,
            `globalThis.recordTheoryAudit('choice', {
              source:o.observation_ref, purpose:offer.kind, selected:offer.steps[0]?.select !== undefined,
              contact:offer.steps.some(s=>s.contact !== undefined), method:offer.choiceSelection?.method,
              attempted:!!repeated, alternatives:admissible.length,
              distinct:new Set(admissible.map(c=>inputKey(c.steps[0].action))).size,
              other:admissible.filter(c=>c.steps[0].select===undefined).length
            });` + decide,
          );
      }
      if (url.endsWith('/sic/projection-inquiry.ts') && omit === 'axis') {
        const site = 'const hypothesis = { ...model, controls, trigger, requireExposedProjection: true };';
        const src = String(r.source);
        if (src.split(site).length !== 2) throw Error('Projection order ablation location has changed');
        r.source = src.replace(site, site.replace(' controls,', ''));
      }
      if (url.endsWith('/sic/motion-study.ts')) {
        const hook = 'const kept = decision.propose.keep;';
        let src = String(r.source);
        if (omit && omit !== 'axis' && omit !== 'setup') {
          const variants = {
            preview: [
              'const plan = await planProjectionInquiry(',
              'const plan = undefined && await planProjectionInquiry(',
            ],
            repair: [
              'const independent = observed !== s.expected',
              'const independent = false && observed !== s.expected',
            ],
            layer: ['loads.push(...loadsOnSupports(', 'false && loads.push(...loadsOnSupports('],
            pivot: [
              'm.projectionInquiry ? visiblePivot(m, rows)',
              'm.projectionInquiry ? m.position.state.reflectors[0]',
            ],
          };
          const pair = Object.hasOwn(variants, omit) && variants[omit];
          if (!pair || src.split(pair[0]).length !== 2) throw Error('Unknown or stale ablation ' + omit);
          src = src.replace(...pair);
        }
        const preview = 'm.projectionInquiry = { source, trigger: plan.trigger };';
        src = src.replace(
          preview,
          preview +
            `
          globalThis.recordTheoryAudit('preview', {
            source, steps:plan.route.length, cost:routeCost(plan.route, active),
            projected:plan.route.filter(t=>t.projected.length).length
          });`,
        );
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
          origin:s.before, separate:typeof independent === 'boolean' && independent,
          projected:s.targets.length, pivot:s.expectedPivot !== undefined &&
            m.position.state.reflectors[0] !== s.expectedPivot,
          layers:p.state.loads.filter(n=>p.state.supports.includes(n)).length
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
  // Optional second pass over a short run. Never export frame contents.
  const measured = new WeakMap();
  function compareReturn(service, prior, board) {
    const index = measured.get(service) ?? new Map();
    measured.set(service, index);
    const { actionRef, data } = prior.ticket;
    const before = prior.board;
    const key = digest([before.level, before.frame, actionRef, Object.entries(data).sort()]);
    const context = digest([before.palette, before.state, before.availableActionIds, before.levelsCompleted]);
    const films = digest(before.frames);
    record('context', {
      observationRef: prior.ticket.observationRef,
      context,
      films,
      length: before.frames.length,
    });
    const first = index.get(key);
    if (!first) {
      index.set(key, { frame: board.frame, state: board.state });
      return;
    }
    if (digest(first.frame) === digest(board.frame)) return;
    let count = 0,
      left = Infinity,
      top = Infinity,
      right = -1,
      bottom = -1;
    for (let y = 0; y < Math.max(first.frame.length, board.frame.length); y++) {
      const a = first.frame[y] ?? [],
        b = board.frame[y] ?? [];
      for (let x = 0; x < Math.max(a.length, b.length); x++)
        if (a[x] !== b[x]) {
          count++;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
    }
    record('differentReturn', {
      observationRef: prior.ticket.observationRef,
      sameStateAfter: first.state === board.state,
      count,
      box: count ? [left, top, right, bottom] : null,
    });
  }
  V6AgentService.prototype.handle = async function (op, signal) {
    if (op.type === 'init') measured.delete(this);
    const prior = sessions.get(this);
    const response = await handle.call(this, op, signal);
    const board = op.observation ?? prior?.board;
    if (op.type === 'advance') {
      if (!prior?.ticket || prior.ticket.id !== op.ticketId || !op.observation)
        throw Error('Unmatched ticket');
      const { id, actionRef, data, observationRef } = prior.ticket;
      if (process.env.MEASURE_REPEATS === '1') compareReturn(this, prior, board);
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
