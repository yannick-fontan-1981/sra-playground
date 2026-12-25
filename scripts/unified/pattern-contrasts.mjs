import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {act,click} from '../../src/gsa/law-program.mjs';
import {DrawnControls,reading,interpret} from '../../src/gsa/drawn-controls.mjs';
import {transition,destination,arrived} from '../../src/gsa/pattern-actions.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';

const [code,file]=process.argv.slice(2);
const pose=s=>s&&[s.x,s.y,s.n,s.d];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function* alternatives(m,b,chosen){
  const op=interpret(m,chosen.command);
  if(m.s.mask){
    const i=m.pads.findIndex((p,i)=>m.s.mask&1<<i);
    yield click(m.point(m.pads[i]));
    if(!op.d&&transition(m,m.s,op).card){
      for(const p of m.pads)yield click(m.point(p));
    }
  }
  if(op.d||m.s.mask)for(const d of m.axes)yield act(d);
}
function analyze(m,b,c,next,credit){
  const op=interpret(m,c),z=transition(m,m.s,op),s=z.s;
  const before=[pose(m.s),m.s.mask,m.s.open,m.energy];
  const kind=op.d?m.s.mask?'move-before-complete':'move':
    z.card?.effect??(m.s.mask&1<<op.i?'erase':'add');
  const expected=[arrived(m,s),pose(s),s.mask,s.open,destination(m,s),s.taken!==m.s.taken];
  const v=credit?undefined:reading(m,board(m,next.rows));
  const actual=credit?[true]:[false,pose(v.a),v.mask,v.open,v.target,v.energy>m.energy];
  const match=actual.map((v,i)=>i===5&&m.energy===m.initial.length?null:same(expected[i],v));
  return {kind,before,expected,actual,match};
}
const a=await intervene(code,DrawnControls,alternatives,analyze);
save(file,a);
console.log(a.path.length,a.trials.length,a.undo,a.rebuilt);
for(const [k,v] of Object.entries(Object.groupBy(a.trials,t=>t.kind)))
  console.log(k,v.length,v[0].match.map((_,i)=>v.filter(t=>t.match[i]===false).length));
