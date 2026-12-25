import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {CoupledSupports,request} from '../../src/gsa/coupled-supports.mjs';
import {forecast} from '../../src/gsa/support-search.mjs';
import {square} from '../../src/gsa/terrain-panel.mjs';
import {readScene} from '../../src/gsa/support-cycle.mjs';

const [code,file]=process.argv.slice(2);
const references=new WeakMap(),alternatives=new WeakMap();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function vary(m,b,bid){
  if(m.study)return [];
  const pool=m.controllers.map((k,i)=>({kind:'phase',i,id:k.key.id}));
  if(m.transit)pool.push({kind:'portal'});
  if(m.latch)pool.push({kind:'latch'});
  for(let d=1;d<=4;d++){
    if(m.rail)pool.push({kind:'arm',d});
    pool.push({kind:'walk',d});
  }
  const seen=references.get(m)??new Set();
  references.set(m,seen);
  const out=[];
  for(const op of pool){
    const z=forecast(m,m.s,op),c=request(m,op);
    if(z.credit||same(c,bid.command))continue;
    const key=classify(m,op,z)+'/'+(op.i??'');
    if(seen.has(key))continue;
    seen.add(key);
    alternatives.set(c,op);
    out.push(c);
  }
  return out;
}
function classify(m,op,z){
  const t=z.s,s=m.s;
  if(z.fell)return op.kind+'-lost-support';
  if(op.kind==='walk')return t.p===s.p?'blocked':'walk';
  if(op.kind==='phase')return m.controllers[op.i].codes?'code':'support-retained';
  if(op.kind==='portal')return (t.p!==s.p?'transfer':'no-transfer')+(t.turned!==s.turned?'-and-rotate':'');
  if(op.kind==='arm'){
    const pass=m.rail.pad[op.d].stations;
    return pass&&!pass.includes(s.p)?'unauthorized':t.arm===s.arm?'rail-end':s.grip?'coupled':'decoupled';
  }
  if(op.kind==='latch')return s.grip?s.arm===m.rail.berth?'repeat-at-berth':'repeat-after-travel':t.grip?'attach':'unreachable';
}
function measure(m,b,c,n,credit,bid){
  if(!alternatives.has(c))return {source:bid.law};
  const op=alternatives.get(c),z=forecast(m,m.s,op),t=z.s;
  const v=readScene(m,n.rows,t.p);
  const affected=op.kind==='phase'?m.controllers[op.i].affected:[];
  const slots=[...z.view.codes.keys()].filter(p=>p!==t.p);
  const expected=[t.p,z.fell,affected.filter(q=>z.view.walk.has(q)),slots.map(q=>z.view.codes.get(q)),
    ...(m.rail?[t.arm,t.grip,t.cargo,t.turned]:[])];
  const film=n.film??[];
  const loss=film.some(r=>!square(m,r,m.s.p).includes(m.actor))&&v.actor===m.s.p;
  const actual=[v.actor,loss,affected.filter(q=>v.walk.has(q)),slots.map(q=>v.codes.get(q)),
    ...(m.rail?[v.device?.arm,v.device?.held,v.platform?.node,v.platform?.turned]:[])];
  return {op,kind:classify(m,op,z),images:film.length,expected,actual,
    ok:!credit&&same(actual,expected),sameRaster:same(b.rows.slice(0,-1),n.rows.slice(0,-1))};
}
const out=await intervene(code,CoupledSupports,vary,measure);
if(file)save(file,out);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.kind)))console.log(k,a.length,a.filter(t=>!t.ok).length);
