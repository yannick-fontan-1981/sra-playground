// Controlled, time-varying public sampling. Scales and point transforms
// belong to this evaluator only. The pilot receives other families' usual
// widths and heights, and the entire visible frame at each decision.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync,readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { play } from '../hid/transfer-run.mjs';
import { dispatcher } from '../hid/native.mjs';
import { project } from '../hid/strategy-views.mjs';
import { digest,evidence,game,read,save,sum,baseline,totals } from './harness.mjs';
import { checked } from './campaign.mjs';
import { replay } from './replay.mjs';
import { environment,inputs,inspect,select,balanced,pathFor } from './panel.mjs';
import { forPilot } from './registry.mjs';
import { treatment } from './restrict.mjs';
import { training } from './apertures.mjs';

const file=fileURLToPath(import.meta.url);
export function stretch(frame,index){
  const w=frame[0].length,h=frame.length;
  const [width,height]=[[2*w,3*h],[3*w+1,h+Math.ceil(h/2)],[w+Math.ceil(w/3),2*h+1]][index%3];
  const rows=Array.from({length:height},(_,y)=>{
    const line=frame[Math.floor(y*h/height)];
    return Array.from({length:width},(_,x)=>line[Math.floor(x*w/width)]);
  });
  const point=({x,y})=>{
    assert(Number.isSafeInteger(x)&&x>=0&&x<width);
    assert(Number.isSafeInteger(y)&&y>=0&&y<height);
    return {x:Math.floor(x*w/width),y:Math.floor(y*h/height)};
  };
  return {rows,point,extent:{width,height}};
}
function monitor(){
  let current;
  const displays=[],commands=[];
  return {displays,commands,
    observe(packet){
      const t=current=stretch(packet.frame,displays.length);
      displays.push({from:t.extent,to:{width:packet.frame[0].length,height:packet.frame.length},
        visible:digest(t.rows),decoded:digest(packet.frame)});
      return {...packet,frame:t.rows};
    },
    physical(req){
      assert(current);
      const {point}=current;
      current=undefined;
      commands.push(req.actionId===6?req.data:null);
      return req.actionId===6?{...req,data:point(req.data)}:req;
    },
  };
}
function signature(){
  const source=path=>digest(readFileSync(path,'utf8').replaceAll('\r\n','\n'));
  return {...inputs(),calibration:digest(read(evidence+'U59i-apertures.json')),
    driver:source(file),sampling:source('scripts/unified/apertures.mjs')};
}
async function worker(root,manifest,codes){
  environment();
  const {policy,view}=manifest;
  assert(['native','combined'].includes(view));
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=policy;
  for(const code of codes){
    const path=pathFor(root,policy,view,code);
    if(existsSync(path)){
      const packet=read(path);
      inspect(packet,manifest);
      for(const [k,v]of Object.entries(manifest))assert.deepEqual(packet.receipt[k],v);
      console.log('checked',code);
      continue;
    }
    const {levels,group,fold,budgets}=game.get(code);
    const {seed}=baseline.find(r=>r.code===code);
    const samples=training(code);
    const table=await forPilot(treatment(policy),code);
    const raw=dispatcher(seed),lens=monitor();
    const device=view==='native'?raw:project(raw,view);
    const result=await play({code,levels,group},fold,budgets,lens,[],table,device,seed,samples);
    assert.deepEqual(result.observations,lens.displays);
    assert.equal(result.observations.length,result.steps.length+1);
    assert.equal(digest(table),result.separation.digest);
    const receipt=JSON.parse(JSON.stringify({...result,...manifest,commands:lens.commands,
      lattice:digest(samples),memoryDigest:digest([]),donors:0}));
    const packet={receipt,sha256:digest(receipt)};
    const r=inspect(packet,manifest);
    save(path,packet);
    console.log(view,policy,code,r.won+'/'+levels,r.steps.length,r.ms+'ms');
  }
}
async function run(root,policy,view,set,n){
  const version=signature();
  const manifest={...version,policy,view};
  assert(Number.isInteger(n)&&n>0&&n<=12);
  const bins=balanced(select(set),n);
  const results=await Promise.all(bins.map(list=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[file,'--worker',root,JSON.stringify(manifest),list.join(',')],
      {stdio:['ignore','inherit','inherit'],windowsHide:true});
    child.once('error',reject);
    child.once('exit',resolve);
  })));
  assert(results.every(n=>n===0));
  assert.deepEqual(signature(),version);
}
async function report(label,reference,set,root){
  const panel=checked(reference),{view,policy}=panel;
  const key=evidence+label;
  const codes=select(set);
  const packets=root?codes.map(c=>read(pathFor(root,policy,view,c))):read(key+'.json.gz');
  assert.equal(packets.length,codes.length);
  const records=[],rows=[];
  const origin=packets[0].receipt;
  for(const [i,p]of packets.entries()){
    const row=inspect(p),{observations,commands,lattice}=p.receipt;
    for(const k of ['source','fingerprint','node','driver','calibration','sampling'])
      assert.equal(p.receipt[k],origin[k]);
    assert.deepEqual([row.code,row.policy,row.view],[codes[i],policy,view]);
    assert.equal(lattice,digest(training(row.code)));
    assert.equal(commands.length,row.steps.length);
    assert.equal(observations.length,commands.length+1);
    const ref=panel.rows.find(r=>r.code===row.code);
    assert.deepEqual(row.separation,ref.separation);
    const lens=monitor();
    const proof=await replay(row,(b,a,j,s)=>{
      if(!j)lens.observe(b);
      const req=lens.physical({actionId:s.action,...(commands[j]?{data:commands[j]}:{})});
      assert.deepEqual(req.data,s.point);
      lens.observe(a);
    });
    assert.deepEqual(observations,lens.displays);
    const {code,won,ms,cpuUs}=row;
    records.push({code,won,ms,cpuUs,gestures:proof.count,observations:observations.length,
      points:commands.filter(Boolean).length,proof,display:digest(observations),lattice,
      sameJournal:ref.audit===row.audit,sameHistory:ref.hash===row.hash,
      samePath:ref.physical===proof.physical,delta:row.won-ref.won});
    rows.push(row);
  }
  const {source,fingerprint,node,driver,calibration,sampling}=origin;
  const count=k=>sum(records,r=>+r[k]);
  const summary={source,fingerprint,node,driver,calibration,sampling,reference,view,policy,set,
    totals:totals(rows),cpuMs:Math.round(count('cpuUs')/1000),points:count('points'),
    displays:count('observations'),sameJournal:count('sameJournal'),sameHistory:count('sameHistory'),
    samePath:count('samePath'),changed:records.filter(t=>t.delta).map(t=>t.code)};
  const full={summary,records};
  if(root){save(key+'.json',full);save(key+'.json.gz',packets)}
  assert.deepEqual(read(key+'.json'),full);
  console.log(summary);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [cmd,a,b,c,d,n]=process.argv.slice(2);
  if(cmd==='--worker')await worker(a,JSON.parse(b),select(c));
  else if(cmd==='--run')await run(a,b,c,d,Number(n));
  else if(cmd==='--write'||cmd==='--verify')await report(a,b,c,cmd==='--write'?d:undefined);
  else throw Error('Use --run, --write or --verify');
}
