import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {DeliberateJumps} from '../../src/gsa/deliberate-jumps.mjs';
import {predict,visibleReturn,tests} from '../../src/gsa/jump-projection.mjs';
import {act,click} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* alternatives(m,b,chosen){
  const {sites,offset}=m.world.scene,pitch=offset[0];
  const x=sites.map(t=>t[0]),y=sites.map(t=>t[1]);
  // Test each centre of the visible field, including interior holes.
  for(let j=Math.min(...y);j<=Math.max(...y);j+=pitch)
    for(let i=Math.min(...x);i<=Math.max(...x);i+=pitch)yield click(m.point([i,j]));
  const [u,v]=chosen.forecast.entry,r=Math.floor(pitch/2);
  for(const i of [-r-1,-r,pitch-r-1,pitch-r]){
    const [x,y]=m.point([u+i,v]);
    if(x>=0&&x<b.rows[0].length)yield click([x,y]);
  }
  if(m.elapsed)yield act(7);
}
function analyze(m,b,c,a,w,chosen){
  const assumed=chosen.evidence.assumptions;
  const t=m.live.find(q=>q.role.toggle===assumed.toggle&&q.kinds.join()===assumed.groups.join());
  const z=predict(m,t,c),o=visibleReturn(m,c,a,w),qs=tests(m,z);
  const facts=qs.map(q=>{
    const actual=q.read(o,a,w);
    return {name:q.relation,expected:q.expect,actual,match:actual==null?null:
      q.compare?q.compare(actual,q.expect):JSON.stringify(actual)===JSON.stringify(q.expect)};
  });
  const after=t.atlas.lookup(z.s);
  return {d:z.d,accepted:z.accepted,kind:o?.raw,spent:z.spent,credit:w,
    via:z.accepted&&z.d.join()!==z.s.at.join(),lost:z.s.spent.length>t.state.spent.length,
    picked:z.s.left.length<t.state.left.length,flip:z.s.flipped!==t.state.flipped,
    noRoute:z.accepted&&after?.distance===Infinity,states:m.live.length,facts};
}
const out=await intervene(code,DeliberateJumps,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const n=k=>a.filter(t=>t[k]).length,checks=a.flatMap(t=>t.facts);
  console.log(a.length,n('accepted'),n('picked'),n('flip'),n('via'),n('lost'),n('noRoute'),
    checks.length,checks.filter(f=>f.match===null).length,checks.filter(f=>f.match===false).length);
}
