// The only executable entry in the learner's directory. The protocol has
// no slot for a game, prefix, consult request, external decision or reward.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const requireTrue=x=>{if(!x)throw Error('Invalid isolation or message')};
const exact=(x,keys)=>requireTrue(x&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).sort().join(' ')===keys);
const sealed=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const retained='c28cd2d85c8486c0ac2eb79aea926ee5737a3ddf970842d858558fa74b607418';
const permission=process.permission;
requireTrue(permission&&!permission.has('fs.read')&&!permission.has('fs.write')&&
  !permission.has('child')&&!permission.has('worker')&&!permission.has('addons'));
// Windows adds a platform-dependent minimal profile to env. Erase this
// before linking any domain code. There are no run options in argv.
for(const key of Object.keys(process.env))if(key.toLowerCase()!=='systemroot')delete process.env[key];
requireTrue(Object.keys(process.env).every(key=>key.toLowerCase()==='systemroot'));
let sentinel;
try{readFileSync('../read-denied.mjs')}catch(e){sentinel=e.code}
requireTrue(sentinel==='ERR_ACCESS_DENIED');
let imported;
try{await import('../../../../read-denied.mjs')}catch(e){imported=e.code}
requireTrue(imported==='ERR_ACCESS_DENIED');
const {PublicLearner}=await import('../../../src/gsa/factors/public-learner.mjs');
const {createInquiry}=await import('../../../src/gsa/knowledge/common/term-inquiry.mjs');

let channel,model,times,report,ended=false,last;
function capture(){
  const start=performance.now();
  const {usage,...event}=model.trace();
  // Copy before boundary, which may discard an entire local hypothesis.
  report={event:JSON.parse(JSON.stringify(event)),timing:{...times,inside:usage},
    recordingMs:performance.now()-start};
}
const timed=(method,payload)=>{
  const start=performance.now();
  try{return model[method](payload)}finally{times[method]=performance.now()-start}
};
let admission;
function start({settings,course}){
  requireTrue(sealed(settings)===retained);
  model=createInquiry(course?{...settings,registration:admission(course)}:settings);
  channel=new PublicLearner({
    consider(x){
      times={consider:0,commit:0,receive:0};
      const offer=timed('consider',x);
      if(!offer)capture();
      return offer;
    },
    commit(x){return timed('commit',x)},
    receive(x){
      const value=timed('receive',x);
      capture();
      return value;
    },
    boundary(change){model.boundary(change)}
  });
  return {restricted:true,sentinel,imported};
}
function handle(message){
  requireTrue(!ended);
  if(!channel){
    exact(message,'start');
    exact(message.start,message.start.course?'course settings':'settings');
    if(message.start.course)exact(message.start.course,'controls lessons');
    return start(message.start);
  }
  if(message.end===true){
    exact(message,'end');requireTrue(!channel.current);
    ended=true;
    return {counts:channel.counts,cpu:process.cpuUsage(),peakKiB:process.resourceUsage().maxRSS};
  }
  report=undefined;
  if(message.input){
    exact(message,'input');exact(message.input,'frame menu remaining');
    const proposal=channel.consider(message.input);
    if(!proposal){channel.stop();return report}
    // A solo offer is committed without taking any reply from the host.
    // No injected choices. Feedback arrives only after evidence is sealed.
    requireTrue(proposal.command&&!proposal.host);
    const command=proposal.command;
    const commitment=channel.commit(command,{selected:true});
    last=sealed([proposal,commitment]);
    const {before,proof,applied}=model.trace();
    return {command,commitment:last,prior:sealed([before,proof,applied])};
  }
  exact(message,'feedback');
  const x=message.feedback;
  exact(x,x.credit?'credit':'credit frame menu');
  channel.receive(x);
  return {...report,commitment:last};
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const x=JSON.parse(line);
  if(!channel&&x.start?.course)
    ({admission}=await import('../../../src/gsa/knowledge/common/admitted-relations.mjs'));
  const startTime=performance.now(),cpu=process.cpuUsage();
  const result=handle(x);
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-startTime,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
requireTrue(ended);
