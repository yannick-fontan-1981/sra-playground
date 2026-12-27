// External command permutations at visible boundaries. The pupil gets
// the same displays and menu as usual and sees only its requested key.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {digest,read,save,game,evidence,sum} from './harness.mjs';

const signature=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const permutations=xs=>xs.length<2?[xs]:xs.flatMap(x=>
  permutations(xs.filter(t=>t!==x)).map(t=>[x,...t]));
const identity=(keys,map)=>keys.every((x,i)=>x===map[i]);

function observer(mode){
  return new Symbols({glyphs:true,lexicon:true,relative:true,noLetterTransfer:mode==='forget',
    glyphStudy:{morphology:true,commandShifts:mode==='revised'}});
}
async function trial(engine,source,mode,keys,transform,at){
  let reader=observer(mode);
  let state=await engine.send({type:'load',code:source.code,level:1});
  assert.equal(signature(state),source.opening);
  const {budgets}=game.get(source.code),log=[];
  let used=0;
  while(state.state==='NOT_FINISHED'&&used<budgets[state.levelsCompleted]){
    const s=scan(state.frame),menu=state.availableActionIds;
    const q=reader.propose(s,menu,budgets[state.levelsCompleted]-used);
    if(!q)break;
    const d=q.command.d;
    assert(keys.includes(d));
    const actual=state.levelsCompleted>=at?transform[keys.indexOf(d)]:d;
    const next=await engine.send({type:'action',actionId:actual});
    const credit=next.levelsCompleted>state.levelsCompleted;
    const prediction=digest(q.proof);
    const ok=reader.observe(q,credit?undefined:scan(next.frame),credit,log.length+1,next.frames);
    assert.equal(digest(q.proof),prediction);
    log.push({before:signature(state),at:state.levelsCompleted,d,actual,prediction,
      after:signature(next),credit,ok,proof:q.proof,result:q.result});
    if(credit){
      if(mode==='restart')reader=observer(mode);else reader.boundary();
      used=0;
    }else used++;
    state=next;
  }
  return {transform,at,won:state.levelsCompleted,steps:log.length,
    failedPredictions:log.filter(t=>!t.ok).length,log};
}

export function measure(rows,keys,levels){
  const changes=rows.filter(r=>!identity(keys,r.transform));
  const count=r=>r.log.filter(t=>t.result?.signal?.revision?.links).length;
  return {trials:changes.length,finished:changes.filter(r=>r.won===levels).length,
    won:sum(changes,r=>r.won),gestures:sum(changes,r=>r.steps),
    wrong:sum(changes,r=>r.failedPredictions),revisions:sum(changes,count),
    max:Math.max(...changes.map(r=>r.steps))};
}
function validate(rows,keys,mode){
  const reference=rows[0];
  assert(identity(keys,reference.transform));
  // Calibrate the verifier from unambiguous public responses on
  // the separate unpermuted trial, never from the dispatcher internals.
  const physical=new Map();
  for(const t of reference.log){
    const candidates=t.result?.signal?.possible;
    if(candidates?.length===1)physical.set(candidates[0],t.actual);
  }
  if(mode==='revised')assert.equal(physical.size,keys.length);
  for(const r of rows){
    if(identity(keys,r.transform))assert.equal(digest(r.log),digest(reference.log));
    for(const [i,t]of r.log.entries()){
      assert.equal(digest(t.proof),t.prediction);
      if(i)assert.equal(r.log[i-1].after,t.before);
      if(t.at<r.at)assert.deepEqual(t,reference.log[i]);
      for(const [letter,d]of t.result?.signal?.revision?.links??[]){
        const key=t.at>=r.at?r.transform[keys.indexOf(d)]:d;
        assert.equal(key,physical.get(letter));
      }
    }
  }
}
export async function study(source,mode){
  const engine=dispatcher(source.seed);
  try{
    const start=await engine.send({type:'load',code:source.code,level:1});
    const keys=start.availableActionIds.filter(move);
    assert(keys.length>=2&&keys.length<=5);
    const rows=[];
    for(const tr of permutations(keys))for(let at=1;at<source.levels;at++){
      const result=await trial(engine,source,mode,keys,tr,at);
      rows.push(result);
      if(rows.length%20===0)console.log(rows.length);
    }
    validate(rows,keys,mode);
    return {source:source.hash,code:source.code,seed:source.seed,keys,levels:source.levels,mode,
      stats:measure(rows,keys,source.levels),rows};
  }finally{engine.close()}
}
export function compare(arms){
  const [fixed,forget,restart,revised]=arms;
  const results={};
  for(const arm of [fixed,forget,restart]){
    assert.deepEqual(arm.keys,revised.keys);
    assert.equal(arm.source,revised.source);
    const contrast={faster:0,same:0,slower:0,saved:0,gains:0,losses:0,slowerCases:[]};
    for(const [i,b]of revised.rows.entries()){
      const a=arm.rows[i];
      assert.equal(a.at,b.at);
      assert.deepEqual(a.transform,b.transform);
      if(identity(arm.keys,a.transform))continue;
      if(b.won===arm.levels&&a.won<arm.levels)contrast.gains++;
      if(a.won===arm.levels&&b.won<arm.levels)contrast.losses++;
      if(a.won!==arm.levels||b.won!==arm.levels)continue;
      contrast.saved+=a.steps-b.steps;
      contrast[a.steps>b.steps?'faster':a.steps<b.steps?'slower':'same']++;
      if(a.steps<b.steps)contrast.slowerCases.push([i,a.steps,b.steps]);
    }
    results[arm.mode]=contrast;
  }
  return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,mode,code='SEQN']=process.argv.slice(2);
  const modes=['fixed','forget','restart','revised'];
  assert(['--check','--write'].includes(op));
  const file=m=>evidence+'U193a-'+m+'.json.gz';
  let data;
  if(mode==='contrast'){
    data=compare(modes.map(m=>read(file(m))));
  }else{
    assert(modes.includes(mode));
    const source=read(evidence+'U190g-results.json.gz').arms[1].rows.find(r=>r.code===code);
    data=await study(source,mode);
  }
  if(op==='--write')save(file(mode),data);
  else assert.equal(digest(data),digest(read(file(mode))));
  console.log(JSON.stringify(data.stats??Object.values(data).map(({slowerCases,...v})=>v)));
}
