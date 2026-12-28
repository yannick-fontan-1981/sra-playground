import {execute,reader} from '../../src/gsa/observer-program.mjs';
import {survey} from './observation-challenge.mjs';
import {init} from './observations.mjs';
import {save} from './principles.mjs';
import M64 from '../../docs/meta/M64.json' with {type:'json'};
import M60 from '../../docs/meta/M60.json' with {type:'json'};
import assert from 'node:assert/strict';

// Transform only the sensor inputs. The environments and judge are not
// modified, so this establishes invariance of readings, not new task wins.
const turn=['','ACTION4','ACTION3','ACTION1','ACTION2'];
function rotate({h,side,rows,before}){
  const matrix=a=>a[0].map((_,x)=>a.map(row=>row[x]).reverse());
  return {rows:matrix(rows),before:matrix(before),side:turn[+side.at(-1)],
    h:{...h,command:turn[+h.command.at(-1)],dest:[rows.length-1-h.dest[1],h.dest[0]]}};
}
const program=M64.search.simple.program;
const rows=[];
for(const t of M60.rows){
  const {detail}=await survey(t,init,c=>{
    const read=context=>execute(program,reader(context));
    const raw=read(c);
    const rename=grid=>grid.map(row=>row.map(v=>101-v));
    const renamed=read({...c,rows:rename(c.rows),before:rename(c.before)});
    const rotated=read(rotate(c));
    const current=read({...c,before:undefined});
    assert.deepEqual(renamed,raw);
    assert.deepEqual(rotated,raw);
    assert.deepEqual(current,raw);
    const swapped=execute(program,(time,i)=>reader(c)(time,i===3?4:i===4?3:i));
    assert.deepEqual(swapped,raw);
    return {source:t.source,value:raw.trace[0].value,renamed:renamed.trace[0].value,
      rotated:rotated.trace[0].value,current:current.trace[0].value,swapped:swapped.trace[0].value};
  });
  rows.push(detail);
}
console.log(rows.length,'readings per control');
save('M67',{rows});
