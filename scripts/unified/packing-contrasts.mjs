import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {ReservedDocking} from '../../src/gsa/reserved-docking.mjs';
import {intrinsic,readPacking,packingQuestions} from '../../src/gsa/packing-observation.mjs';
import {predictPacking,owner} from '../../src/gsa/packing-system.mjs';
import {act,click,numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* alternatives(m){
  for(const d of [1,2,3,4,5,7])yield act(d);
  const {g}=m;
  for(const p of g.domain){
    const x=p%g.W,y=Math.floor(p/g.W),h=g.n>>1;
    for(const [a,b]of [[0,0],[h,h],[g.n-1,g.n-1]])yield click(m.point([x+a,y+b]));
  }
  yield click(m.point([0,0]));
}
function analyze(m,b,c,a,w){
  const d=intrinsic(m,c),e=predictPacking(m,d),qs=packingQuestions(m,e),o=readPacking(m,d,a,w);
  const facts=qs.map(q=>{
    const actual=q.read(o,a,w);
    return {name:q.relation,expected:q.expect,actual,match:actual==null?null:
      q.compare?q.compare(actual,q.expect):JSON.stringify(actual)===JSON.stringify(q.expect)};
  });
  const hit=numberOf(d)===6?owner(m.g,m.state,[d.data.x,d.data.y]):null;
  return {kind:e.raw,hit,reselect:hit>=0&&hit!=null&&hit===m.state.u,
    choice:e.selection.length,blocked:e.move?.blockers,denied:e.move?.denied,
    reserved:e.move?.denied.some(q=>m.g.gate.has(q)&&!m.g.contour.has(q)),facts};
}
const out=await intervene(code,ReservedDocking,alternatives,analyze);
save(file,out);console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const checks=a.flatMap(t=>t.facts);
  const freq=Object.fromEntries(Object.entries(Object.groupBy(a,t=>t.kind)).map(([k,v])=>[k,v.length]));
  console.log(a.length,freq,a.filter(t=>t.reserved).length,checks.length,
    checks.filter(f=>f.match===null).length,checks.filter(f=>f.match===false).length);
}
