// Separate registered extension. Read only the masked root and the neutral search.
import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {host, hash, walk} from './public.mjs';
import {measureNativeObservation} from '../../src/logos-engine/v6-native-observer.ts';
import {beginRecording, chooseRecording, observeRecording} from '../../src/sic/recorded-replay-access.ts';
import {productionExperiment as experiment} from '../../src/sic/production-experiment.ts';
const [folder,out]=process.argv.slice(2);
const {prefix,root,before}=JSON.parse(readFileSync(folder+'/155.json'));
const {rows}=JSON.parse(readFileSync(out+'/search.json')).summary[before];
const save=(name,obj)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const modes=['reference','candidate','deprived'];
const observe=(b,n)=>measureNativeObservation({frame_rows:b.frame,level:b.level,levels_completed:b.levels_completed,
  state:b.state,frame_hash:hash(b.frame),available_action_refs:b.available_action_ids.map(k=>'ACTION'+k)},n,'public');
const game=host();
async function follow(row) {
  const {scene,epoch,vectors,phase,evidence,controlEvidence}=root;
  let b=await game.send({prefix}), obs=await observe(b,before);
  const initial=beginRecording(scene,epoch,vectors,phase,evidence,b.frame,obs,controlEvidence);
  const states=modes.map(()=>structuredClone(initial)), log=[];
  const decide=()=>states.map((s,i)=>{experiment.targets=modes[i];return chooseRecording(obs,b.frame,s)});
  const result={steps:row.steps,log,verdict:'unconfirmed'};
  for(let i=0;i<row.steps.length+6;i++){
    const forced=i<row.steps.length;
    if(i===row.steps.length)assert.equal(hash(b.frame),row.frame);
    const choices=forced?states.map(s=>walk(s,b.frame,'ACTION'+row.steps[i])):decide();
    if(choices.some(x=>!x))return {...result,verdict:'guard'};
    const c=choices[1];
    if(!choices.every(x=>x.command.action_ref===c.command.action_ref &&
        String(x.destination)===String(c.destination) && x.intent==='move'))return {...result,verdict:'disagreement'};
    const step=Number(c.command.action_ref.slice(6));
    assert(b.available_action_ids.includes(step));
    const after=await game.send({step});
    obs=await observe(after,before+i+1);
    log.push([step,hash(after.frame)]);
    if(after.level!==epoch)return {...result,verdict:'boundary'};
    for(let j=0;j<states.length;j++){
      states[j]=observeRecording(choices[j],obs,b.frame,after.frame,after.frames);
      if(!states[j] || states[j].pending.length || states[j].pendingPulse)return result;
    }
    b=after;
    if(!states[1].preparations.some(p=>p.event))continue;
    assert(!forced);
    // chooseRecording discards the previous list of alternatives when replanning.
    const prior=states.map(({contactChoice,...current})=>current);
    assert.deepEqual(prior[0],prior[1]);assert.deepEqual(prior[2],prior[1]);
    result.previousAlternatives=states.map(s=>s.contactChoice);
    const measured=states[1].preparations.find(p=>p.event);
    assert.equal(measured.event.tick,i+1);assert.equal(measured.event.ref,obs.observation_ref);
    assert.deepEqual(measured.node.position,row.choices[0].slice(0,2));
    const [ref,program,priv]=decide();
    if([ref,program,priv].some(x=>x?.targets?.inputs.status!=='ready'))return {...result,verdict:'unknown'};
    assert.deepEqual(ref.targets.offered,program.targets.offered);
    assert.deepEqual(ref.recording.route,program.recording.route);
    assert.deepEqual(program.targets.inputs,priv.targets.inputs);
    const role=x=>x.targets.inputs.targets.find(t=>String(t.position)===String(x.destination)).role;
    const choicesAfter=[ref,program,priv].map(x=>({origin:x.targets.origin,role:role(x),moves:x.recording.route.length,
      first:x.command.action_ref,considered:x.recording.contactChoice,offered:x.targets.offered}));
    const inverted=role(program)==='measure_shift' && role(priv)==='hold_contact' &&
      priv.recording.route.length<program.recording.route.length;
    return {...result,verdict:inverted?'inverted':'other',measured:{at:measured.node.position,
      changed:measured.event.changes.length,tick:measured.event.tick,retained:measured.event.retained},choicesAfter};
  }
  return {...result,verdict:'bound'};
}
try{
  assert.equal(rows.length,11);
  const first=rows[0].choices[0].slice(0,2);
  const trials=[];
  for(const row of rows){
    if(row.verdict!=='measure-cheaper'||String(row.choices[0].slice(0,2))===String(first))continue;
    const other=row.routes.find(([,x,y])=>String([x,y])===String(first));
    if(other[3]===null||other[3]<=row.choices[0][3])continue;
    const result=await follow(row);
    trials.push(result);
    console.error(result.steps,result.verdict);
  }
  const picked=trials.filter(r=>r.verdict==='inverted').sort((a,b)=>a.log.length-b.log.length||
    a.log.map(x=>x[0]).join('').localeCompare(b.log.map(x=>x[0]).join('')))[0];
  save('extension',{before,trials,selected:picked?.steps??null});
  if(picked){
    save('walk',{before,commands:picked.steps});
    save('check',{prefix:[...prefix,...picked.log]});
  }
}finally{game.close()}
