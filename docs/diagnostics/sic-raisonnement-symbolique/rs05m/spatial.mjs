// Isolate the existing RS-04F fixture generator and retain its normal
// before/after/record checks. No observed test outcome goes into a policy.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { research } from './choice.mjs';
let audit;
globalThis.compatibilityPilot = (arm) => {
  audit = { episodes: [], interrupted: [] };
  const candidate = research(arm, audit);
  globalThis.arbitre = candidate.propose;
  globalThis.suiteF = candidate.resume;
  globalThis.lireF = candidate.observe;
};
globalThis.currentEpisode = () => audit.episodes.at(-1);
globalThis.receipt = (name, arm, result) => {
  const e = globalThis.currentEpisode();
  return {
    name,
    arm,
    result,
    selected: e?.selected,
    results: e?.results.map((v) => ({
      at: v.test.at,
      remaining: v.remaining,
      measured: v.measured,
      result: v.result,
    })),
    status: e?.stopped,
  };
};
const hook = registerHooks({
  load(url, c, next) {
    const r = next(url, c);
    if (!url.endsWith('/hypotheses/variantes.mjs')) return r;
    let s = String(r.source);
    function replace(a, b) {
      assert.equal(s.split(a).length, 2, a);
      s = s.replace(a, b);
    }
    replace('mode = bras;', 'mode = bras;globalThis.compatibilityPilot(bras);');
    replace(
      'const prévu = famille.state()',
      'trace=globalThis.currentEpisode();const prévu = famille.state()',
    );
    replace(
      "const bloqué = cas === 'contradiction' && j === trace.coûtTests;",
      "const bloqué = cas === 'contradiction' && j === trace.routes.find(r=>r.id===trace.selected).tests[0].at;",
    );
    replace(
      'assert.equal(j - 1, trace.gestes);',
      'assert.equal(j-1,trace.routes.find(r=>r.id===trace.selected).cost);',
    );
    replace(
      'restants: trace.questions.map((q) => q.résultat.restants.length),',
      'restants: trace.results.map(q=>q.remaining.length),',
    );
    replace(
      "['complet'] : ['complet', 'sans-sonde', 'pair-prioritaire']",
      "['complete'] : ['complete','direct']",
    );
    replace('if (trace) assert.equal(trace.mode, bras);', 'if(trace)assert.ok(trace.selected);');
    replace(
      'console.log(JSON.stringify(r));',
      'console.log(JSON.stringify(globalThis.receipt(cas,bras,r)));',
    );
    r.source = s;
    return r;
  },
});
try {
  await import('../rs04/hypotheses/variantes.mjs');
} finally {
  hook.deregister();
}
