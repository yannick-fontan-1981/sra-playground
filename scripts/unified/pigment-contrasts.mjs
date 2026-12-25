import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {FilteredPainting} from '../../src/gsa/filtered-painting.mjs';
import {pigmentState,centre,applyInk,changed,solved,scopes} from '../../src/gsa/pigment-graph.mjs';
import {click} from '../../src/gsa/law-program.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';

const [code,file]=process.argv.slice(2);
class Direct extends FilteredPainting{
  constructor(k){super(k,{borrow:false})}
}
function* alternatives(m){
  const seen=new Set();
  for(const [seed,t] of m.regions.entries()){
    if(m.s.ink===m.s.values[seed])continue;
    const ids=scopes.map(rule=>changed(m.s,applyInk(m,m.s,{seed},rule)).join());
    if(seen.has(ids.join('/')))continue;
    seen.add(ids.join('/'));
    if(new Set(ids).size>1||m.cursor===0||t.kind==='preserve'&&!seen.has('preserve')){
      yield click(m.point(centre(t)));
      if(t.kind==='preserve')seen.add('preserve');
    }
  }
}
function analyze(m,b,c,next,credit){
  const {x,y}=c.data,seed=m.index[y][x];
  const op=seed<0?{select:b.rows[y][x]}:{seed};
  const v=credit?undefined:pigmentState(m,board(m,next.rows));
  const outcomes=scopes.map(rule=>{
    const z=applyInk(m,m.s,op,rule);
    const agrees=credit===solved(m,z)&&(!v||v.ink===z.ink&&v.values.join()===z.values.join());
    return {rule,anticipated:changed(m.s,z),agrees:credit||v?agrees:null};
  });
  return {op,under:m.s,observed:v&&changed(m.s,v),outcomes};
}
const direct=await intervene(code,Direct,()=>[],analyze);
const out=await intervene(code,FilteredPainting,alternatives,analyze);
save(file,{...out,direct:direct.path});
const tally=a=>Object.values(Object.groupBy(a,t=>t.l)).map(v=>v.length);
console.log(tally(direct.path),tally(out.path),out.trials.length,out.undo,out.rebuilt);
for(const a of [out.path,out.trials])
  console.log(scopes.map((rule,i)=>[rule,a.filter(t=>t.outcomes[i].agrees===false).length,
    a.filter(t=>t.outcomes[i].agrees==null).length]));
