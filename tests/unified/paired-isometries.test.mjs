import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {opening,bind,propose} from '../../scripts/unified/widening-informative.mjs';
import {response} from '../../scripts/unified/widening-withdrawal.mjs';
const {block}=opening(),old=read(evidence+'U253f-probes.json.gz');
function change(code,relabel,keys){
 const place=(x,y,w)=>{
   if(code&4)[x,y]=[y,x];
   if(code&1)x=w-1-x;
   if(code&2)y=w-1-y;
   return [x,y];
 };
 const effect=t=>{
   const {w}=t,r=[];
   for(let i=0;i<t.frame.length;i++){
     const [a,b]=place(i%w,Math.floor(i/w),w);
     const v=parseInt(t.frame[i],16);
     r[a+b*w]=((relabel?v*5+3:v)%16).toString(16);
   }
   return {...t,frame:r.join(''),available:t.available.map(x=>keys[x]??x)};
 };
 const cmd=c=>{
   const t={action:keys[c.action]??c.action};
   if(c.point){
     const [x,y]=place(c.point.x,c.point.y,block.opening.w);
     t.point={x,y};
   }
   return t;
 };
 const result={...block,opening:effect(block.opening),tests:block.tests.map((t,k)=>({...t,
  condition:t.condition==='alone'?t.condition:'u'+Math.trunc(k/4),
  history:t.history.map(u=>({...u,effect:effect(u.effect),cmd:cmd(u.cmd)}))}))};
 return {result,effect,cmd};
}

test('the eight isometries of a square, a bijective colour permutation and remapped inputs preserve the paired public answers',()=>{
  for(let code=0;code<8;code++){
    const {result,effect,cmd}=change(code,true,[0,4,3,1,2]);
    const data=bind(result);
    const {trials}=propose(data).plan;
    assert.equal(trials.length,old.experiment.rows.length);
    let measured=0;
    for(const [i,t] of trials.entries()){
      const items=old.experiment.rows[i].history;
      assert.deepEqual(items.map(x=>cmd(x.cmd)),t.word);
      for(const [j,u] of items.slice(t.length).entries()){
        const r=response(effect(u.effect),data.plan);
        assert.deepEqual(r.actors,t.positions[j]);
        assert.deepEqual(r.marks,t.marks.slice().sort((a,b)=>a-b));
        measured++;
      }
    }
    assert.equal(measured,128);
  }
});
