import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {SeriesStrategy,predictTurn,inspectTurn,turnQuestions} from '../../src/gsa/series-strategy.mjs';
import {centre,square} from '../../src/gsa/line-series.mjs';
import {act,click} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
function* alternatives(m,b,chosen){
  const {i,p}=chosen.evidence;
  for(const [k]of m.boards.entries()){
    for(let q=0;q<m.n*m.n;q++)if(i===k||q===p||!m.history.length)yield click(centre(m,k,q));
  }
  const [x,y]=square(m,i,p);
  for(const u of [x-1,x,x+m.size-1,x+m.size])
    for(const v of [y-1,y,y+m.size-1,y+m.size])
      yield click(m.point([u,v]));
  if(m.history.length)yield act(7);
}
function analyze(m,b,c,a,w){
  const z=predictTurn(m,c),v=inspectTurn(m,c,a,w);
  const facts=turnQuestions(m,z).map(q=>{
    const actual=q.read(v,a,w);
    return {name:q.relation,expected:q.expect,actual,match:actual==null?null:q.compare?
      q.compare(actual,q.expect):JSON.stringify(actual)===JSON.stringify(q.expect)};
  });
  const reply=z.replies?.find(t=>t.reply===v?.choice);
  return {kind:z.kind,result:reply?.result,first:v?.first,reply:v?.choice,facts};
}
const out=await intervene(code,SeriesStrategy,alternatives,analyze);
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  console.log(a.length,Object.fromEntries(Object.entries(Object.groupBy(a,t=>t.result??t.kind)).map(([k,u])=>[k,u.length])));
  const facts=a.flatMap(t=>t.facts);
  for(const f of [false,true]){
    const q=facts.filter(t=>t.name.startsWith('hypothesis-')===f);
    console.log(f,q.length,q.filter(t=>t.match===false).length,q.filter(t=>t.match==null).length);
  }
}
