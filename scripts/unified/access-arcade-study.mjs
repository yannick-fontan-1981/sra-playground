// Two independent runs through the public protocol, one fresh process
// per arm and pass. Only the examiner is allowed to see the law.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {sha} from './continuing-draw.mjs';
import {apparatus} from './access-arcade.mjs';
import {exact} from './access-arcade-examiner.mjs';
import {demo,draw,tasks} from './access-arcade-draw.mjs';
import {save,read} from './harness.mjs';

const answer=m=>{if(m.error)throw Error(m.error);return m.data};
async function launch(){
  const start=performance.now();
  const child=fork(new URL('./access-arcade-reader.mjs',import.meta.url),[],{
    windowsHide:true,execArgv:['--max-old-space-size=1200'],stdio:['ignore','ignore','inherit','ipc']
  });
  const close=once(child,'exit');
  let waiting=null,dead=false;
  function next(op,body=null){
    assert(!waiting&&!dead);
    const pending=new Promise((resolve,reject)=>{waiting={resolve,reject}});
    if(op)child.send({op,body});
    return pending.then(answer);
  }
  child.on('message',m=>{
    assert(waiting);const {resolve}=waiting;waiting=null;
    resolve(m);
  });
  child.once('exit',code=>{
    dead=true;
    if(waiting)waiting.reject(Error('consumer exited '+code));
  });
  child.once('error',err=>{if(waiting)waiting.reject(err)});
  const open=await next();
  async function stop(){
    if(child.connected)child.disconnect();
    const [exit]=await close;
    assert.equal(exit,0);
  }
  return {open:{...open,startup:performance.now()-start},stop,next};
}


const settings=(access={},other={})=>({roles:{mode:'both'},variation:{obligations:true},
  access:{feasible:true,selective:true,...access},...other});
export const arms={
  model:settings(),direct:settings({},{direct:true}),prior:settings({anticipate:true}),
  reactive:settings({reopen:false}),plain:settings({feasible:false,selective:false}),
  full:settings({selective:false}),ignored:settings({monitor:true}),first:settings({},{policy:'first'}),
  unscreened:settings({feasible:false}),noassociation:settings({infer:false}),parts:settings({parts:false}),
  proactive:settings({reopen:false,anticipate:true})
};
export const armNames=Object.keys(arms);

const ordinary={apparatus,exact};
export async function run(spec,worker,physics=ordinary){
  const {next}=worker;
  const s=physics.apparatus(spec),steps=[],events=[],times=[];
  const cold=await next('begin');
  let state=s.observation(),stopped;
  const first=sha(state);
  for(;;){
    const {ms:before,...d}=await next('request',state);
    assert.equal(d.view,sha(state));
    if(!d.command){
      times.push(before);events.push(d);stopped='abstain';break;
    }
    steps.push(d.command);
    const answer=s.move(d.command);
    const {ms:after,...fee}=await next('response',answer);
    times.push(before+after);events.push({...d,...fee});
    if(answer.credit){stopped='credit';break}
    if(steps.length===spec.budget){stopped='budget';break}
    state={frame:answer.frame,menu:answer.menu,remaining:spec.budget-steps.length};
  }
  const end=await next('end');
  const result=s.report();
  assert.deepEqual(result,physics.exact(spec).check(steps));
  const hash=sha({first,events,steps,result,stopped,initial:cold.stamp});
  return {first,events,steps,result,stopped,hash,initial:cold.stamp,load:cold.ms,times,end};
}
async function repeat(name,series,old,policies,physics){
  const worker=await launch();
  try{
    assert.equal(await worker.next('bind',policies[name]),sha(policies[name]));
    const rows=[];
    for(const [j,{spec,index,family,law,view}]of series.entries()){
      const row=await run(spec,worker,physics);
      if(old){
        assert.equal(row.hash,old.rows[j].hash);
        rows.push({hash:row.hash,load:row.load,times:row.times,end:row.end});
      }else rows.push({index,family,law,view,...row});
    }
    return {start:worker.open,rows};
  }finally{await worker.stop()}
}
export async function study(bases,names=armNames,workers=3,policies=arms,physics=ordinary){
  const series=(physics.tasks??tasks)(bases);
  const runs={},start=performance.now();
  const queue=names.slice();
  await Promise.all(Array.from({length:workers},async()=>{
    for(;;){
      const name=queue.shift();
      if(!name)return;
      const first=await repeat(name,series,null,policies,physics);
      const replay=await repeat(name,series,first,policies,physics);
      assert.deepEqual(first.start.receipt,replay.start.receipt);
      runs[name]={...first,replay};
      const rows=first.rows;
      console.log(name,rows.length,rows.filter(t=>t.result.credit).length,rows.reduce((s,t)=>s+t.steps.length,0));
    }
  }));
  return {elapsed:performance.now()-start,runs};
}
function freeze(){
  const git=args=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git(['status','--porcelain','--untracked-files=all']),'');
  const revision=git(['rev-parse','HEAD']);
  assert.match(git(['log','-1','--format=%s']),/^U754a /);
  return revision;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,out]=process.argv.slice(2);
  if(mode==='example'){
    const r=await study(demo(),armNames,2);
    console.log('example only',r.elapsed);
  }else{
    assert.equal(mode,'draw');assert(out&&!existsSync(out));
    const source=freeze(),bases=draw(source),above=await study(bases);
    assert.equal(freeze(),source);
    const packet={source,node:process.version,arms,bases,...above};
    save(out,packet);
    assert.equal(sha(read(out)),sha(packet));
    console.log('sealed',sha(packet),source);
  }
}
