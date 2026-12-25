// Isolated decision ablation. Only the public input domain, the observer,
// game dispatcher and watchdog are shared. No SIC solver is asked for a plan.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  measureNativeObservation,
  ObservedInputDomain,
  publicFrameHash,
} from '../../../../../src/logos-engine/v6-native-observer.ts';

export async function solo(code, board, game, target, budgets, limit, examples) {
  const ontology = /^228[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const roles = ontology || /^216[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const semantic = roles || /^204[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const tree = semantic || /^192[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const meaning = tree || /^168[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const inquiry = meaning || /^144[a-z]?$/.test(process.env.GSA_NIGHT ?? '');
  const systematic = inquiry || ['120', '120b', '120c'].includes(process.env.GSA_NIGHT);
  const campaign = systematic || ['96', '96b', '96c'].includes(process.env.GSA_NIGHT);
  const factored = /^factored[a-z]*$/.test(process.env.GSA_UNIFIED ?? '');
  const extension =
    !factored && campaign && (systematic || process.env.I1_ARM !== 'base')
      ? (await import('../../../../../src/gsa/controller.mjs')).controller(
          systematic || process.env.I1_ARM === 'active' || ['96b', '96c'].includes(process.env.GSA_NIGHT),
          systematic || ['96b', '96c'].includes(process.env.GSA_NIGHT),
          systematic || process.env.I1_ARM === 'active',
          systematic || process.env.GSA_NIGHT === '96c',
          process.env.GSA_NIGHT === '228c'
            ? {
                base: 'ontology-active',
                observe: 'model-shadow',
                off: 'ontology-pooled',
                active: 'model-active',
              }[process.env.I1_ARM]
            : ontology
              ? {
                  base: 'roles-active',
                  observe: 'ontology-shadow',
                  off: 'ontology-pooled',
                  active: 'ontology-active',
                }[process.env.I1_ARM]
              : roles
                ? { base: 'world-active', observe: 'roles-shadow', active: 'roles-active' }[
                    process.env.I1_ARM
                  ]
                : semantic
                  ? { base: 'tree-active', observe: 'world-shadow', active: 'world-active' }[
                      process.env.I1_ARM
                    ]
                  : tree
                    ? { base: 'transfer', observe: 'tree-local', active: 'tree-active' }[process.env.I1_ARM]
                    : meaning
                      ? { base: 'curious', observe: 'meaning', active: 'transfer' }[process.env.I1_ARM]
                      : inquiry
                        ? { base: 'pressure', observe: 'investigate', active: 'curious' }[process.env.I1_ARM]
                        : systematic && process.env.I1_ARM !== 'base'
                          ? process.env.I1_ARM === 'observe'
                            ? 'first'
                            : 'pressure'
                          : undefined,
          Number(process.env.GSA_FOLD),
        )
      : undefined;
  const unification = factored
    ? await import('../../../../../src/gsa/factors/agent.mjs')
    : process.env.GSA_UNIFIED ? await import('../../../../../src/gsa/unified.mjs') : undefined;
  const options = unification?.configuration(process.env.GSA_UNIFIED);
  let autonomous = factored ? unification.agent(options, examples) :
    process.env.GSA_A11 === '1' && (process.env.I1_ARM === 'active' || process.env.GSA_A12 === '1')
      ? new (await import('../../../../../src/gsa/autonomous.ts')).Autonomous(
          Number(process.env.GSA_FOLD),
          process.env.GSA_AN === '1' || process.env.I1_ARM === 'active',
          process.env.GSA_NIGHT === '56' && process.env.I1_ARM === 'observe'
            ? 'local'
            : process.env.GSA_NIGHT
              ? 'analogy'
              : process.env.GSA_AN !== '1' || process.env.I1_ARM === 'base'
                ? 'off'
                : process.env.I1_ARM === 'observe'
                  ? 'local'
                  : 'analogy',
          campaign ? 56 : process.env.I1_ARM === 'base' ? 0 : Number(process.env.GSA_NIGHT ?? 0),
          campaign || (!!process.env.GSA_NIGHT && ['active', 'off'].includes(process.env.I1_ARM)),
          process.env.GSA_NIGHT === '56' && process.env.I1_ARM === 'off',
          extension,
          options,
        )
      : undefined;
  if (!factored && unification) {
    if (!autonomous) throw Error('Unified experiments require the autonomous pilot');
    autonomous = unification.unified(autonomous, process.env.GSA_COMPOSE ?? 'all', { ...options, limit, examples });
  } else if (!factored && autonomous && process.env.GSA_COMPOSE && process.env.GSA_COMPOSE !== 'off') {
    const { compose } = await import('../../../../../src/gsa/composition.mjs');
    autonomous = compose(autonomous, process.env.GSA_COMPOSE);
  }
  const levelStats = [],
    hash = createHash('sha256');
  let actions = 0,
    revision = 0,
    reason = 'target_levels_completed';
  async function read() {
    const packet = {
      frame_rows: board.frame,
      frame_hash: await publicFrameHash(board.frame),
      level: board.level,
      levels_completed: board.levelsCompleted,
      state: board.state,
      available_action_refs: board.availableActionIds.map((i) => 'ACTION' + i),
    };
    return { packet, o: await measureNativeObservation(packet, ++revision, 'isolated') };
  }
  for (let level = 1; level <= target; level++) {
    const budget = budgets[level - 1],
      start = performance.now(),
      prior = actions;
    process.send({ kind: 'level-started', level, target, budget });
    globalThis.i1Level(level, board);
    autonomous?.boundary();
    const pilot = autonomous ? undefined :
      new (await import('../../../../../src/sic/gsa-pilot.ts')).GsaPilot(Number(process.env.GSA_FOLD));
    let { packet, o } = await read();
    while (actions - prior < budget.actions && board.levelsCompleted < level) {
      if (board.state === 'GAME_OVER' && !autonomous?.hostControls) {
        reason = 'game_over';
        break;
      }
      const domain = new ObservedInputDomain(limit),
        inputs = domain.candidates(o);
      const left = budget.actions - (actions - prior);
      globalThis.uPhase?.('decision');
      const vote = autonomous
        ? await autonomous.decide({ o, rows: board.frame, inputs, left,
            ...(autonomous.hostControls?{canUndo:!!board.canUndo,canReset:!!board.canReset}:{}) })
        : pilot.choose(o, inputs, left, true);
      globalThis.uPhase?.();
      if (!vote) {
        reason = board.state==='GAME_OVER'?'game_over':'frontier_exhausted';
        break;
      }
      if (vote.host) {
        assert(autonomous?.hostControls && vote.source === o.observation_ref);
        assert(vote.host === 'undo' ? board.canUndo : vote.host === 'reset' && board.canReset);
        const ticket = 'solo/' + ++actions;
        globalThis.i2Record('pilot', { ticket, ...vote });
        const priorCredit=board.levelsCompleted;
        board=await game({type:vote.host});
        assert.equal(board.levelsCompleted,priorCredit,'Restoration must not claim progress');
        process.send({kind:'command-applied',sicAuthorized:false,levelsCompleted:priorCredit,command:{host:vote.host}});
        hash.update(JSON.stringify([vote.host,board.frame,board.level,board.levelsCompleted,board.state]));
        ({packet,o}=await read());
        const outcome=await autonomous.feedback({o,rows:board.frame,inputs:[],left:left-1});
        globalThis.i2Record('result',{ticket,outcome,after:o.observation_ref,modelReceipt:autonomous.modelReceipt?.()});
        continue;
      }
      let c = vote.action;
      if (!c && !factored) {
        const { observedCommandKey } = await import('../../../../../src/sic/observed-command-frontier.ts');
        c = inputs.find((x) => observedCommandKey(x) === vote.command);
      }
      assert(c && vote.source === o.observation_ref);
      const step = { expected_before: o };
      assert(o.available_action_refs.includes(c.action_ref));
      if (autonomous && c.action_ref === 'ACTION6')
        step.point_binding = await ObservedInputDomain.makeLocusWitness(
          o,
          board.frame,
          [c.data.x, c.data.y],
          { reason: vote.strategy, evidence: [vote.source] },
        );
      else domain.bindProposal({ actions: [c], steps: [step] });
      assert(await ObservedInputDomain.pointGuard(packet, c, step));
      const id = Number(c.action_ref.slice(6)),
        action = { id, ...(id === 6 ? { data: c.data } : {}) };
      const before = board,
        old = o;
      const ticket = 'solo/' + ++actions;
      globalThis.i2Record('pilot', { ticket, ...vote });
      board = await game({ type: 'action', actionId: id, ...(id === 6 ? { data: c.data } : {}) });
      globalThis.i1Effect(action, { id: ticket, family: 'gsa-pilot' }, before, board);
      process.send({
        kind: 'command-applied',
        sicAuthorized: false,
        levelsCompleted: board.levelsCompleted,
        command: { id },
      });
      hash.update(
        JSON.stringify([action, board.frame, board.frames, board.level, board.levelsCompleted, board.state]),
      );
      if (autonomous) {
        ({ packet, o } = await read());
        globalThis.uPhase?.('review');
        const outcome = await autonomous.feedback({ o, rows: board.frame, inputs: [], left: left - 1,
          ...(autonomous.hostControls&&board.frames?{film:board.frames}:{}) });
        globalThis.uPhase?.();
        globalThis.i2Record('result', {
          ticket,
          outcome,
          after: o.observation_ref,
          ...(unification ? { exchange: autonomous.receipt?.(), modelReceipt:autonomous.modelReceipt?.() } : {}),
          ...(extension?.returned ? { validation: extension.returned } : {}),
        });
      }
      if (board.levelsCompleted >= level) break;
      if (!autonomous) {
        ({ packet, o } = await read());
        pilot.record(old, o, c, null);
      }
    }
    const row = {
      level,
      budget,
      won: board.levelsCompleted >= level,
      actions: actions - prior,
      ms: Math.round(performance.now() - start),
      prefixHash: hash.copy().digest('hex'),
    };
    levelStats.push(row);
    process.send({ kind: 'level-finished', level: row });
    if (!row.won) {
      if (row.actions === budget.actions) reason = 'level_action_budget';
      break;
    }
  }
  if (unification && autonomous.report) globalThis.i2Record('knowledge', autonomous.report());
  return {
    code,
    target,
    levelStats,
    actions,
    authority: 0,
    levels: board.levelsCompleted,
    mode: 'gsa-only',
    parallelWorkers: 1,
    reason,
    status: 'stopped',
  };
}
