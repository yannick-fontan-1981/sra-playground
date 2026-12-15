// One native session per entry, from L1 until the normal stop or last credit.
// Commands, controls and official returns are hashed in their execution order.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createGameDispatcher} from '../../../../src/runtime/native-game-dispatcher.ts';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {V6_REFERENCE_COMMIT} from '../../../../src/runtime/v6-agent-protocol.ts';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';
import {InnerVoice} from '../../../../src/sic/inner-voice.ts';

const [folder,mode,code]=process.argv.slice(2);
assert.ok(['sic','observe','silent','active'].includes(mode));
assert.ok(['SS10','SS11','SS12','SS13','SS14','SS15','PRSM'].includes(code));
const cap=['SS10','PRSM'].includes(code)?150:240;
mkdirSync(folder,{recursive:true});
const output=join(folder,code+'-'+mode+'.json');
if(existsSync(output))throw Error('Choose a new destination or reuse the existing receipt: '+output);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const revision=git('rev-parse','HEAD');
const sha=data=>createHash('sha256').update(data).digest('hex');
const harness=sha(readFileSync(new URL(import.meta.url)));
const base=new URL('../../../../reference/v6/'+V6_REFERENCE_COMMIT+'/source/agents/yf_arc3_v6/',import.meta.url);
const load=p=>JSON.parse(readFileSync(new URL(p,base)));
const common=load('laya_proto/common_frontier_policy.drm.json'),strategy=load('morphology_policy/strategy.drm');
crypto.randomUUID=()=>'98d555fa-6cf9-42fc-b483-9225bfc834d9';
const host=createGameDispatcher(async()=>{throw Error('unexpected backend')});
let board=await host.dispatch({type:'load',code,level:1});
assert.equal(board.level,1);
assert.equal(board.levelsCompleted,0);
const target=board.levelCount;
let runtime,ticket,awaiting;
const service=new V6AgentService(async recovery=>runtime=await createNativeV6Runtime({common,strategy},{recovery}));
const trace=createHash('sha256'),tickets=createHash('sha256'),memory=createHash('sha256');
const stamp=(hash,data)=>hash.update(JSON.stringify(data)+'\n');
const digest=hash=>hash.copy().digest('hex');
const voice=mode==='observe'?new InnerVoice():undefined;
const levels=[];
const start=performance.now();
function measure(level,action){
  if(!levels[level-1]) levels.push({level,actions:0,undo:0,reset:0});
  const l=levels[level-1];
  assert.equal(l.level,level);
  if(typeof action==='string')l[action]++;
  else l.actions++;
  stamp(trace,[action,board.frame,board.frames,board.state,board.level,board.levelsCompleted]);
  l.won=board.levelsCompleted>=level;
  l.trace=digest(trace);
  l.tickets=digest(tickets);
  l.elapsedMs=Math.round(performance.now()-start);
}
async function control(type){
  const l=board.level;
  board=await host.dispatch({type});
  measure(l,type);
  return board;
}
const agent=new BrowserV6Agent({
  transport:{async request(op){
    if(op.type==='advance')assert.equal(op.ticketId,ticket.id);
    const r=await service.handle(op);
    ticket=r.ticket;
    const s=r.snapshot;
    if(s)stamp(memory,[s.graphRevision,s.nativeExecutionDigest,s.graphChain]);
    return r;
  },reset(){},dispose(){}},
  getObservation:()=>board,canDispatch:()=>true,
  onState(s){
    if(awaiting && s.sequence===awaiting.n && s.actions===s.sequence){
      voice.acquire(s,board.frame,board.frames,board.levelsCompleted>awaiting.prior);
      awaiting=undefined;
    }
  },
  recoveryConfiguration:()=>({...defaultRecoveryPack,solver:'sic',...(mode==='sic'?{}:{relationMode:mode==='silent'?'observe':mode})}),
  parallelWorkers:1,actionsPerLevel:cap,targetLevels:target,
  canUndoAction:()=>board.canUndo,undoAction:()=>control('undo'),resetLevel:()=>control('reset'),
  async dispatch(action){
    assert.ok(ticket.nativeExecutionDigest);
    const s=agent.snapshot,level=board.level;
    const plan=s.trace.findLast(t=>t.kind==='sic_native_plan');
    assert.ok(plan);
    stamp(tickets,[ticket.observationRef,ticket.actionIndex,ticket.decisionRevision,plan,action]);
    if(voice){
      voice.prepare(s,action,board.frame);
      awaiting={n:s.sequence+1,prior:board.levelsCompleted};
    }
    const t=performance.now();
    board=await host.dispatch({type:'action',actionId:action.id,data:action.data});
    const executionMs=performance.now()-t;
    measure(level,action);
    return {observation:board,executionMs};
  }
});
try{
  while(board.levelsCompleted<target&&agent.snapshot.canRun){
    const count=agent.snapshot.actionCount;
    await agent.run(256);
    if(count===agent.snapshot.actionCount||['error','stopped'].includes(agent.snapshot.status))break;
  }
  const s=agent.snapshot, credit=board.levelsCompleted;
  assert.notEqual(s.status,'error',s.message);
  assert.equal(s.sicActionCoverage.sicOnly,levels.reduce((t,l)=>t+l.actions,0));
  assert.equal(levels.filter(l=>l.won).length,credit);
  const record={code,mode,revision,harness,target,cap,workers:1,credit,reason:s.reason,status:s.status,levels,
    memory:digest(memory),trace:digest(trace),tickets:digest(tickets),peakKiB:process.resourceUsage().maxRSS,
    relations:runtime.inspectRelations()};
  writeFileSync(output,JSON.stringify(record,null,2)+'\n',{flag:'wx'});
  console.log(code,mode,credit,levels.map(l=>l.actions),s.reason);
} finally{agent.dispose()}
