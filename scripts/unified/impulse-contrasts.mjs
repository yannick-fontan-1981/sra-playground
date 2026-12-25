import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {TransportRelay,operate} from '../../src/gsa/transport-relay.mjs';
import {dirs,readClocks} from '../../src/gsa/fitted-bodies.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';
import {pulses,complete,evolve} from '../../src/gsa/impulse-dynamics.mjs';
import {sight,badge,positions} from '../../src/gsa/impulse-experiments.mjs';

const [code,file]=process.argv.slice(2);
const alternatives=new WeakMap();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const missing=[];
function vary(m,b,bid){
  if(!m.plan)return [];
  const out=[];
  for(const op of [...dirs,...m.parts.map(t=>t.idx+5)]){
    const c=operate(m,m.s,op);
    if(same(c,bid.command))continue;
    const z=op>=5&&!m.drivers.includes(op-5)?{s:m.s,manual:'indirect-only',automatic:[]}:evolve(m,m.s,op);
    if(!z){
      missing.push({before:m.s,op,ref:b.o.frame_hash});
      continue;
    }
    if(complete(m,z.s))continue;
    const j=z.loaded;
    const kind=op>=5?m.parts[op-5].kind+'-click':z.manual==='transmit'?
      (z.s.p[j]===m.s.p[j]?'jammed':'transmit')+'-'+m.parts[j].kind:z.manual;
    const pulse=z.automatic?.length?(z.automatic.some(q=>q.j>=0)?'push':'empty'):'none';
    alternatives.set(c,{op,z,kind,pulse});
    out.push(c);
  }
  return out;
}
function measure(m,b,c,n,credit,bid){
  if(!alternatives.has(c))return {source:bid.evidence,forecast:bid.forecast};
  const {op,z,kind,pulse}=alternatives.get(c),t=z.s;
  const g=board(m,n.rows),v=sight(m,g);
  const groups=['drivers','loads','pumps'];
  const expected=[...groups.map(k=>positions(m,t,m[k])),[t.focus],pulses(m,t)];
  const actual=[...groups.map(k=>v[k]),badge(m,g,t),readClocks(m,g,t).map(k=>k?.tick)];
  return {op,kind,pulse,images:n.film?.length,expected,actual,ok:!credit&&same(actual,expected)};
}
const out=await intervene(code,TransportRelay,vary,measure);
out.unresolved=missing;
if(file)save(file,out);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt,'unresolved',missing.length);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.kind)))console.log(k,a.length,a.filter(t=>!t.ok).length);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.pulse)))console.log(k,a.length,a.filter(t=>!t.ok).length);
