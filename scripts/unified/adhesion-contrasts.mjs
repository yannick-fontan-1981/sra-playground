import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {CollectiveAdhesion,questions,observeFall} from '../../src/gsa/collective-adhesion.mjs';
import {fieldInput} from '../../src/gsa/field-controls.mjs';
import {falling,pose} from '../../src/gsa/adhesion-mechanics.mjs';
import {act,click,licensed} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* alternatives(m,b){
  for(const d of [1,2,3,4,5,7])if(licensed(b,d))yield act(d);
  for(const {x,y,w,h,i,j}of m.pads){
    yield click(m.point([i,j]));
    if(m.history.length)continue;
    for(const a of [x-1,x,x+w-1,x+w])for(const v of [y-1,y,y+h-1,y+h]){
      const [u,q]=m.point([a,v]);
      if(u>=0&&q>=0&&u<b.rows[0].length&&q<b.rows.length)yield click([u,q]);
    }
  }
  for(const {p}of m.s.pieces)yield click(m.point([m.x+p%m.w*m.pitch,m.y+Math.floor(p/m.w)*m.pitch]));
}
function analyze(m,b,c,a,credit){
  const d=fieldInput(m,c),z=falling(m,m.s,d),v=observeFall(m,a,credit);
  const facts=questions(m,z).map(q=>{
    const actual=q.read(v,a,credit);
    return {name:q.relation,expected:q.expect,actual,
      match:actual==null?null:JSON.stringify(q.expect)===JSON.stringify(actual)};
  });
  return {d,remaining:m.s.remaining,charged:z.charged,restored:z.restored,
    axis:m.s.axis,hold:m.s.hold,delta:JSON.stringify(pose(m.s))!==JSON.stringify(pose(z.state)),
    links:z.links.flat().length,stops:z.stops,facts};
}
const out=await intervene(code,CollectiveAdhesion,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const count=f=>a.filter(f).length,facts=a.flatMap(t=>t.facts);
  console.log(a.length,count(t=>!t.d),count(t=>t.d===7),count(t=>t.d===5),count(t=>t.links),
    count(t=>t.restored&&t.d!==7),count(t=>t.credit),facts.length,
    facts.filter(t=>t.match===null).length,facts.filter(t=>t.match===false).length);
}
