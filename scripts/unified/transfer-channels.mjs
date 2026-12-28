import assert from 'node:assert/strict';
import {compareChannels} from '../../src/gsa/factors/controlled-pairs.mjs';

// Independent enumeration, without merging branches. An inactive
// operation is not a common continuation. Never continue after credit.
function firstSplit(a,b,{read,terminal,options,step},budget){
  const queue=[{a,b,n:0}];
  for(const {a,b,n}of queue){
    if(read(a).some((t,i)=>t!==read(b)[i]))return n;
    if(n===budget||terminal(a)||terminal(b))continue;
    for(const k of options(a))if(options(b).includes(k))
      queue.push({a:step(a,k),b:step(b,k),n:n+1});
  }
}
export function scopeTrials(){
  let samples=0,paths=0,collective=0,local=0,hidden=0,delayed=0,unsplit=0,negative=0;
  // Independent tanks, a shared inlet, a transfer with conservation,
  // a rotating priority, and a partial or saturated instrument.
  for(const width of [2,3,4])for(let seed=0;seed<18;seed++)for(let mode=0;mode<4;mode++){
    const maximum=3+seed%4;
    const origin={levels:Array.from({length:width},(_,i)=>(seed+2*i)%(maximum+1)),valve:seed%width};
    const sum=s=>s.levels.reduce((a,b)=>a+b,0);
    const terminal=s=>sum(s)===maximum*width;
    const options=s=>['select','fill','raise',...s.levels[s.valve]?['transfer']:[]];
    function step({levels, valve},k){
      const next=levels.slice();
      if(k==='select')valve=(valve+1)%width;
      if(k==='fill'||k==='raise')for(let i=0;i<width;i++){
        if(k==='fill'&&valve!==i)continue;
        next[i]=Math.min(maximum,next[i]+1);
      }
      if(k==='transfer'){
        const to=(valve+1)%width;
        if(next[to]<maximum){next[valve]--;next[to]++}
      }
      return {levels:next,valve};
    }
    const read=s=>[mode===0?sum(s):mode===1?Math.min(maximum,sum(s)):
      mode===2?Math.floor(s.levels[0]/2):Math.max(...s.levels)-Math.min(...s.levels)];
    const coordinates=s=>[...s.levels,s.valve];
    const conditions={remaining:5,options,step,coordinates,identify:coordinates,
      terminal,read,target:[maximum],limit:2000};
    const trials=compareChannels(origin,conditions);
    assert.equal(trials.length,options(origin).length);
    for(const q of trials){
      const after=step(origin,q.command);
      assert.deepEqual(q.values,coordinates(after));
      assert.deepEqual(q.projection,read(after));
      assert.equal(q.terminal,terminal(after));
      const changed=coordinates(origin).flatMap((v,j)=>v===q.values[j]?[]:[j]);
      assert.deepEqual(q.changed,changed);
      if(q.gains.some(t=>t<0))negative++;
      if(changed.length>1)collective++;
      if(changed.length===1&&changed[0]===origin.valve)local++;
      if(!q.probe){assert(!changed.length||read(origin)[0]!==read(after)[0]);continue}
      hidden++;
      const depth=firstSplit(origin,after,conditions,4);
      assert.equal(q.probe.commands?.length,depth);
      if(depth==null){unsplit++;continue}
      if(depth>1)delayed++;
      const run=s=>q.probe.commands.reduce((a,k)=>{
        assert(!terminal(a)&&options(a).includes(k));
        return step(a,k);
      },s);
      assert.deepEqual(read(run(origin)),q.probe.left);
      assert.deepEqual(read(run(after)),q.probe.right);
      paths++;
    }
    samples++;
  }
  return {samples,paths,collective,local,hidden,delayed,unsplit,negative};
}
