// Diagnostic preload for scripts/check-sic-chronological.mjs, Node 24.
// The parent watchdog still owns the budget. Preserve completed moves on timeout.
import { registerHooks } from 'node:module';
import { writeFileSync, appendFileSync } from 'node:fs';
import ts from 'typescript';
import { openSync } from 'node:fs';
import { createHash } from 'node:crypto';

if (process.env.SIC_REPLAY_CHILD === '1' && process.send) {
  const file = process.argv[4] + '.' + process.argv[2] + '.meter';
  const remove = process.env.GSA_REMOVE_OFFER;
  let calls = {},
    queries = {},
    proposals = [],
    refusals = [],
    serial = 0;
  const count = (object, key) => (object[key] = (object[key] ?? 0) + 1);
  const arm = process.env.I1_ARM;
  const i3b = process.env.GSA_ROUTING === '1';
  const i3 = process.env.GSA_I3 === '1';
  const i2 = ['active', 'observe', 'off', 'base'].includes(arm);
  const plain = arm === 'plain' || i2;
  const fd = arm && openSync(file + '.events', 'wx');
  const event = (...fields) => {
    if (arm) appendFileSync(fd, JSON.stringify(fields) + '\n');
  };
  if (i2) globalThis.i2Record = event;
  if (i3) {
    let stages = [];
    globalThis.i3Stage = (id, ok) => stages.push([id, ok]);
    globalThis.i2Record = (kind, detail) => {
      event(kind, detail, { stages, calls });
      stages = [];
      calls = {};
    };
  }
  const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const boardHash = (b) =>
    hash([b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds]);
  globalThis.i1Level = (level, b) => event('level', level, boardHash(b));
  globalThis.i1Effect = (action, plan, before, after, card) =>
    event(
      'effect',
      action,
      plan?.id,
      plan?.family,
      boardHash(before),
      boardHash(after),
      after.levelsCompleted,
      card?.situation,
      card?.evidence?.length,
    );
  globalThis.i1Register = (families) =>
    event(
      'registered',
      families.map((f) => f.id),
    );
  globalThis.i1Release = (p, o, a) =>
    event(
      'release',
      p.family.id,
      p.sicPlan.id,
      p.index,
      o.observation_ref,
      p.proposal.proposal_id,
      p.sicPlan.strategy,
      a?.selected,
      a?.mode,
    );
  let q = 0;
  globalThis.i1Ask = (f, o, kind, group, entry) => {
    event('ask', ++q, f, o.observation_ref, kind, group, entry);
    return [q, performance.now()];
  };
  globalThis.i1Answer = ([id, start], p) => {
    event('answer', id, Math.round((performance.now() - start) * 1000), !!p, p?.proposal_id, p?.status);
    return p;
  };
  process.once('exit', () => event('tail', queries, proposals, refusals, calls));
  writeFileSync(file, '');
  globalThis.gsaInterrupt = () => serial >= Number(process.env.GSA_AFTER_COMMANDS ?? 0);
  globalThis.gsaCount = (id) => count(calls, id);
  globalThis.gsaReply = (family, ref, proposal) => {
    count(queries, family);
    if (proposal) proposals.push({ family, ref, withdrawn: remove === family });
    return remove === family ? null : proposal;
  };
  globalThis.gsaRefusal = (family, ref, reason) => {
    event('refused', family, ref, reason);
    refusals.push({ family, ref, reason });
  };
  globalThis.gsaReturn = (prefix, before, after, result, action) => {
    const { sicPlan, proposal, index } = prefix;
    const role = proposal.contextual;
    const row = {
      n: ++serial,
      level: before.levels_completed + 1,
      ref: before.observation_ref,
      after: after.observation_ref,
      queries,
      proposals,
      refusals,
      calls,
      family: prefix.family.id,
      decision: sicPlan.strategy,
      ticket: sicPlan.id,
      index,
      action,
      matched: result.matched ?? null,
      reason: result.reason,
      credit: after.levels_completed - before.levels_completed,
      ...(role?.trial ? { trial: role.trial } : {}),
      ...(role?.stance ? { stance: true } : {}),
      ...(proposal.stanceRecovery ? { recovered: true } : {}),
    };
    appendFileSync(file, JSON.stringify(row) + '\n');
    calls = {};
    queries = {};
    proposals = [];
    refusals = [];
  };

  // Count the top-level functions declared in the algebra. Record nested
  // calls separately, never attribute an extra command to a nested call.
  function instrument(source, name, runtime) {
    const tree = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const edits = [];
    function visit(node) {
      if (
        runtime &&
        ts.isAwaitExpression(node) &&
        ts.isCallExpression(node.expression) &&
        /^family\.propose(InGroup|InSubquestion|ForRetainedComposition)?!?$/.test(
          node.expression.expression.getText(tree),
        )
      ) {
        const kind = node.expression.expression.getText(tree).split('.')[1].replace('!', '');
        const args =
          kind === 'proposeInSubquestion' ? ',group.id,entry' : kind === 'proposeInGroup' ? ',group.id' : '';
        const begin =
          arm && !plain
            ? 'globalThis.i1Answer(globalThis.i1Ask(family.id,this.observation,' +
              JSON.stringify(kind) +
              args +
              '),'
            : '';
        edits.push(
          [node.getStart(tree), 'globalThis.gsaReply(family.id,this.observation.observation_ref,' + begin],
          [node.end, arm && !plain ? '))' : ')'],
        );
      }
      if (!runtime) {
        const label = ts.isFunctionDeclaration(node)
          ? node.name?.text
          : ts.isVariableDeclaration(node) &&
              node.initializer &&
              (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
            ? node.name.getText(tree)
            : null;
        if (label) {
          const body = (node.initializer ?? node).body;
          const call = 'globalThis.gsaCount(' + JSON.stringify(name + '/' + label) + ')';
          if (body && ts.isBlock(body)) edits.push([body.getStart(tree) + 1, call + ';']);
          else if (body) edits.push([body.getStart(tree), '(' + call + ','], [body.end, ')']);
        }
        if (ts.isFunctionLike(node)) return;
      }
      ts.forEachChild(node, visit);
    }
    if (runtime)
      visit(tree.statements.find((x) => ts.isClassDeclaration(x) && x.name?.text === 'NativeV6Runtime'));
    else visit(tree);
    if (runtime && edits.length !== 46) throw Error('Missing proposal calls');
    for (const [i, text] of edits.sort((a, b) => b[0] - a[0]))
      source = source.slice(0, i) + text + source.slice(i);
    return source;
  }
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      const name = url.match(/\/sic\/algebra\/([^/]+)\.ts$/)?.[1];
      if (process.env.GSA_INTERRUPT_EXACT === '1' && url.endsWith('/v6-joint-transport.ts')) {
        const anchor = 'const { floor, targets } = scene, safe = new Set(targets)';
        if (!String(result.source).includes(anchor)) throw Error('Missing interruption anchor');
        result.source = String(result.source).replace(
          anchor,
          "if(globalThis.gsaInterrupt()) throw new Error('Level deadline during finite search'); " + anchor,
        );
      }
      if (arm && url.includes('/src/games/') && url.endsWith('/backend.ts')) {
        result.source = String(result.source).replace(
          'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
          'const seed = ' + Number(process.env.I1_SEED) + ';',
        );
      }
      if (arm && url.endsWith('/check-sic-chronological.mjs')) {
        let s = String(result.source);
        for (const [anchor, code] of [
          ['const before = agent.snapshot.actionCount;', 'globalThis.i1Level(level+1,board);'],
          [
            'effects.push([action.id,',
            'globalThis.i1Effect(action,plan,previous,board,agent.snapshot.proposal?.sicSituationCard);',
          ],
        ]) {
          if (s.split(anchor).length !== 2) throw Error(anchor);
          s = s.replace(anchor, code + anchor);
        }
        if (i2) {
          const anchor = 'createNativeV6Runtime({common,strategy},{recovery})';
          if (s.split(anchor).length !== 2) throw Error(anchor);
          s = s.replace(
            anchor,
            'createNativeV6Runtime({common,strategy},{recovery,gsaMode:' +
              JSON.stringify(i3b || arm === 'base' ? 'active' : arm) +
              (process.env.GSA_I16 === '1'
                ? ',gsaPriority:' + JSON.stringify(arm === 'observe' ? 'reference' : 'first')
                : '') +
              (process.env.GSA_GOAL === '1'
                ? ',gsaTransfer:' +
                  JSON.stringify({
                    steer: process.env.GSA_I16 === '1' || arm !== 'observe',
                    fold: Number(process.env.GSA_FOLD),
                    useAnalogy: process.env.GSA_I16 === '1' || arm !== 'base',
                  })
                : '') +
              '})',
          );
        }
        if (process.env.GSA_A11 === '1') {
          // Even accidental service acquisition is a failed autonomous run.
          const init = 'solver=await createNativeV6Runtime(';
          if (!s.includes(init)) throw Error(init);
          s = s.replace(init, "solver=await (()=>{throw Error('SIC disabled')})(");
        }
        if (process.env.GSA_A11 === '1' || (process.env.GSA_I16 === '1' && arm === 'base')) {
          const anchor = 'const recoveries = { reset: 0, undo: 0 };';
          if (s.split(anchor).length !== 2) throw Error(anchor);
          s = s.replace(
            anchor,
            'return (await import(' +
              JSON.stringify(new URL('./i16-solo.mjs', import.meta.url).href) +
              ')).solo(code,board,game,target,levelBudgets,common.input_domain.max_point_occurrences);' +
              anchor,
          );
        }
        result.source = s;
      }
      if (i2 && arm !== 'off' && url.endsWith('/gsa-action-loop.ts')) {
        let s = String(result.source);
        if (i3b) {
          const flag = "routing: Routing = 'active'";
          if (s.split(flag).length !== 2) throw Error(flag);
          const mode =
            process.env.GSA_GOAL === '1'
              ? 'active'
              : arm === 'base'
                ? 'off'
                : arm === 'observe'
                  ? process.env.GSA_ADMISSION === '1'
                    ? 'advisory'
                    : 'shadow'
                  : 'active';
          s = s.replace(flag, "routing: Routing = '" + mode + "'");
        } else if (arm === 'base') {
          const flag = 'composed = true';
          if (s.split(flag).length !== 2) throw Error(flag);
          s = s.replace(flag, 'composed = false');
        }
        const anchor = 'return this.pending;';
        if (s.split(anchor).length !== 2) throw Error(anchor);
        result.source = s.replace(anchor, "globalThis.i2Record('forecast',this.pending);" + anchor);
      }
      if (i2 && arm !== 'off' && url.endsWith('/v6-native-runtime.ts')) {
        const anchor = 'prefix.witnessed.push({ command:';
        const s = String(result.source);
        if (s.split(anchor).length !== 2) throw Error(anchor);
        result.source = s.replace(anchor, "globalThis.i2Record('revision',this.lastGsa);" + anchor);
      }
      if (i3 && url.endsWith('/gsa-composition.ts')) {
        const anchor = 'const result = calculate(input);';
        const src = String(result.source);
        if (src.split(anchor).length !== 2) throw Error(anchor);
        result.source = src.replace(anchor, anchor + 'globalThis.i3Stage(id,result!==undefined);');
      }
      if (i3 && name) result.source = instrument(String(result.source), name, false);
      // I7 uses the light I2 event stream. Intercept proposals before
      // returning without the heavier I1 family and ledger instrumentation.
      if (plain && remove && url.endsWith('/v6-native-runtime.ts'))
        result.source = instrument(String(result.source), 'runtime', true);
      if (plain) return result;
      if (name) event('loaded', name);
      if (name) result.source = instrument(String(result.source), name, false);
      if (url.endsWith('/v6-native-runtime.ts')) {
        let source = instrument(String(result.source), 'runtime', true);
        for (const [anchor, code] of [
          ['this.groups = structuredClone(configuration.groups', 'globalThis.i1Register(this.families);'],
          [
            'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);',
            'globalThis.i1Release(this.prefix,this.observation,this.familyAgendaReceipt);',
          ],
          [
            'prefix.witnessed.push({ command:',
            'globalThis.gsaReturn(prefix,before,after,result,outcome.command);',
          ],
          [
            "this.note({ kind: 'before_guard', family: family.id, index,",
            'if(!before.admitted || !point)globalThis.gsaRefusal(family.id,this.observation.observation_ref,before.reason);',
          ],
        ]) {
          if (source.split(anchor).length !== 2) throw Error('Missing meter anchor ' + anchor);
          source = source.replace(anchor, code + anchor);
        }
        result.source = source;
      }
      return result;
    },
  });
}
