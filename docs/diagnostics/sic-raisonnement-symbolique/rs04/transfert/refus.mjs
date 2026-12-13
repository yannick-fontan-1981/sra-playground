// Lire le premier refus sur les mêmes observations. La validation reste inchangée.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

const refus=[];
globalThis.refus=refus;
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/sic/coherence-library.ts')){
    const needle='if(!ok)valid=false;';
    assert.equal(String(r.source).split(needle).length,2);
    r.source=String(r.source).replace(needle,
      'if(!ok){valid=false; globalThis.refus.push({vue:access.source.split(":frame:").at(-1),i,rule,sites})}');
  }
  if(url===new URL('./variantes.mjs',import.meta.url).href){
    const needle='for(const [num,v] of sites.entries()){';
    assert.equal(String(r.source).split(needle).length,2);
    r.source=String(r.source).replace(needle,needle+
      '\n  if(v%64!==10||![9,10].includes(v>>6))continue;');
  }
  return r;
}});
try{
  await import('./banc.mjs');
  console.log(JSON.stringify(refus));
}finally{
  hook.deregister();
  delete globalThis.refus;
}
