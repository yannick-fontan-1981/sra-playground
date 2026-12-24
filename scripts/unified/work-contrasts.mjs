// Compare distinct one-turn programs from fresh public openings. Follow
// some transfers with two requests for the same resource, reversing the
// two roles. This is intervention data only, never a runtime input.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save} from './harness.mjs';
import {pointer,readShift,shiftDisplay} from '../../src/gsa/shift-display.mjs';
import {advanceShift,masks,settings,compile,opportunities,quantity,TRANSFER} from '../../src/gsa/work-batch.mjs';
import {circulation,firstSeen,traceOrigins} from '../../src/gsa/work-origins.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function* cross(domains,i=0,commands=[]){
  if(i===domains.length){yield commands;return}
  for(const op of [null,...domains[i]])yield*cross(domains,i+1,commands.concat(op));
}
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    const entry=await load(),m=shiftDisplay(entry.frame),trials=[],families=new Set();
    m.circulation=circulation(m);
    m.state.identities=firstSeen(m.state);
    const startDomain=opportunities(m,m.state);
    const tally={};
    const misses={};
    function check(label,a,b){
      tally[label]=(tally[label]??0)+1;
      if(!equal(a,b))misses[label]=(misses[label]??0)+1;
      return equal(a,b);
    }
    async function test(s,jobs){
      const commands=[],domain=opportunities(m,s);
      for(const [i,job] of jobs.entries()){
        const {steps}=compile(s.configs[i],domain[i],job);
        for(const [j,col] of steps){
          const [x,y]=pointer(m,i,j,col);
          const expected=advanceShift(m,s,[i,j,col]);
          const response=await host.send({type:'action',actionId:6,data:{x,y}});
          const measured=readShift(m,response.frame);
          check('edits',settings(expected),settings(measured));
          check('frozen',[s.stock,s.where,s.hot,s.reserve],[measured.stock,measured.where,measured.hot,measured.reserve]);
          commands.push([x,y]);s=expected;
        }
      }
      const predicted=advanceShift(m,s,null);
      const slots=traceOrigins(m,s,predicted.jobs);
      const after=await host.send({type:'action',actionId:5});
      const won=after.levelsCompleted>entry.levelsCompleted;
      const v=won?null:readShift(m,after.frame);
      check('credit',quantity(predicted)===0,won);
      if(v){
        for(const tag of ['stock','where','hot'])check(tag,predicted[tag],v[tag]);
        check('people',slots?.people,v.people);
        check('slots',slots?.contents,v.contents);
        check('offers',masks(m,predicted),v.visible);
        check('settings',settings(predicted),settings(v));
        if(v.hot.some(Boolean))m.delay.fill(1);
        v.identities=slots?.identities??firstSeen(v);
        v.configs.forEach((t,i)=>{t.paused=t.mode<0&&predicted.configs[i].paused});
      }
      const result={jobs,commands,won,digest:digest(after.frame),accepted:predicted.jobs,
        predicted:{people:slots?.people,contents:slots?.contents,where:predicted.where,
          stock:predicted.stock,hot:predicted.hot,offers:masks(m,predicted),cfg:settings(predicted)},v};
      trials.push(result);
      return result;
    }
    for(const jobs of cross(startDomain)){
      await load();
      const {v,accepted}=await test(m.state,jobs);
      if(!v||!accepted.some(t=>t?.mode===TRANSFER))continue;
      const domain=opportunities(m,v);
      const candidates=[];
      for(const [i,pool] of domain.entries())for(let j=0;j<i;j++){
        if(v.where[i]!==v.where[j])continue;
        for(const a of pool)for(const b of domain[j]){
          if(a.mode===b.mode||a.input!==b.input||v.stock[v.where[i]][a.input]!==1)continue;
          const tag=[a.mode,b.mode].join();
          if(families.has(tag))continue;
          const next=v.where.map((_,n)=>n===i?a:n===j?b:null);
          candidates.push({tag,next});
        }
      }
      if(candidates.length){
        const {tag,next}=candidates[0];families.add(tag);
        const result=await test(v,next);
        result.competition=tag;
      }
    }
    collection.push({level,tally,misses,initial:digest(entry.frame),trials});
    console.log(level,trials.length,families.size,tally.edits,JSON.stringify(misses));
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{host.close()}
