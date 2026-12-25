import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {ReciprocalSupport,agreement} from './teachers/reciprocal-support.mjs';
import {readRoles,localInput,respond,external,fits,gates} from './teachers/paired-roles.mjs';
import {act} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function alternatives(m){
  const c=[1,2,3,4,5].map(id=>act(id));
  if(!m.g.small.length)return c;
  const choices=m.state.focus<0?m.state.u:[...m.state.u,m.state.p[0]];
  return c.concat(choices.map(p=>external(m,{select:p},1)));
}
function analysis(m,b,c,n,w){
  const prev=m.state,g=m.g,input=localInput(m,c);
  const choices=m.signs.map(k=>respond(g,prev,input,k)),e=choices[0],z=e.state;
  const o=readRoles(m,w?n.film?.[0]??n.rows:n.rows),before=gates(g,prev),after=gates(g,z);
  return {input,prev,responded:z,signals:o,service:e.service,blocked:e.blocked,
    hazards:e.hazard,admission:m.signs.map((v,j)=>[v,fits(choices[j],o,w)]),
    opened:after.filter(x=>!before.includes(x)),closed:before.filter(x=>!after.includes(x)),
    lostSupport:z.p.filter(x=>before.includes(x)&&!after.includes(x)),
    facts:agreement(m,e).map(t=>{
      const actual=t.read(o,n,w);
      return {name:t.relation,expected:t.expect,actual,match:actual==null?null:
        t.compare?t.compare(actual,t.expect):JSON.stringify(actual)===JSON.stringify(t.expect)};
    })};
}
const out=await intervene(code,ReciprocalSupport,alternatives,analysis);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const tests=a.flatMap(t=>t.facts);
  console.log(a.length,'hazards',a.filter(t=>t.hazards).length,'unsupported',a.filter(t=>t.lostSupport.length).length,
    'unexplained',a.filter(t=>t.admission.every(v=>!v[1])).length,tests.length,
    tests.filter(t=>t.match===null).length,tests.filter(t=>t.match===false).length);
}
