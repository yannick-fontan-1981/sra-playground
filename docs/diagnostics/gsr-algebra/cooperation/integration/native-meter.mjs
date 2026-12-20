// Diagnostic preload for scripts/check-sic-chronological.mjs, Node 24.
// The parent watchdog still owns the budget. Preserve completed moves on timeout.
import { registerHooks } from 'node:module';
import { writeFileSync, appendFileSync } from 'node:fs';
import ts from 'typescript';

if (process.env.SIC_REPLAY_CHILD === '1' && process.send) {
  const file = process.argv[4] + '.' + process.argv[2] + '.meter';
  const remove = process.env.GSA_REMOVE_OFFER;
  let calls = {},
    queries = {},
    proposals = [],
    refusals = [],
    serial = 0;
  const count = (object, key) => (object[key] = (object[key] ?? 0) + 1);
  writeFileSync(file, '');
  globalThis.gsaInterrupt = () => serial >= Number(process.env.GSA_AFTER_COMMANDS ?? 0);
  globalThis.gsaCount = (id) => count(calls, id);
  globalThis.gsaReply = (family, ref, proposal) => {
    count(queries, family);
    if (proposal) proposals.push({ family, ref, withdrawn: remove === family });
    return remove === family ? null : proposal;
  };
  globalThis.gsaRefusal = (family, ref, reason) => refusals.push({ family, ref, reason });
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
        /^family\.propose(InGroup|InSubquestion)?!?$/.test(node.expression.expression.getText(tree))
      ) {
        edits.push(
          [node.getStart(tree), 'globalThis.gsaReply(family.id,this.observation.observation_ref,'],
          [node.end, ')'],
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
    if (runtime && edits.length < 2) throw Error('Missing proposal calls');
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
      if (name) result.source = instrument(String(result.source), name, false);
      if (url.endsWith('/v6-native-runtime.ts')) {
        let source = instrument(String(result.source), 'runtime', true);
        for (const [anchor, code] of [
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
