import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {AccretingFlow,trace,silhouette,refocus} from '../../src/gsa/accreting-flow.mjs';
import {diffuse,move} from '../../src/gsa/flow-network.mjs';
import {sample} from '../../src/gsa/flow-field.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';

const [code,file]=process.argv.slice(2);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function* alternatives(m,b,t){
  // At an intermediate setting, choose to release before the
  // remaining adjustments. At a planned firing, change the support.
  if(numberOf(t.command)!==5)yield act(5);
  else if(!m.chosen.sample)for(const d of m.axes)yield act(d);
}
function analyze(m,b,c,next,credit,t){
  const same=eq(c,t.command),id=numberOf(c),r=id===5?diffuse(m,m.s,true):undefined;
  if(r?.unsupported.length)return {excluded:r.unsupported};
  const s=same?move(m,m.s,m.chosen):id===5?m.s:move(m,m.s,{d:m.axes.indexOf(id)+1});
  const v=credit?[]:sample(m,board(m,next.rows)),expected=silhouette(m,s);
  const after=credit?undefined:{active:v.flatMap((x,i)=>x===m.selected?[i]:[]),
    union:v.flatMap((x,i)=>x!==m.fixed[i]?[i]:[])};
  const match=credit?undefined:eq(expected,after);
  if(!r)return {match};
  const film=trace(m,next.film,r.snapshots.length);
  const test={growth:eq(r.snapshots.map(t=>t.newCells),film?.growth),
    capture:eq(r.snapshots.map(t=>t.caught),film?.capture),credit:r.won===credit};
  const focus=credit?[]:refocus(m,s,after);
  return {match,trace:test,focus,positions:!credit&&eq(expected.union,after.union),settings:m.s,flow:r,film};
}
const out=await intervene(code,AccretingFlow,alternatives,analyze);
save(file,out);
console.log(out.trials.length,out.undo,out.rebuilt);
for(const v of [out.trials,out.path]){
  const live=v.filter(t=>t.trace);
  console.log({n:v.length,unsupported:v.filter(t=>t.excluded).length,fixedFocusRefuted:v.filter(t=>t.match===false).length,
    retained:live.filter(t=>t.positions).length,unique:live.filter(t=>t.focus.length===1).length,
    releases:live.length,credit:live.filter(t=>t.trace.credit).length,growth:live.filter(t=>t.trace.growth).length,
    capture:live.filter(t=>t.trace.capture).length});
}
