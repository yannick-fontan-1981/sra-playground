// Expérience ciblée. Rendre au planificateur le test local exact qui aurait
// été imposé au trajet entier. L'admission finale de SIC reste intacte.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/sic/coherence-library.ts')){
    const src=String(r.source);
    const motif=/else if\((from!==to&&!adjacent\(from,to\))\)\{\s*check\(i,'C16',(.*),from,to\);/;
    const m=src.match(motif);
    assert.ok(m);
    r.source=src+`
      globalThis.admisC16=t=>{
        const {before:b,after:a,actor}=t;
        const from=b.actors[actor],to=a.actors[actor];
        return t.projected.length>0||!(${m[1]})||(${m[2]});
      };`;
  }
  if(url.endsWith('/sic/observed-relay-plan.ts')){
    const needle='      if(options.objective?.admit&&!options.objective.admit(branch.state))continue;';
    assert.equal(String(r.source).split(needle).length,2);
    r.source=String(r.source).replace(needle,needle+
      '\n      if(rank.inspect&&!branch.steps.every(globalThis.admisC16))continue;');
  }
  return r;
}});
try{await import('./refus.mjs')}finally{hook.deregister();delete globalThis.admisC16}
