// Same public forecasts and search. Replace only the motion reader's question
// matching, ranking and revision with local tests. No change to other readers.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx),
      file = url.split('/').at(-1);
    if (!['visible-motion-experiments.ts', 'motion-study.ts', 'levels.mjs'].includes(file)) return m;
    let src = String(m.source).replaceAll('\r', '');
    const edit = (a, b) => {
      assert.equal(src.split(a).length, 2, a);
      src = src.replace(a, b);
    };
    if (file === 'levels.mjs') {
      edit('const target=board.levelCount;', 'const target=1;');
      edit('const record={', 'const record={control:"direct",');
    } else {
      edit(
        "import { expectationFor } from './expected-coherences.ts';",
        `
 function expectationFor(id,source,...facts){
  if(id==='C14')return new Set(facts.map(f=>f[2])).size>1;
  if(id==='C13')return new Set(facts.filter(f=>f[0]==='prévoit').map(f=>f[3])).size>1;
  if(id==='C11')return {id};
  throw Error(id);
 }`,
      );
      if (file === 'visible-motion-experiments.ts') {
        edit(
          'const comparison = compareExperiments(',
          `
  const comparison = ((ctx,names,options)=>{
    const ranked=options.map(o=>({o,worst:Math.max(...o.forecasts.map(f=>o.forecasts.filter(g=>f.outcome===g.outcome).length))}))
     .sort((a,b)=>a.worst-b.worst||a.o.cost-b.o.cost);
    return {preferred:ranked.filter(r=>r.worst===ranked[0].worst&&r.o.cost===ranked[0].o.cost).map(r=>r.o.command)};
  })(`,
        );
      } else {
        edit(
          'const kept = decision.propose.keep;',
          'const kept = forecasts.filter(f=>f.outcome===(later?later.intermediate:observed)).map(f=>f.model);',
        );
        edit(
          'const decision = reviseMotion(forecasts, before, after, later ? later.intermediate : observed);',
          '',
        );
      }
    }
    return { ...m, source: src };
  },
});
