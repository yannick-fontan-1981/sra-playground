// Intervene in a public demonstration, then release control to the same
// general visual relation as the autonomous pilot. Score this *conditional*
// experiment separately from any run without an imposed prefix or mistake.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {folder,hash} from './oracle-archive.mjs';
import {comparisons,trialsFile} from './mechanism-tests.mjs';
import {input} from './public-lessons.mjs';
import {pixels,send,signature} from './interventions.mjs';
import {Symbols,progress} from '../../src/gsa/factors/symbols-in-use.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {editWitness} from '../../src/gsa/factors/changes.mjs';
import {figuresOn} from '../../src/gsa/factors/glyphs.mjs';

const design=read(folder+'visible-recovery.json');
const file=evidence+'U176c-recovery.json.gz';
const samples=read(comparisons).records[design.origin];
const probes=read(trialsFile).plans[design.origin].probes;
const packet=b=>[hash(pixels(b)),b.level,b.levelsCompleted,b.state,b.availableActionIds];
const click=p=>({d:6,p});
const attempts=mode=>mode==='three'?3:mode==='two'?2:1;

// No evaluator identities or solutions enter the inference. The adversary
// can ask for another displayed occurrence, but never pick using its effect.
export function competitor(s,scale,choice){
  const {items}=figuresOn(s,scale.area);
  return items.filter(t=>String(t.p)!==String(choice.p))[0]?.p;
}
export function reviseMemory(mode,reader){
  if(mode==='identity')reader.options.strictRecall=true;
  if(mode==='forget')reader.past=[];
}
async function branch(i,condition){
  const {mode,prediction}=condition;
  const {code,seed}=samples,{other:trace,base}=samples.traces[i];
  const {level,review,edits}=probes[i],at=trace.prior+edits[0][0]-1;
  const h=dispatcher(seed),reader=new Symbols({glyphs:true,relative:true}),quantity=new Quantity();
  let b=await h.send({type:'load',code,level:1});
  const rows=[],views=[],prefix=[];
  const predicted=prediction[i]==='1',target=attempts(mode);
  let first,commandN=0,reason='limit',injected=0,reversals=0,required,restored;
  try{
    assert.deepEqual(packet(b),trace.frames[0]);
    for(let j=0;j<trace.prior+design.cap;j++){
      const n=j-trace.prior,approach=j<=at,intervention=j===at;
      const s=scan(b.frame),ref='o'+(j+1);
      const task=reader.propose(s,b.availableActionIds,design.cap-Math.max(n,0),quantity);
      // Even if the remaining allowance prevents action, the experiment
      // records a refusal. No fallback to a known answer is permitted.
      if(!task){
        if(approach)throw Error('unrecognised opening at '+j);
        reason='abstain';break;
      }
      const prior=signature(b),choice=task.command;
      // Regenerate the approach with the reader, checking every returned
      // image against the original. An imprecise archived click can lie
      // outside a visible contour even when its outcome was identical.
      let action=intervention?trace.path[j]:choice.p;
      let challenge=intervention;
      if(intervention){
        required=task.proof.start;
        assert.deepEqual(trace.path.slice(0,j),base.path.slice(0,j));
        assert.notDeepEqual(action,base.path[j]);
        first={prior,action,predicted:choice.p,stage:required,step:n+1};
      }
      if(!approach&&injected<target&&task.proof.start===required){
        const alt=competitor(s,reader.active.scale,choice);
        if(alt){action=alt;challenge=true}
      }
      assert(Array.isArray(action)&&b.availableActionIds.includes(6));
      const observed=click(action),previous=b;
      b=await send(h,input(action));commandN++;
      if(approach)assert.deepEqual(packet(b),trace.frames[j+1]);
      const credit=b.levelsCompleted>previous.levelsCompleted;
      const next=credit?undefined:scan(b.frame);
      const measurement=task.share(observed,next,credit,ref);
      assert(measurement,'no unique occurrence at '+j);
      if(next)quantity.observe({old:s,next,command:observed,edits:editWitness(s,next)},ref);
      const to=credit?task.proof.places:progress(next,reader.active.scale);
      if(challenge)injected++;
      if(challenge&&to<task.proof.start)reversals++;
      if(n<0)prefix.push(action);
      if(n>=0){
        if(n===0)views.push(pixels(previous));
        views.push(pixels(b));
        rows.push({action,choice:choice.p,challenge,start:task.proof.start,to,credit,
          evidence:task.proof.evidence.map(a=>a.slice(0,2)),experiment:task.proof.experiment,
          budget:task.proof.allowance,hit:measurement.advanced,after:signature(b)});
      }
      if(credit){
        if(n>=0){reason='credit';break}
        reader.boundary();quantity.clear();continue;
      }
      if(intervention){
        reviseMemory(mode,reader);
        if(mode==='undo'||mode==='reset'){
          if(mode==='undo'&&!b.canUndo){reason='unavailable';break}
          const rewind=reader.rewind;
          b=await send(h,{action:mode});commandN++;
          restored=mode==='undo'?signature(b)===prior:
            JSON.stringify(packet(b))===JSON.stringify(trace.frames[trace.prior]);
          rows.push({action:mode,restored,after:signature(b)});
          views.push(pixels(b));
          quantity.clear();
          if(!restored||mode==='undo'&&!rewind){reason='different';break}
          if(mode==='undo'){
            reader.past=rewind.past;reader.streak=0;reader.rewind=undefined;
          }else reader.boundary();
        }
      }
      if(b.state!=='NOT_FINISHED'){reason=b.state;break}
      if(rows.length>=design.cap)break;
    }
    assert(first);
    const credit=b.levelsCompleted===level;
    const applicable=target===injected&&reversals===target&&!['unavailable','different'].includes(reason);
    return {probe:i+1,level,review,mode,first,predicted,reason,credit,applicable,
      ...applicable&&{correct:credit===predicted},injected,reversals,restored,commandN,prefix,rows,views};
  }finally{h.close()}
}
export function summarize(mode,rows){
  const valid=rows.filter(t=>t.applicable);
  return {mode,attempted:rows.length,credits:rows.filter(r=>r.credit).length,
    assessed:valid.length,accepted:valid.filter(r=>r.credit).length,correct:valid.filter(r=>r.correct).length,
    reversals:sum(rows,r=>r.reversals),commands:sum(rows,r=>r.commandN),local:sum(rows,r=>r.rows.length)};
}
export function compile(rows){
  const table=[];
  assert.equal(rows.length,probes.length*design.conditions.length);
  for(const condition of design.conditions){
    const {mode}=condition,selected=rows.filter(r=>r.mode===mode);
    assert.equal(selected.length,probes.length);
    for(const [j,r]of selected.entries()){
      const old=samples.traces[j].other,step=probes[j].edits[0][0];
      assert.equal(r.probe,j+1);assert.equal(r.first.step,step);
      assert.equal(r.level,probes[j].level);assert.equal(r.review,probes[j].review);
      assert.equal(r.predicted,condition.prediction[j]==='1');
      assert.equal(r.credit,r.reason==='credit');
      assert.equal(r.views.length,r.rows.length+1);
      assert.equal(r.commandN,r.rows.length+old.prior);
      assert.deepEqual(r.views.slice(0,step+1).map(hash),old.frames.slice(old.prior,old.prior+step+1).map(t=>t[0]));
      assert.equal(r.prefix.length,old.prior);
      assert.deepEqual(r.rows[step-1].action,old.path[old.prior+step-1]);
      for(const t of r.rows.slice(0,step-1))assert.deepEqual(t.action,t.choice);
      assert.equal(r.injected,r.rows.filter(t=>t.challenge).length);
      assert.equal(r.reversals,r.rows.filter(t=>t.challenge&&t.to<t.start).length);
      for(const t of r.rows.slice(step))if(typeof t.action!=='string'&&!t.challenge)assert.deepEqual(t.action,t.choice);
      assert.equal(r.applicable,attempts(mode)===r.injected&&r.reversals===r.injected&&!['unavailable','different'].includes(r.reason));
      assert.equal(r.correct,r.applicable?r.credit===r.predicted:undefined);
    }
    table.push(summarize(mode,selected));
  }
  return {design:digest(design),samples:digest(samples),table,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(op));
  const kept=op==='--write'?undefined:read(file),rows=[];
  if(op==='--check')rows.push(...kept.rows);
  else for(const c of design.conditions){
    for(let i=0;i<probes.length;i++){
      const r=await branch(i,c);
      rows.push(r);
    }
    console.log(c.mode,rows.slice(-probes.length).map(r=>r.reason+'/'+r.rows.length+'/'+r.reversals).join(' '));
  }
  const result=compile(rows);
  if(kept)assert.equal(digest(result),digest(kept));
  else save(file,result);
  console.table(result.table);
}
