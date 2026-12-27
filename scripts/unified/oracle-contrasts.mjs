// Offline intervention on the public action sequence of a teacher. Nothing in
// this file or its outputs is provided to a pilot. No restored engine state.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { command, folder, games, hash, loadTape, variant } from './oracle-archive.mjs';
import { dispatcher } from '../hid/native.mjs';
import { read, save, digest } from './harness.mjs';

const [cache, output, selection, design] = process.argv.slice(2);
const study=design?read(design):undefined;
const followup=study?.plans;
const seeds=new Map(read('docs/unified/evidence/U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
const frame = b=>b.frame.flat().map(p=>p.toString(16)).join('');
function packet(b) {
  return [hash(frame(b)),b.level,b.levelsCompleted,b.state,b.availableActionIds];
}
async function trial(code,tape,level,edits,control,repairs){
  const e=dispatcher(seeds.get(code));
  try{
    let b=await e.send({type:'load',code,level:1});
    const frames=[packet(b)],path=[],offsets=[];
    let repaired=false;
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
      // After a repaired opening, a campaign marker can persist on all frames
      // of a level. Require exactly the same pixel delta on every archived
      // pre-action frame, preserve the full packets in BOTH arms and bind the
      // delta to this level in the receipt. A moving discrepancy is an error.
      const correction=[],declared=followup?.[code]?.corrections?.find(x=>x.level===l);
      if(repaired&&!custom){
        const opening=frame(b),original=t.steps[0].grid;
        assert.equal(opening.length,original.length);
        for(let j=0;j<opening.length;j++)
          if(opening[j]!==original[j])correction.push([j,original[j],opening[j]]);
        if(correction.length){
          const entry={level:l,pixels:correction.length,hash:digest(correction)};
          assert.deepEqual({...entry,after:declared?.after},declared,'undeclared pixel delta');
          offsets.push(entry);
        }
      }
      const expected=grid=>{
        if(!correction.length)return grid;
        const pixels=[...grid];
        for(const [j,from,to] of correction){
          assert.equal(pixels[j],from,'nonconstant archive pixel');
          pixels[j]=to;
        }
        return pixels.join('');
      };
      const moves=target&&edits?variant(seq,edits):seq;
      const start=target&&edits?edits[0][0]:Infinity;
      if(target){before=path.length;observed=moves.length}
      for(const [i,a] of moves.entries()){
        const prior=frame(b);
        if(i<start&&(!custom||!i))assert.equal(hash(prior),hash(expected(t.steps[i].grid)),code+' public prefix '+l+'/'+(i+1));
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
        if(!custom&&i+1<start){
          const next=won&&correction.length?declared.after:hash(expected(t.steps[i+1]?.grid??t.end));
          assert.equal(hash(frame(b)),next,code+' control '+l+'/'+(i+1));
        }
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
        if(custom&&!t.won)repaired=true;
      }
    }
    return {count:path.length-before,planned:observed,changed,prior:before,
      reason:reason??'end',credit:b.levelsCompleted===level,trajectory:digest([path,frames]),
      ...offsets.length&&{offsets},frames,path};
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
  const tape=loadTape(cache,c),refs=new Map();
  const rows=[],repairs=new Map();
  // Auxiliary, public demonstrations may also fill gaps in the original archive.
  // Every replacement is played from the campaign opening and must get credit.
  for(const p of [...lesson.probes,...followup?.[c]?.repairs??[],...probes])
    if(p.control&&!tape[p.level-1].won&&!repairs.has(p.level))repairs.set(p.level,p.control);
  for(const [i,p] of probes.entries()){
    const {review,level,edits,predict,why,control}=p;
    if(study?.protocol==='effect-conditions'){
      assert.equal(level,probes[i-i%2].level);
      assert(Array.isArray(p.proof)&&!review&&p.chance>=0&&p.chance<=1);
      assert.equal(predict,p.chance>=.5);
    }else if(study?.protocol==='prospective-pair'){
      assert.equal(level,Math.floor(i/2)+1);
      assert(Array.isArray(p.proof)&&!review&&p.chance>=0&&p.chance<=1);
      assert.equal(predict,p.chance>=.5);
    }else{
      assert(reviews[review-1]?.levels.includes(level),c+' review '+review);
      assert(typeof predict==='boolean'&&why.length>20);
    }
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
