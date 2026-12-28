// Words over randomly labelled finite systems. The forward grader
// consumes raw inputs. The planner sees compiled transitions. Neither
// is given an ordering, a spatial direction or a geometric position.
import assert from 'node:assert/strict';
import {actionTable,origins} from '../../src/gsa/factors/inverse-images.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {stream} from './transfer-networks.mjs';
import {save,read,evidence,digest} from './harness.mjs';
function task(seed,kind){
  const draw=stream(seed),size=5+draw(31),alphabet=indices(2+draw(7));
  const sites=indices(size);
  const maps=alphabet.map(()=>sites.map(i=>{
    const k=draw(10);
    return k<2?i:k===2?null:kind==='collision'?draw(Math.ceil(size/2)):draw(size);
  }));
  const word=indices(1+draw(18)).map(()=>alphabet[draw(alphabet.length)]);
  const batch=alphabet.map((k,i)=>kind==='plain'||kind==='collision'?[i]:
    [i,...indices(draw(4)).map(()=>draw(alphabet.length))]);
  const target=sites.filter(()=>draw(6)===0);
  if(!target.length)target.push(draw(size));
  const allowed=sites.filter(()=>draw(4)!==0);
  if(!allowed.length)allowed.push(draw(size));
  return {size,maps,word,batch,target,allowed};
}
function grade(t){
  const {maps,word,batch,target,allowed}=t;
  return allowed.filter(i=>{
    for(const d of word.flatMap(x=>batch[x])){
      i=maps[d][i];
      if(i==null)return false;
    }
    return target.includes(i);
  });
}
function solve(t,whole,multiple){
  const {size,maps,word,batch,target,allowed}=t;
  const transition=actionTable(size,word,(j,d)=>{
    for(const e of whole?batch[d]:[d]){
      j=maps[e][j];
      if(j==null)break;
    }
    return {end:j};
  });
  if(!multiple)for(const a of transition.values())
    a.incoming=a.incoming.map(v=>v.slice(0,1));
  const good=new Set(origins(transition,word,target).viable);
  return allowed.filter(i=>good.has(i));
}
export function grid(n=1024){
  const rows=[];
  for(const [k,kind]of ['plain','collision','batch'].entries())for(let j=0;j<n;j++){
    const seed=5720514+j+n*k;
    const t=task(seed,kind),actual=grade(t);
    const answers=[[false,false],[true,false],[false,true],[true,true]].map(([a,b])=>solve(t,a,b));
    assert.deepEqual(answers.at(-1),actual);
    const arm=answers.map(a=>({exact:JSON.stringify(a)===JSON.stringify(actual),
      found:!!a.length&&actual.includes(a[0]),falsePositive:!!a.length&&!actual.includes(a[0])}));
    rows.push({kind,seed,possible:actual.length,arm});
  }
  const report={n,proof:digest(rows),groups:{}};
  for(const [k,group] of Object.entries(Object.groupBy(rows,t=>t.kind))){
    const score=field=>indices(4).map(i=>group.filter(t=>t.arm[i][field]).length);
    const solved=score('found');
    report.groups[k]={n:group.length,possible:group.filter(t=>t.possible).length,
      exact:score('exact'),solved,falsePositive:score('falsePositive'),
      interaction:solved[3]-solved[2]-solved[1]+solved[0],
      exclusive:group.filter(t=>t.arm[3].found&&t.arm.slice(0,3).every(a=>!a.found)).length};
  }
  return report;
}
if(import.meta.main){
  const path=evidence+'U212f-words.json',report=grid();
  if(process.argv[2]==='--write')save(path,report);
  else assert.deepEqual(report,read(path));
  console.log(JSON.stringify(report.groups));
}
