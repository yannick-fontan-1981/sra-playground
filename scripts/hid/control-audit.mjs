// Run only after the autonomous processes have terminated. No counterfactual
// observation or action from this script can be passed to a pilot.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {dispatcher} from './native.mjs';
import {readControl,switched,assessControl} from '../../src/gsa/mobile-control.ts';
import {measureNativeObservation,publicFrameHash} from '../../src/logos-engine/v6-native-observer.ts';

const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const view=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const command=s=>({type:'action',actionId:s.action,...(s.point?{data:s.point}:{})});
async function field(b,prior) {
  const o=await measureNativeObservation({frame_rows:b.frame,frame_hash:await publicFrameHash(b.frame),
    level:b.level,levels_completed:b.levelsCompleted,state:b.state,
    available_action_refs:b.availableActionIds.map(n=>'ACTION'+n)},1,'isolated');
  return readControl({o,rows:b.frame},prior);
}
async function probe(r,index,forecast,mode) {
  const engine=dispatcher(r.seed);
  try {
    let b=await engine.send({type:'load',code:r.code,level:1});
    assert.equal(hash(view(b)),r.opening);
    const apply=async request=>{
      assert(b.availableActionIds.includes(request.actionId));
      b=await engine.send(request);
    };
    for(let j=0;j<index-1;j++){
      await apply(command(r.steps[j]));
      assert.equal(hash(view(b)),r.steps[j].after);
    }
    const start=await field(b);
    if(!start) return 'unreadable';
    const click=command(r.steps[index-1]);
    assert.equal(click.actionId,6);
    let current=start;
    if(mode==='selected'){
      await apply(click);
      assert.equal(hash(view(b)),r.steps[index-1].after);
      current=await field(b,start);
      if(!current) return 'unreadable';
      const transfer=switched(start,current,{action_ref:'ACTION6',data:click.data});
      if(!transfer || transfer.old!==forecast.old || transfer.selected!==forecast.selected) return 'unreadable';
    } else if(mode==='retained'){
      // Same number of actions. Click the previously active actor instead.
      const {phase,pitch}=start.shape;
      const [x,y]=start.scene.active.cell.split(',').map(Number);
      await apply({type:'action',actionId:6,data:{
        x:phase[0]+x*pitch+(pitch>>1),y:phase[1]+y*pitch+(pitch>>1)}});
      if(b.state!=='NOT_FINISHED'||b.level!==r.steps[index].level) return 'unreadable';
      current=await field(b,start);
      if(!current || current.scene.active.ink!==forecast.old ||
        start.scene.actors.some(t=>!current.scene.actors.some(a=>a.ink===t.ink && a.cell===t.cell))) return 'unreadable';
    }
    const direction=command(r.steps[index]);
    assert.equal(forecast.action,'ACTION'+direction.actionId);
    if(!b.availableActionIds.includes(direction.actionId)) return 'unavailable';
    await apply(direction);
    if(mode==='selected')assert.equal(hash(view(b)),r.steps[index].after);
    if(b.state!=='NOT_FINISHED'||b.level!==r.steps[index].level) return 'boundary';
    const next=await field(b,current);
    if(mode==='selected') return assessControl(current,next,forecast);
    const inverse={old:forecast.selected,selected:forecast.old,origin:forecast.previous,
      previous:forecast.origin,expected:forecast.alternative,alternative:forecast.expected};
    const result=assessControl(current,next,inverse);
    return result==='selected-moved'?'previous-moved':result==='previous-moved'?'selected-moved':result;
  } finally { engine.close(); }
}
const dir=process.argv[2],results=[];
for(const name of readdirSync(dir).filter(f=>f.endsWith('.json') && f!=='control-audit.json')){
  const {receipt:r,sha256}=JSON.parse(readFileSync(join(dir,name)));
  assert.equal(hash(r),sha256);
  const trials=[];
  for(const {ticket,forecast,rule} of r.controls.filter(c=>c.forecast)){
    const index=Number(ticket.split('/')[1])-1;
    const selected=await probe(r,index,forecast,'selected');
    const omitted=await probe(r,index,forecast,'omitted');
    const retained=await probe(r,index,forecast,'retained');
    trials.push({ticket,rule,selected,omitted,retained});
  }
  results.push({code:r.code,sha256,trials});
}
writeFileSync(join(dir,'control-audit.json'),JSON.stringify(results));
console.log('Contrasts checked',results.reduce((s,r)=>s+r.trials.length,0));
