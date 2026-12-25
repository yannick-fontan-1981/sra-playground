import {intervene} from './intervene.mjs';
import {save} from './harness.mjs';
import {JointOrbits,study,candidatesFor} from '../../src/gsa/joint-orbits.mjs';
import {click} from '../../src/gsa/law-program.mjs';
import {completed,seeArrangement} from '../../src/gsa/marked-orbits.mjs';
const [code,file]=process.argv.slice(2);
const alternatives=m=>m.controls.map(t=>click(t.point));
function analyze(m,b,c,a,w){
  const control=m.controls.find(t=>t.point[0]===c.data.x&&t.point[1]===c.data.y);
  const q=study(m,control),o=seeArrangement(m,w?a.film[0]:a.rows),v=m.values;
  const {direct,candidates}=candidatesFor(m,v,o.values);
  return {control:control.id,learned:m.models.has(control.id),before:v,after:o.values,
    direct,candidates,marks:[...m.field.targets],satisfied:completed(m.field,o.values),
    facts:q.map(t=>{
      const actual=w&&!t.onCredit?undefined:t.read(o,a,w);
      return {name:t.relation,expected:t.expect,actual,match:actual==null?null:
        t.compare?t.compare(actual,t.expect):JSON.stringify(actual)===JSON.stringify(t.expect)};
    })};
}
const out=await intervene(code,JointOrbits,alternatives,analyze);
// Fit on prior public situations only. A second press at the same
// arrangement is not another transfer and cannot break a tie.
out.reuse=[];
const ordered=out.path.concat(out.trials).sort((a,b)=>a.turn-b.turn);
for(const rows of Object.values(Object.groupBy(ordered,t=>t.l+'/'+t.control))){
  const inputs=new Set();
  let kept,distinct=0,covered=0,unanimous=0,witness;
  const tests=[];
  for(const t of rows){
    const state=t.before.join();
    if(inputs.has(state))continue;
    inputs.add(state);distinct++;
    if(!kept){kept=t.candidates;continue}
    const guesses=new Set(kept.map(p=>p.map(j=>t.before[j]).join()));
    const successful=guesses.has(t.after.join());
    tests.push({turn:t.turn,possible:guesses.size,successful});
    covered+=Number(successful);
    unanimous+=Number(successful&&guesses.size===1);
    if(guesses.size>1&&!witness)witness={turn:t.turn,possibilities:guesses.size};
    kept=kept.filter(p=>p.every((j,i)=>t.before[j]===t.after[i]));
  }
  out.reuse.push({l:rows[0].l,control:rows[0].control,distinct,covered,unanimous,kept,witness,tests});
}
save(file,out);
console.log(out.undo,out.rebuilt);
for(const a of [out.path,out.trials]){
  const tests=a.flatMap(t=>t.facts);
  console.log(a.length,a.filter(t=>t.learned).length,a.filter(t=>t.credit!==t.satisfied).length,
    a.filter(t=>!t.candidates.length).length,tests.length,tests.filter(t=>t.match===null).length,
    tests.filter(t=>t.match===false).length);
}
