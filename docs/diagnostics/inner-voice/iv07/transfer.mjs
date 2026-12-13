// Host and independent predictor communicate only via explicit public JSON.
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {same} from './model.mjs';
import {induce} from './effect.mjs';
const file=n=>new URL(n,import.meta.url);
const read=n=>JSON.parse(readFileSync(file(n)));
function roles(grid){
  const count=new Map(),parts=[],seen=new Set();
  for(const v of grid.flat())count.set(v,(count.get(v)??0)+1);
  const [[background]]=Array.from(count).sort((a,b)=>b[1]-a[1]);
  for(const [y,row] of grid.entries())for(const [x,v] of row.entries()){
    if(v===background||seen.has([x,y].join()))continue;
    const pixels=[[x,y]];
    seen.add([x,y].join());
    for(const [u,w] of pixels)for(const [i,j] of [[u+1,w],[u-1,w],[u,w+1],[u,w-1]]){
      if(grid[j]?.[i]!==v||seen.has([i,j].join()))continue;
      seen.add([i,j].join());pixels.push([i,j]);
    }
    const a=Math.min(...pixels.map(p=>p[0])),b=Math.min(...pixels.map(p=>p[1]));
    parts.push({anchor:[a,b],color:v,shape:pixels.map(([i,j])=>[i-a,j-b]).sort()});
  }
  parts.sort((a,b)=>a.shape.length-b.shape.length);
  if(parts.length!==2||parts[0].shape.length===parts[1].shape.length||parts[0].color===parts[1].color)return;
  return parts;
}
export function decide({history,view,offers,need},rule){
  const now=roles(view);
  if(!now)return null;
  if(!rule)return offers[0];
  const assigned=new Map();
  for(const {before,after,command} of history){
    const src=roles(before),dst=roles(after);
    if(![src,dst].every(r=>r&&r.every((p,i)=>p.color===now[i].color&&same(p.shape,now[i].shape))))return null;
    const exchange=same(dst[0].anchor,src[1].anchor)&&same(dst[1].anchor,src[0].anchor);
    const keep=same(dst[1].anchor,src[1].anchor);
    if(!exchange&&!keep||assigned.has(command)&&assigned.get(command)!==exchange)return null;
    assigned.set(command,exchange);
  }
  if(rule.relation!=='transpose'||rule.actor!=='destination'||rule.motif!=='origin')return null;
  const fits=offers.filter(cmd=>assigned.has(cmd)&&same(now[assigned.get(cmd)?0:1].anchor,need));
  return fits.length===1?fits[0]:null;
}
if(process.argv[2]==='worker'){
  const {rule,publicCases}=JSON.parse(readFileSync(0));
  const start=performance.now(),answers=publicCases.map(x=>decide(x,rule));
  const ms=performance.now()-start;
  assert.ok(ms<2000);
  console.log(JSON.stringify({answers,ms}));
}else{
  const bytes=readFileSync(file('reserve.json'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'dafd7375b72d973da3dac59c03caf9b11c4299dc3267e14cbc50d7814f47197d');
  const cases=JSON.parse(bytes);
  const publicCases=cases.map(({history,view,offers,need})=>({history,view,offers,need}));
  const role=read('role.json'),row=read('passive.json').points.find(r=>induce(r)&&!r.matched);
  assert.deepEqual(induce(row),role);
  const results=[];
  for(const mode of ['base','observe','learned','position','glyph','outside','episode','restore','mute','rollback']){
    const rule=['base','rollback','episode'].includes(mode)?null:induce(row,mode);
    const worker=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'worker'],{
      input:JSON.stringify({publicCases,rule}),maxBuffer:2**22});
    assert.equal(worker.status,0,worker.stderr.toString());
    const {answers,ms}=JSON.parse(worker.stdout);
    const details=cases.map(({id,universe,expected,offers,outcomes,need,view},i)=>{
      const prediction=answers[i],choice=mode==='observe'?results[0].details[i].choice:prediction;
      const result=choice===null?null:roles(outcomes[choice]);
      const met=result?same(result[1].anchor,need):null;
      return {id,universe,prediction,choice,expected,correct:choice===expected,met,
        change:results.length?choice!==results[0].details[i].choice:false};
    });
    const score=Object.fromEntries([...new Set(cases.map(x=>x.universe))].map(key=>{
      const rows=details.filter(r=>r.universe===key),count=f=>rows.filter(f).length;
      return [key,{total:rows.length,predicted:count(r=>r.prediction===r.expected),correct:count(r=>r.correct),
        changed:count(r=>r.change&&r.choice!==null),withheld:count(r=>r.choice===null),met:count(r=>r.met===true)}];
    }));
    results.push({mode,score,details});
    console.log(mode,ms.toFixed(1),JSON.stringify(score));
  }
  const twins=cases.flatMap((x,i)=>cases.slice(i+1).filter(y=>x.universe===y.universe&&x.expected!==null&&y.expected!==null&&x.expected!==y.expected
    &&same([x.view,x.need,x.offers,x.history.length],[y.view,y.need,y.offers,y.history.length])).map(y=>[x.id,y.id]));
  const report={twins,results};
  if(process.argv[2]==='--record')writeFileSync(file('transfer.json'),JSON.stringify(report)+'\n');
  else assert.deepEqual(read('transfer.json'),report);
}
