import { registerHooks } from 'node:module';
Error.stackTraceLimit = 50;
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/v6-native-owned.ts') && !url.endsWith('/rs05k3/levels.mjs')) return m;
    let s = String(m.source);
    s = s.replace(
      'const child = visit(descriptor.value, depth + 1, prior?.[key]);',
      "let child;try{child=visit(descriptor.value, depth + 1, prior?.[key])}catch(e){if(descriptor.value===undefined){console.error('Error:',e.stack);console.dir(input,{depth:2,maxArrayLength:5})};console.error('Key:',key,depth);throw e}",
    );
    s = s.replace(
      "assert.notEqual(s.status,'error',s.message);",
      "if(s.status==='error'){console.log(levels);writeFileSync(output+'.error',JSON.stringify({audit:globalThis.benchmarkAudit(),levels,credit,reason:s.reason,message:s.message,trace:digest(trace),tickets:digest(tickets),revision,code,mode,cap,workers:1,relations:runtime.inspectRelations()}))};assert.notEqual(s.status,'error',s.message);",
    );
    return { ...m, source: s };
  },
});
