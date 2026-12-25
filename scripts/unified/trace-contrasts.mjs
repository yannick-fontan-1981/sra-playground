import {save} from './harness.mjs';
import {intervene} from './intervene.mjs';
import {ContourTransfer} from '../../src/gsa/contour-transfer.mjs';
import {act} from '../../src/gsa/law-program.mjs';
import {focusPoint,lines,marker} from '../../src/gsa/trace-field.mjs';
import {geometry,contacts} from '../../src/gsa/trace-mechanics.mjs';
import {display} from '../../src/gsa/trace-observe.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';
import {fulfilled,outcomes} from '../../src/gsa/trace-cover.mjs';

const [code,file]=process.argv.slice(2);
const tests=new WeakMap(),asked=new WeakMap();
function vary(m,b,bid){
  const out=[],used=asked.get(m)??new Set();
  asked.set(m,used);
  const i=m.s.focus,a=m.s.parts[i];
  for(const d of [1,2,3,4]){
    const op=act(m.axes[d-1]);
    if(op.action_ref===bid.command.action_ref)continue;
    const b=geometry(m,a,d),sources=contacts(m,b),inside=contacts(m,b,1);
    const dye=sources.map(t=>t.colour);
    const clipped=lines(b).some(([x,y,u,v])=>Math.min(x,u)<0||Math.max(x,u)>=m.w||Math.min(y,v)<0||Math.max(y,v)>=m.h);
    const kind=sources.length>1?'compete':sources.length?inside.length?'core':'rim':
      a===b?'held':a.w!==b.w?'reshape':
      b.kind==='cross'&&(b.x-b.col!==a.x-a.col||b.y-b.row!==a.y-a.row)?'slide':
      clipped?'cropped':'rigid';
    const key=[a.kind,kind,kind==='rigid'||kind==='cropped'?'':d,
      kind==='compete'?dye.includes(a.ink):''].join('/');
    if(used.has(key))continue;
    const hypotheses=outcomes(m,a,d);
    const allowed=hypotheses.length?hypotheses.map(z=>z.ink):[a.ink];
    const hue=allowed[0];
    const t={...m.s,parts:m.s.parts.with(i,{...b,ink:hue})};
    if(fulfilled(m,t))continue;
    used.add(key);
    tests.set(op,{d,kind,a,t,i,dye,allowed});
    out.push(op);
  }
  return out;
}
function measure(m,b,op,n,credit,bid){
  if(!tests.has(op))return {law:bid.law,forecast:bid.forecast};
  const {d,kind,a,t,i,dye,allowed}=tests.get(op);
  const g=board(m,n.rows),p=marker(m,g);
  const z=display(m,t,g),goal=t.parts[i],expected=focusPoint(goal,m.reverse);
  const ok=!!z&&!credit&&(!p||p.join()===expected.join())&&z.colours.length===1&&allowed.includes(z.colours[0]);
  return {d,kind,fromBody:a,expectedBody:goal,dye,exposed:z,point:p,expected,ok,allowed,ambiguity:allowed.length>1};
}
const out=await intervene(code,ContourTransfer,vary,measure);
if(file)save(file,out);
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.kind)))console.log(k,a.length,a.filter(t=>!t.ok).length);
