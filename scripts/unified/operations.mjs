// Optional offline counter. Instrument only the bodies of named functions
// in the historical algebra. Keep module initialization, planning and review
// separate. The ordinary child has no instrumentation or TS dependency.
import ts from 'typescript';
import { registerHooks } from 'node:module';

export function instrument(source, name) {
  const tree = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits = [];
  for (const statement of tree.statements) {
    const declarations = ts.isVariableStatement(statement)
      ? statement.declarationList.declarations : [statement];
    for (const node of declarations) {
      const fn = ts.isFunctionDeclaration(node) ? node : ts.isVariableDeclaration(node) &&
        node.initializer && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
        ? node.initializer : undefined;
      if (!fn?.body || !node.name || !ts.isIdentifier(node.name)) continue;
      const call = 'globalThis.uOperation(' + JSON.stringify(name + '/' + node.name.text) + ')';
      if (ts.isBlock(fn.body)) edits.push([fn.body.getStart(tree) + 1, call + ';']);
      else edits.push([fn.body.getStart(tree), '(' + call + ','], [fn.body.end, ')']);
    }
  }
  for (const [at, text] of edits.sort((a,b)=>b[0]-a[0])) source=source.slice(0,at)+text+source.slice(at);
  return source;
}

export function measureOperations() {
  let phase;
  const totals={}, stages={decision:{}, review:{}};
  globalThis.uOperation=(key)=>{
    if (!phase) return;
    const current=stages[phase];
    current[key]=(current[key]??0)+1;
    totals[key]=(totals[key]??0)+1;
  };
  globalThis.uPhase=(name)=>{phase=name};
  const hooks=registerHooks({
    load(url,ctx,next) {
      const r=next(url,ctx);
      const module=url.match(/\/src\/sic\/algebra\/([^/]+)\.ts$/)?.[1];
      return module ? {...r,source:instrument(String(r.source),module)} : r;
    },
  });
  return ()=>{
    hooks.deregister();
    delete globalThis.uOperation;
    delete globalThis.uPhase;
    return {algebra:totals,stages};
  };
}
