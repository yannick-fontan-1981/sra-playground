// Probe only transitions left unresolved by the single-contact model.
import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {TransportRelay,operate} from '../../src/gsa/transport-relay.mjs';
import {dirs} from '../../src/gsa/fitted-bodies.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';
import {evolve,hit} from '../../src/gsa/impulse-dynamics.mjs';
import {sight,positions} from '../../src/gsa/impulse-experiments.mjs';
const [code,file]=process.argv.slice(2);
const selected=new WeakMap();
function vary(m){
  if(!m.plan)return [];
  return dirs.filter(d=>{const z=evolve(m,m.s,d);return !z||z.secondary!=null}).map(d=>{
    const op=operate(m,m.s,d);selected.set(op,d);return op;
  });
}
function measure(m,b,c,n,credit,bid){
  if(!selected.has(c))return {source:bid.law};
  const d=selected.get(c),s=m.s,i=s.focus;
  const j=hit(m,s,i,s.p[i]+m.delta[d]);
  const before=Object.fromEntries(['drivers','loads','pumps'].map(k=>[k,positions(m,s,m[k])]));
  const frames=(n.film??[n.rows]).map(r=>sight(m,board(m,r)));
  const z=evolve(m,s,d);
  const expected=z&&Object.fromEntries(['drivers','loads','pumps'].map(k=>[k,positions(m,z.s,m[k])]));
  const ok=!!z&&JSON.stringify(frames.at(-1))===JSON.stringify(expected);
  return {i,j,d,initial:s,before,frames,expected,ok};
}
const out=await intervene(code,TransportRelay,vary,measure);
if(file)save(file,out);
console.log(out.trials.length,out.undo,out.rebuilt,out.trials.filter(t=>t.ok).length);
for(const a of out.trials)console.log(a.l,a.i,a.j,a.d,a.frames.length,JSON.stringify(a.frames.at(-1)));
