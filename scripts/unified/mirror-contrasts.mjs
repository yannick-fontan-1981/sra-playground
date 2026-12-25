import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {ReflectedAssembly,pointControl} from '../../src/gsa/reflected-assembly.mjs';
import {act,click,numberOf} from '../../src/gsa/law-program.mjs';
import {vec,focus,identify} from '../../src/gsa/reflection-grid.mjs';
import {layers,slide} from '../../src/gsa/reflection-cover.mjs';

const [code,file,arm='retraction']=process.argv.slice(2);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function probes(m){
  if(arm==='retraction')return [act(7)];
  const t=layers(m,m.s);
  const aim=q=>click(m.point(vec(m,q).map(k=>m.pitch*k+Math.floor(m.pitch/2))));
  const points=[...m.s.parts.map(p=>p[0]),...m.movable.map(i=>t.axes.find(q=>vec(m,q)[i]===m.s.axes[i])),
    t.echo[0],t.uncovered[0]].filter(q=>q!=null);
  return [...m.directions,5,7].map(d=>act(d)).concat(points.map(aim));
}
function measure(m,b,c,a,credit){
  const n=numberOf(c),d=n<=4?m.directions.indexOf(n)+1:n;
  const s=arm==='reset-hypothesis'&&d===7?m.initial:slide(m,m.s,d),t=layers(m,s),v=!credit&&identify(m,a.rows);
  const actual=v?focus(m,s,v.marks):null;
  const expected=d===6?pointControl(m,s,c):d===5?m.cycle.get(s.selected):s.selected;
  const wrongControl=actual!=null&&expected!=null&&expected!==actual;
  const error=credit!==!t.uncovered.length||!credit&&(!v||Object.keys(t).some(k=>!equal(t[k],v[k])));
  return {d,actual,expected,control:m.s.selected,wrongControl,error,
    ...(error||wrongControl?{observed:v,projected:t,prior:m.s}:{}),
    visible:t.uncovered.length,steps:m.plan.price};
}
const out=await intervene(code,ReflectedAssembly,probes,measure);
for(const a of [out.path,out.trials])
  console.log(a.length,a.filter(t=>t.wrongControl).length,a.filter(t=>t.error).length,
    a.filter(t=>t.credit).length,a.filter(t=>t.d===7).length);
console.log(out.undo,out.rebuilt);
if(file)save(file,{...out,arm});
