import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {LocalAttraction,lastPopulation} from '../../src/gsa/local-attraction.mjs';
import {reached,simulate} from '../../src/gsa/attraction-dynamics.mjs';
import {commands} from '../../src/gsa/attraction-search.mjs';
import {click} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function* alternatives(m,b,chosen){
  const {x,y}=m.choice.p;
  for(const d of [-1,1])yield click(m.point([Math.max(0,Math.min(m.w-1,x+d)),y]));
  const moves=commands(m,m.s);
  for(const i of [0,Math.floor(moves.length/2),moves.length-1]){
    const p=moves[i];
    yield click(m.point([p.x,p.y]));
  }
}
function analyze(m,b,c,next,credit){
  const {x,y}=c.data,p={x,y};
  const z=simulate(m,m.s,p),v=lastPopulation(m,next,credit,z.ticks);
  const affected=[m.s.blocks,m.s.mobiles].map((a,i)=>a.flatMap(t=>reached(m,t,p,!!i)?[t.k]:[]));
  const matches=[credit===z.won,v?eq(v.blocks,z.s.blocks):null,v&&!v.occluded?eq(v.mobiles,z.s.mobiles):null];
  return {start:m.s,p,affected,expected:z,actual:v,frames:next.film.length,matches};
}
const out=await intervene(code,LocalAttraction,alternatives,analyze);
save(file,out);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt);
for(const [l,v] of Object.entries(Object.groupBy(out.trials,t=>t.l)))
  console.log(l,v.length,v.filter(t=>!t.actual||t.actual.occluded).length,[0,1,2].map(i=>v.filter(t=>t.matches[i]===false).length));
