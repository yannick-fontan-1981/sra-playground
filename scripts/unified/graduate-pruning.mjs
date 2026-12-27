// Offline transfer to the first successful student paths outside the
// teachers. Do not read counterfactual forks from those earlier reviews.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,save,evidence,check,digest} from './harness.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {inspect} from './distill-records.mjs';
import {dispatcher} from '../hid/native.mjs';
import {compareOmissions,historyEffects,anticipateRevision} from '../../src/gsa/factors/plan-contrasts.mjs';

export const planFile=evidence+'U171-design.json.gz';
const priorFile=evidence+'U170-priors.json.gz';
const act=s=>s.point?[s.point.x,s.point.y]:s.action;
const scene=({w,h,frame})=>({w,h,rows:frame.match(new RegExp('.{'+w+'}','g')),inks:new Set(frame)});
const publicDigest=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});

export function reviewPlans(entries){
  const sources=verifiedSources(entries);
  const prior=read(priorFile),codes=new Set(prior.rows.map(r=>r.code));
  const output=[];
  for(const [tag,group]of Object.entries(Object.groupBy(entries,r=>r.tag))){
    const key=tag==='U146s'?'U148a-branches':tag+'-graduates';
    const {cases}=read(evidence+key+'.json.gz');
    for(const {code}of group){
      const source=sources.find(r=>r.code===code);
      const trace=cases.find(t=>t.code===code).trace;
      check(source);inspect(source,trace);
      const split=prior.splits.findIndex(s=>s.test.includes(code));
      const {models,train}=prior.splits[split];
      assert(!train.includes(code));
      let at=0;
      const levels=source.cost.map((n,j)=>{
        const before=at;
        const steps=source.steps.slice(before,before+n);
        const events=trace.events.slice(before,before+n);
        for(let i=0;i<n;i++){
          const e=events[i];
          assert.equal(e.credit,i+1===n);
          // Rebuild the public receipt of the scene preceding this decision.
          const level=j+1,levelsCompleted=j,availableActionIds=e.menu;
          const frame=scene(e).rows.map(row=>[...row].map(x=>parseInt(x,16)));
          const prev=before+i?source.steps[before+i-1].after:source.opening;
          assert(['NOT_FINISHED','GAME_OVER'].some(state=>
            publicDigest({frame,level,levelsCompleted,state,availableActionIds})===prev));
        }
        const plan=steps.map(act),effects=historyEffects(events.map(scene));
        const alternatives=compareOmissions(models.all,plan,effects);
        const pair=alternatives?.map(t=>({...t,commands:anticipateRevision(models.commands,t.mask).chance}));
        at+=n;
        return {level:j+1,before,n,...pair&&{pair}};
      });
      output.push({code,hash:source.hash,trace:trace.proof,split,described:codes.has(code),levels});
    }
  }
  return {roster:entries,prior:digest(prior),output};
}
export function checkPlans(design,selected=design.roster.map(r=>r.code)){
  const prior=read(priorFile);
  assert.equal(design.prior,digest(prior));
  const live=loadRegister();
  for(const e of design.roster)assert.deepEqual(e,live.find(r=>r.code===e.code));
  const chosen=design.roster.filter(e=>selected.includes(e.code));
  assert.equal(chosen.length,selected.length);
  const sources=verifiedSources(chosen);
  for(const source of sources){
    check(source);
    const entry=design.output.find(q=>q.code===source.code);
    assert.equal(source.hash,entry.hash);
    assert.deepEqual(source.cost,entry.levels.map(t=>t.n));
    const {test,train,models}=prior.splits[entry.split];
    assert(test.includes(source.code)&&!train.includes(source.code));
    let total=0;
    for(const [i,{level,before,n,pair}]of entry.levels.entries()){
      assert.equal(level,i+1);assert.equal(before,total);total+=n;
      if(!pair)continue;
      assert.equal(pair.length,2);
      const [a,b]=pair;
      assert(a.chance>=b.chance);
      assert.equal(a.edits[0][1],b.edits[0][1]);
      assert.notEqual(a.edits[0][0],b.edits[0][0]);
      for(const item of pair){
        const [[start,drop]]=item.edits;
        assert([1,2].includes(drop)&&start>1&&start+drop<=n);
        const {chance,proof}=anticipateRevision(models.all,item.mask);
        assert.equal(chance,item.chance);assert.deepEqual(proof,item.proof);
      }
    }
  }
  return sources;
}

async function attempt(source,level,skip){
  const env=dispatcher(source.seed);
  const receipts=[],before=level.before;
  const [[start,n]]=skip.edits;
  const cut=before+start-1;
  let reason='end',used=0;
  try{
    let b=await env.send({type:'load',code:source.code,level:1});
    assert.equal(publicDigest(b),source.opening);
    for(let i=0;i<before+level.n;i++){
      if(i>=cut&&i<cut+n)continue;
      const s=source.steps[i];
      assert.equal(b.level,s.level);
      const host=typeof s.action==='string';
      if(host?s.action==='undo'&&!b.canUndo:b.state!=='NOT_FINISHED'||!b.availableActionIds.includes(s.action)){
        assert(i>=cut+n);reason='unavailable';break;
      }
      b=await env.send(host?{type:s.action}:{type:'action',actionId:s.action,...s.point&&{data:s.point}});
      const observed=publicDigest(b);
      if(i<cut){
        assert.equal(observed,s.after);
        if(s.film)assert.equal(digest(b.frames),s.film);
      }
      receipts.push([i,observed]);
      if(i>=before)used++;
      if(b.levelsCompleted===level.level){reason='credit';break}
      if(b.state==='GAME_OVER'&&typeof source.steps[i+1]?.action!=='string'){
        assert(i>=cut+n);reason='GAME_OVER';break;
      }
    }
    return {start,n,used,reason,paid:receipts.length,prefix:source.steps[cut-1].after,
      final:publicDigest(b),trajectory:digest(receipts),credited:b.levelsCompleted===level.level};
  }finally{env.close()}
}

export function summary(design){
  const levels=design.output.flatMap(r=>r.levels);
  const tried=levels.filter(r=>r.pair);
  return {games:design.output.length,levels:levels.length,eligible:tried.length,
    ranked:tried.filter(r=>r.pair[0].chance>r.pair[1].chance).length,
    withoutDescription:design.output.filter(r=>!r.described).length,
    ceiling:2*tried.reduce((sum,r)=>sum+r.before+r.n-r.pair[0].edits[0][1],0)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',dir,selection]=process.argv.slice(2);
  if(mode==='--design'){
    assert(!existsSync(planFile));
    const design=reviewPlans(loadRegister());
    checkPlans(design);save(planFile,design);
    console.log(digest(design),summary(design));
  }else if(mode==='--check'){
    const design=read(planFile);
    assert.equal(digest(reviewPlans(design.roster)),digest(design));
    checkPlans(design);console.log(digest(design),summary(design));
  }else{
    assert(mode==='--run'&&dir);
    const design=read(planFile);
    const sources=checkPlans(design,selection?.split(','));
    for(const source of sources){
      const {code}=source,entry=design.output.find(r=>r.code===code);
      const rows=[];
      for(const level of entry.levels){
        if(!level.pair)continue;
        const trials=[];
        for(const variant of level.pair)trials.push(await attempt(source,level,variant));
        rows.push({level:level.level,trials});
        console.log(code,level.level,trials.map(t=>t.reason).join('/'));
      }
      save(join(dir,code+'.json'),{code,design:digest(entry),rows});
    }
  }
}
