// Contre-épreuve isolée. Les lignes refusées ne sont jamais renvoyées à SIC.
// Rejouer séparément la physique jusqu'à la première transition contestée.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {compileLevel,initialState,cellToPixel,stepDetailed} from '../../../../../experiments/sinking-star-ss10/src/core.ts';
let monde;
globalThis.témoinNiveau=spec=>{monde=compileLevel(spec)};
globalThis.témoinPhysique=(line,i)=>{
  let s=initialState(monde);
  // Aligner les deux repères en utilisant les charges initiales, sans consulter la solution.
  const index=p=>p.x+64*p.y;
  const delta=Math.min(...line[0].before.loads)-Math.min(...s.stones.map(index));
  const caseDe=p=>index(p)+delta;
  let phases;
  for(const t of line.slice(0,i+1)){
    const acteur=s.heroes.findIndex(h=>caseDe(h.at)===t.before.actors[t.actor]);
    assert.ok(acteur>=0);
    if(s.active!==acteur)s=stepDetailed(monde,s,6,cellToPixel(s.heroes[acteur].at)).state;
    assert.equal(s.active,acteur);
    const suite=stepDetailed(monde,s,Number(t.action.slice(6)));
    assert.ok(!suite.state.dead&&!suite.state.failed);
    phases=suite.phases;
    s=suite.state;
    assert.deepEqual(s.heroes.map(h=>caseDe(h.at)).sort(),t.after.actors.slice().sort());
    assert.deepEqual(s.stones.map(caseDe).sort(),t.after.loads.slice().sort());
  }
  const mouvement=phases.flatMap(p=>p.moves.filter(m=>m.actor==='hero').map(m=>[p.kind,caseDe(m.from),caseDe(m.to)]));
  const [a,b]=mouvement;
  assert.ok(a&&b&&a[2]===b[1]&&b[0]==='piston');
  return mouvement;
};
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url===new URL('./variantes.mjs',import.meta.url).href)
    r.source=String(r.source).replace('const jeu=new DuoPuzzleSession','globalThis.témoinNiveau(niveau);const jeu=new DuoPuzzleSession');
  if(url.endsWith('/sic/coherence-library.ts'))
    r.source=String(r.source).replace('if(!ok)valid=false;',`if(!ok){
      if(rule==='C16')console.log(JSON.stringify({vue:access.source.split(':frame:').at(-1),mouvement:globalThis.témoinPhysique(line,i)}));
      valid=false;
    }`);
  return r;
}});
// Instrumenter le banc directement, sans intercepter la décision.
const ciblage=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url===new URL('./variantes.mjs',import.meta.url).href)
    r.source=String(r.source).replace('of sites.entries()){','of sites.entries()){if(v%64!==10||![9,10].includes(v>>6))continue;');
  return r;
}});
try{await import('./banc.mjs')}finally{
  ciblage.deregister();hook.deregister();delete globalThis.témoinNiveau;delete globalThis.témoinPhysique;
}
