// New JS process for every learning sequence segment and evaluation arm.
// This parent knows only the apparatus and the evidence charged so far.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {sha} from './continuing-draw.mjs';
import {apparatus} from './continuing-world.mjs';

const answer=m=>{if(m.error)throw Error(m.error);return m.data};
async function launch(){
  const start=performance.now();
  const child=fork(new URL('./continuing-consumer.mjs',import.meta.url),[],{
    execArgv:[],stdio:['ignore','ignore','inherit','ipc']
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
const same=(a,b)=>sha(a)===sha(b);
export async function session(run){
  const actor=await launch();
  const {next,open}=actor;
  let stored,active;
  async function configure(packet,settings,training){
    active=training;
    const checksum=sha(packet);
    const returned=await next('configured',{packet,settings,active,checksum});
    assert.equal(returned.packet,checksum);
    stored=checksum;
    return returned;
  }
  async function play(spec,tape){
    const source=apparatus(spec),steps=[];
    let frame=source.show(),left=spec.horizon,credit=false;
    const opening=sha(frame);let h=opening;
    const start=performance.now();
    await next('begin');
    while(!credit&&left>0){
      assert.equal(frame.remaining,left);
      const e=await next('before',frame),key=stored+'/'+h;
      steps.push(e);
      if(tape.has(key))assert(same(tape.get(key),e.action),'distinct action for identical public past');
      else tape.set(key,e.action);
      if(!e.action)break;
      const command=e.action;
      assert(frame.menu.includes(command.d));
      const result=source.send(command);
      --left;
      credit=result.credit;
      const reply=credit?{credit:true}:{credit:false,frame:result.frame,menu:result.menu};
      const settled=await next('after',reply);
      assert.equal(settled.forecast,e.forecast);
      e.feedback=settled;
      if(!credit){
        assert.equal(result.remaining,left);
        frame={frame:result.frame,menu:result.menu,remaining:left};
      }
      h=sha([h,command,reply]);
    }
    const end=await next('report');
    assert.equal(Object.hasOwn(end,'experience'),active);
    const elapsed=performance.now()-start;
    return {base:spec.base,view:spec.view,opening,steps,credit,history:h,commands:spec.horizon-left,
      end:credit?'credit':!left?'horizon':steps.at(-1).veto??'abstention',
      elapsed,packet:stored,...end};
  }
  try{return await run({open,configure,play})}finally{await actor.stop()}
}
