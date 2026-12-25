import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {RankedExchange} from '../../src/gsa/ranked-exchange.mjs';
import {exposed,exchange} from '../../src/gsa/exchange-waves.mjs';
import {outcomes,scopedQuestions,receipt} from '../../src/gsa/exchange-observations.mjs';
import {act,click,licensed} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* alternatives(m,b,chosen){
  const {carriers,s}=m.chart,r=(s-1)/2;
  // Every uncovered cell. Also hit the corner, a covered rank and a
  // stationary connector. No privileged button list from the host.
  for(const {p}of exposed(m.chart,m.s))yield click(m.point(p));
  const {i,p:[x,y]}=chosen.evidence.move;
  yield click(m.point([x+r,y-r]));
  yield click(m.point([m.s.x[i],carriers[i].y]));
  const link=m.chart.links.find(t=>[t.from,t.to].includes(i));
  if(link)yield click(m.point([link.x,(carriers[link.from].y+carriers[link.to].y)/2]));
  if(m.history.length&&licensed(b,7))yield act(7);
}
function analyze(m,b,c,a,credit){
  const possible=outcomes(m,c),v=receipt(m,a,credit);
  if(!possible.length)return {kind:'unresolved',waves:[],facts:[]};
  const facts=scopedQuestions(m,possible).map(q=>{
    const actual=q.read(v,a,credit);
    return {name:q.relation,expected:q.expect,actual,match:actual==null?null:
      (q.compare?q.compare(actual,q.expect):JSON.stringify(actual)===JSON.stringify(q.expect))};
  });
  const chosen=possible.findIndex(z=>JSON.stringify(z.trace)===JSON.stringify(v?.trace));
  const z=possible[Math.max(chosen,0)];
  const differs=field=>{
    if(!z.move)return false;
    const alt=exchange(m.chart,m.s,z.move,{[field]:true});
    return !!alt&&JSON.stringify(alt.state)!==JSON.stringify(v.last.state);
  };
  const remote=z.waves[0]?.some(({id})=>{
    const {from,to}=m.chart.links[id];
    return from!==z.move.i&&to!==z.move.i;
  });
  return {kind:z.kind,count:possible.length,chosen,waves:z.waves,move:z.move,facts,remote,
    oneHopFails:differs('oneHop'),oneWayFails:differs('forward')};
}
const out=await intervene(code,RankedExchange,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const cnt=f=>a.filter(f).length;
  const facts=a.flatMap(t=>t.facts);
  console.log(a.length,cnt(t=>t.kind==='restart'),cnt(t=>t.kind==='idle'),
    cnt(t=>t.remote),cnt(t=>t.oneHopFails),cnt(t=>t.oneWayFails),
    cnt(t=>t.waves.some(w=>w.length>1)),Math.max(...a.map(t=>t.waves.length)),
    facts.length,facts.filter(t=>t.match===null).length,facts.filter(t=>t.match===false).length);
}
