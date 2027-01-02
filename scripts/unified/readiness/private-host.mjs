// Isolated diagnostic harness only. The dependency loader, historical
// sources and account are unchanged. Bind a different host child in this
// process, verifying the exact source of the two development wrappers.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const expected={
  relay:'fe9ae3be8fc639246a2946ffa3ff96e9876934ee360041fd2adc52368d7950b2',
  history:'530e5cc7e4999c7f27975151e131de027acafce5ea922c08728718ceb5893a6e'
};
export function localWrapper(name,edits){
  assert(Object.hasOwn(expected,name));
  const url=new URL('./'+name+'.mjs',import.meta.url);
  let source=readFileSync(url,'utf8').replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(source).digest('hex'),expected[name]);
  for(const [from,to] of edits){
    assert.equal(source.split(from).length,2,from);
    source=source.replace(from,()=>to);
  }
  let loaded=false;
  const hook=registerHooks({load(id,context,next){
    if(id!==url.href)return next(id,context);
    assert(!loaded);loaded=true;
    return {format:'module',source,shortCircuit:true};
  }});
  return ()=>{hook.deregister();assert(loaded)};
}
export async function diagnosticRelay(reader){
  assert.match(reader,/^[a-z-]+$/);
  const stop=localWrapper('relay',[["new URL('./history.mjs',import.meta.url)",
    "new URL('./"+reader+".mjs',import.meta.url)"]]);
  const module=await import('./relay.mjs');
  stop();
  return module;
}
