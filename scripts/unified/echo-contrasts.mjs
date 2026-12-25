import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {RecordedService} from '../../src/gsa/recorded-service.mjs';
import {jointTick} from '../../src/gsa/joint-tick.mjs';
import {readClock,clockQuestions} from '../../src/gsa/echo-projection.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
const [code,file]=process.argv.slice(2);
const alternatives=m=>m.axes.concat(5).map(d=>act(d));
function analyze(m,b,c,a,w){
  const e=jointTick(m.g,m.state,numberOf(c)),q=clockQuestions(m,e),o=readClock(m,a,w,e.d===5);
  return {tick:m.state.tick,kind:e.kind,phase:m.state.histories.length,
    overlap:e.s.echoes.length-new Set(e.s.echoes.filter(k=>k!==e.s.p)).size,
    flipped:m.state.bits^e.s.bits,via:e.jumps,pulses:e.pulses,
    facts:q.map(t=>{
      const actual=t.read(o,a,w);
      return {name:t.relation,expected:t.expect,actual,match:actual==null?null:
        t.compare?t.compare(actual,t.expect):JSON.stringify(actual)===JSON.stringify(t.expect)};
    })};
}
const out=await intervene(code,RecordedService,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const tests=a.flatMap(t=>t.facts);
  console.log(a.length,Object.fromEntries(Object.entries(Object.groupBy(a,t=>t.kind)).map(([k,v])=>[k,v.length])),
    a.filter(t=>t.overlap).length,a.flatMap(t=>t.via??[]).length,tests.length,
    tests.filter(t=>t.match===null).length,tests.filter(t=>t.match===false).length);
}
