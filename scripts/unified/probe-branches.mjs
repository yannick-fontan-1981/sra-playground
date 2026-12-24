// Independent public counterfactuals. Each branch pays for a complete
// restart and public prefix. No restore/snapshot, private state or current
// outcome is available to the experiment selector.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {checked} from './campaign.mjs';
import {facing,inBasis} from './world-replay.mjs';
import {gridPermanence} from '../../src/sic/algebra/grid-permanence.ts';
import {displacement} from '../../src/gsa/object-field.mjs';
import {motionAspects} from '../../src/gsa/effect-components.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});

export function verifyBranch(row,decisions,trial,option){
  const i=trial.at-1,d=decisions[i],map=d.reference?.directions??[1,2,3,4];
  assert.equal(row.view,'native');
  assert.equal(d.exchange.source,trial.source);
  assert.equal(d.exchange.command,trial.chosen);
  assert.equal(trial.prefix,i===0?row.opening:row.steps[i-1].after);
  assert.equal(trial.level,row.steps[i].level);
  assert.notEqual(option.command,trial.chosen);
  assert.notEqual(option.physical,row.steps[i].action);
  assert.match(option.command,/^ACTION[1-4]$/);
  assert.equal(option.physical,map[Number(option.command.slice(6))-1]);
  assert(option.priorAt>0&&option.priorAt<trial.at);
  assert.equal(decisions[option.priorAt-1].exchange.command,option.command);
  assert(option.predictions.some(x=>typeof x==='boolean'));
}

export async function branch(row,decisions,trial,option,load=dispatcher){
  verifyBranch(row,decisions,trial,option);
  const engine=load(row.seed);
  const tracker=gridPermanence(),end=trial.at-1;
  const started=performance.now(),cpu=process.cpuUsage();
  try{
    let current=expose(await engine.send({type:'load',code:row.code,level:1}));
    assert.equal(digest(current),row.opening);
    assert.equal(current.levelsCompleted,0);
    const hashes=[row.opening];
    for(let i=0;i<end;i++){
      const step=row.steps[i],d=decisions[i];
      assert.equal(current.state,'NOT_FINISHED');
      assert.equal(current.level,step.level);
      assert(current.availableActionIds.includes(step.action));
      tracker.begin(facing(current.frame,d));
      const response=expose(await engine.send({type:'action',actionId:step.action,
        ...(step.point?{data:step.point}:{})}));
      assert.equal(digest(response),step.after);
      hashes.push(step.after);
      const credit=response.levelsCompleted-current.levelsCompleted;
      assert.equal(!!credit,!!d.receipt.credit);
      if(credit)tracker.reset();
      else{
        const observed=inBasis(response.frame,d.reference);
        assert(d.receipt.after.endsWith(':frame:'+digest(observed).slice(0,16)));
        tracker.locate(observed);
      }
      current=response;
    }
    assert.equal(digest(current),trial.prefix);
    assert.equal(current.level,trial.level);
    assert.equal(current.state,'NOT_FINISHED');
    assert(current.availableActionIds.includes(option.physical));
    const d=decisions[end],left=tracker.begin(facing(current.frame,d));
    assert(left.has(option.track));
    const response=expose(await engine.send({type:'action',actionId:option.physical}));
    const credit=response.levelsCompleted-current.levelsCompleted;
    assert(credit===0||credit===1);
    const right=credit?undefined:tracker.locate(inBasis(response.frame,d.reference));
    const vector=right?displacement(left,right,option.track)??null:null;
    const aspects=motionAspects(option.vector,vector);
    const answer={code:row.code,at:trial.at,command:option.command,used:end+1,
      verified:digest(hashes),prefix:trial.prefix,physical:option.physical,offer:digest(option),
      credit,hash:digest(response),changed:digest(current.frame)!==digest(response.frame),
      vector,aspects,track:option.track,link:right?tracker.link(option.track)??null:null,response};
    const consumed=process.cpuUsage(cpu);
    return {answer,cpuUs:consumed.user+consumed.system,millis:Math.round(performance.now()-started)};
  }finally{engine.close()}
}

export async function verifyAll(id,cache){
  const plan=read(evidence+id+'-probes.json.gz'),binding=digest(plan);
  const panel=checked(id+'-native');
  const packets=read(evidence+id+'-learning-receipts.json.gz');
  assert.equal(plan.games.length,panel.rows.length);
  assert.equal(plan.id,id);
  const answers=[];
  for(const [i,game]of plan.games.entries()){
    if(!game.planned.length)continue;
    const row=panel.rows[i],p=packets[i];
    assert.equal(game.code,row.code);
    assert.equal(row.hash,game.hash);
    assert.equal(game.receipt,row.receipt);
    assert.equal(p.sha256,row.receipt);
    assert.equal(digest(p.receipt),row.receipt);
    for(const trial of game.planned)for(const option of trial.options){
      const key=digest({binding,code:row.code,at:trial.at,offer:digest(option)});
      const name=cache&&join(cache,key+'.json.gz');
      let record;
      if(name&&existsSync(name))record=read(name);
      else{
        const measured=await branch(row,p.receipt.unified.decisions,trial,option);
        record={key,...measured};
        if(name)save(name,record);
      }
      assert.equal(record.key,key);
      assert.equal(record.answer.offer,digest(option));
      assert.equal(record.answer.prefix,trial.prefix);
      assert.equal(record.answer.hash,digest(record.answer.response));
      assert.equal(record.answer.used,trial.at);
      answers.push(record);
      console.log(answers.length,row.code,trial.at,option.command,trial.kind,record.answer.aspects.matches);
    }
  }
  return {id,binding,answers};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op,folder]=process.argv.slice(2);
  assert(['--write','--verify'].includes(op));
  const file=evidence+id+'-branches.json.gz';
  const data=await verifyAll(id,op==='--write'?folder:undefined);
  if(op==='--write')save(file,data);
  const prior=read(file);
  const stable=v=>({...v,answers:v.answers.map(({key,answer})=>({key,answer}))});
  assert.deepEqual(stable(data),stable(prior));
  console.log('answers',data.answers.length,'fingerprint',digest(stable(data)));
}
