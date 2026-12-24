import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {CollectiveSlide,collect,image} from '../../src/gsa/collective-slide.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
import {readCells,signature} from '../../src/gsa/insertion-lattice.mjs';
import {coast,satisfied,seating} from '../../src/gsa/terminal-slides.mjs';
const [code,file]=process.argv.slice(2);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function analyze(m,b,c,a,credit){
  const d=numberOf(c)===7?7:m.axes.indexOf(numberOf(c))+1;
  const z=coast(m,m.s,d,true);
  const expected=z.path.map(s=>image(m,s)),seen=collect(m,a.film,expected.length);
  const pattern=image(m,z.s),actual=!credit?signature(m,readCells(m,a.rows)):null;
  const wrong=credit!==satisfied(m,z.s)||!credit&&!equal(pattern,actual);
  const incomplete=!!expected.length&&!equal(expected,seen);
  return {wrong,incomplete,pattern,actual,expected,seen,loss:!!z.lost,reset:!!z.reset,
    paint:z.paint,wraps:z.wraps,reversals:z.flips,fromSeats:seating(m,m.s),toSeats:seating(m,z.s)};
}
const out=await intervene(code,CollectiveSlide,m=>m.axes.concat(7).map(d=>act(d)),analyze);
for(const a of [out.path,out.trials]){
  const count=f=>a.filter(f).length;
  console.log(a.length,{wrong:count(t=>t.wrong),incomplete:count(t=>t.incomplete),
    lost:count(t=>t.loss),beforeMotion:count(t=>t.loss&&t.expected.length===1),reset:count(t=>t.reset),
    pulse:count(t=>!t.reset&&!t.loss&&t.expected.length===1),
    paint:count(t=>t.paint.length),wrap:count(t=>t.wraps.length),
    reversal:count(t=>t.reversals.length),vacate:count(t=>t.fromSeats.some((s,i)=>s>=0&&t.toSeats[i]===-1))});
}
console.log(out.undo,out.rebuilt);
if(file)save(file,out);
