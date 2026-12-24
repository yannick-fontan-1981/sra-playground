// Offline intervention on the public action sequence of a teacher. Nothing in
// this file or its outputs is provided to a pilot. No restored engine state.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { dispatcher } from '../hid/native.mjs';
import { read, save, digest } from './harness.mjs';

const [cache, output, selection, design] = process.argv.slice(2);
const followup=design?read(design).plans:undefined;
const folder='docs/unified/distillation/';
const {games}=read(folder+'sources.json');
const seeds=new Map(read('docs/unified/evidence/U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
const command = t=>t.id===6 ? [t.data.x,t.data.y] : t.id;
const frame = b=>b.frame.flat().map(p=>p.toString(16)).join('');
const hash = d=>createHash('sha256').update(d).digest('hex');
function packet(b) {
  return [hash(frame(b)),b.level,b.levelsCompleted,b.state,b.availableActionIds];
}
function edit(sequence,[start,drop,...insert]) {
  assert(Number.isInteger(start)&&start>0&&Number.isInteger(drop)&&drop>=0);
  assert(start-1+drop<=sequence.length,'invalid edit');
  for(const action of insert)assert(action==='undo'||action==='reset'||Number.isInteger(action)&&action>0&&action<=7&&action!==6||
    Array.isArray(action)&&action.length===2&&action.every(n=>Number.isInteger(n)&&n>=0&&n<64));
  return sequence.toSpliced(start-1,drop,...insert);
}
function variant(source,edits){
  let v=source;
  let limit=source.length+2;
  for(const e of edits.toReversed()){
    assert(e[0]+e[1]<=limit,'overlap');
    limit=e[0];
    v=edit(v,e);
  }
  assert.notDeepEqual(source,v);
  return v;
}
function loadTape(code) {
  const raw=gunzipSync(readFileSync(join(cache,code+'.json.gz')));
  assert.equal(hash(raw),games[code].traceSHA256,code);
  return JSON.parse(raw);
}
async function trial(code,tape,level,edits,control,repairs){
  const e=dispatcher(seeds.get(code));
  try{
    let b=await e.send({type:'load',code,level:1});
    const frames=[packet(b)],path=[];
    assert.equal(b.levelsCompleted,0);
    let before,observed,reason,changed=0;
    for(let l=1;l<=level;l++){
      assert.equal(b.level,l,code+' cannot reach level '+l);
      const t=tape[l-1];
      const target=l===level;
      reason=undefined;
      // An archive can end at a failed attempt. Reach its next level only
      // through a declared, independently credited replacement from this dossier.
      const override=target?control:!t.won?repairs.get(l):undefined;
      const custom=override!==undefined;
      const seq=custom?override:t.steps.map(command);
      const initial=path.length;
      const moves=target&&edits?variant(seq,edits):seq;
      const start=target&&edits?edits[0][0]:Infinity;
      if(target){before=path.length;observed=moves.length}
      for(const [i,a] of moves.entries()){
        const prior=frame(b);
        if(i<start&&(!custom||!i))assert.equal(hash(prior),hash(t.steps[i].grid),code+' public prefix '+l+'/'+(i+1));
        const actionId=Array.isArray(a)?6:a;
        const recovery=a==='undo'||a==='reset';
        if(recovery ? a==='undo'&&!b.canUndo : !b.availableActionIds.includes(actionId)){
          assert(target&&edits&&i>=start-1);
          reason='unavailable';
          break;
        }
        b=await e.send(recovery?{type:a}:{type:'action',actionId,...(actionId===6?{data:{x:a[0],y:a[1]}}:{})});
        path.push(a);
        frames.push(packet(b));
        const won=b.levelsCompleted===l;
        if(target&&!won&&frame(b)!==prior)changed++;
        if(!custom&&i+1<start)assert.equal(hash(frame(b)),hash(t.steps[i+1]?.grid??t.end),code+' control '+l+'/'+(i+1));
        // A public recovery can follow a failure. Never cross a credited boundary.
        const canRecover=b.state==='GAME_OVER'&&['undo','reset'].includes(moves[i+1]);
        if(won||b.state!=='NOT_FINISHED'&&!canRecover){
          reason=won?'credit':b.state;
          break;
        }
      }
      if(!target||!edits){
        assert.equal(b.levelsCompleted,l,code+' teacher has no credit at level '+l);
        if(!custom)assert.equal(path.length-initial,t.steps.length);
      }
    }
    return {count:path.length-before,planned:observed,changed,prior:before,
      reason:reason??'end',credit:b.levelsCompleted===level,trajectory:digest([path,frames]),
      frames,path};
  }finally{e.close()}
}
function compact({frames,path,...summary}) {
  return {...summary,final:frames.at(-1)[0]};
}
const codes=selection?selection.split(','):Object.keys(followup??games);
for(const c of codes){
  const file=folder+'cases/'+c+'.json';
  if(!existsSync(file)&&!selection)continue;
  const lesson=read(file),{reviews}=lesson;
  const probes=followup?followup[c].probes:lesson.probes;
  if(!probes?.length&&!selection)continue;
  assert(probes?.length,c);
  const tape=loadTape(c),refs=new Map();
  const rows=[],repairs=new Map();
  for(const p of lesson.probes)if(p.control&&!tape[p.level-1].won&&!repairs.has(p.level))repairs.set(p.level,p.control);
  for(const [i,p] of probes.entries()){
    const {review,level,edits,predict,why,control}=p;
    assert(reviews[review-1]?.levels.includes(level),c+' review '+review);
    assert(typeof predict==='boolean'&&why.length>20);
    assert(edits.length);
    const key=digest([level,control]);
    if(!refs.has(key))refs.set(key,await trial(c,tape,level,undefined,control,repairs));
    const base=refs.get(key),other=await trial(c,tape,level,edits,control,repairs);
    const prefix=base.prior+edits[0][0]-1;
    assert.deepEqual(base.frames.slice(0,prefix+1),other.frames.slice(0,prefix+1));
    assert.deepEqual(base.path.slice(0,prefix),other.path.slice(0,prefix));
    const unexpected=other.reason==='unavailable';
    const result=unexpected?'unavailable':other.credit===predict?'agrees':'contradicts';
    const record={probe:i+1,design:digest(p),prefix,common:digest(base.frames.slice(0,prefix+1)),
      reference:compact(base),changed:compact(other),result};
    if(process.env.ORACLE_LAB_PRIVATE)
      save(join(process.env.ORACLE_LAB_PRIVATE,c+'-'+(i+1)+'.json.gz'),{base,other});
    rows.push(record);
    console.log(c,i+1,level,predict,other.credit,result,other.count,other.reason);
  }
  const data={code:c,seed:seeds.get(c),trace:games[c].traceSHA256,rows};
  save(join(output,c+'.json'),data);
}
