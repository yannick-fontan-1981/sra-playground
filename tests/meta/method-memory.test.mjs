import test from 'node:test';
import assert from 'node:assert/strict';
import {MethodMemory,returned} from '../../src/gsa/method-memory.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import {residual,policy} from '../../src/gsa/model-deficit.mjs';
import {fixture,commands} from '../../scripts/meta/native-judge.mjs';
import {board} from '../../scripts/meta/method-trials.mjs';

async function source(){
  const s=new MemoryEpisode(),g=(await fixture('SS01',1))();
  let b=board(g.frame,null,0);
  for(let i=0;i<2;i++){
    const o=s.suggest(b,commands,commands[0]);
    const out=g.send(+o.command.at(-1)),n=board(out.frame,out.frames,i+1);
    const feedback=s.review(b,o.command,n,false);
    if(!i)assert.equal(s.memory.checkpoint().records.length,0);
    else assert.equal(feedback.learned.method,'rebound');
    b=n;
  }
  return s.memory;
}
async function target(memory){
  const s=new MemoryEpisode(memory),g=(await fixture('SS16',4))();
  const b=board(g.frame,null,0);
  const o=s.suggest(b,commands,commands[3]);
  const out=g.send(4),n=board(out.frame,out.frames,1);
  const r=s.review(b,o.command,n,false);
  assert.equal(r.diagnosis.actor,null);
  return {g,s,n,offer:s.suggest(n,commands,commands[3])};
}
test('one acquired repair changes the next experiment after reload, removal and substitution undo it',async()=>{
  const memory=await source(),data=memory.checkpoint();
  assert.equal(memory.record(data.records[0]),false);
  assert.deepEqual(memory.checkpoint(),data);
  const {offer,s,g,n}=await target(new MethodMemory(JSON.parse(JSON.stringify(data))));
  assert.equal(offer.stage,'method-return');
  assert.equal(offer.command,commands[2]);
  const ret=g.send(3);
  const r=s.review(n,offer.command,board(ret.frame,ret.frames,2),false);
  assert.equal(r.status,'method-supported');
  assert.deepEqual(r.centre,g.position());
  data.records[0].layout='01111';
  assert.equal((await target(new MethodMemory(data))).offer,undefined);
  assert.equal((await target(new MethodMemory())).offer,undefined);
  assert.equal(memory.checkpoint().records[0].layout,'01000');
  assert.throws(()=>new MethodMemory({version:1,records:[{}]}));
});
test('a null return contests only this use, survives restart and cannot seed a method',async()=>{
  const memory=await source();
  const {offer,s,n}=await target(memory);
  const r=s.review(n,offer.command,n,false);
  assert.equal(r.status,'method-miss');
  assert.equal(r.transfer.hit,false);
  const copy=new MethodMemory(memory.checkpoint());
  assert.equal(copy.rules('no-source')[0].active,false);
  assert.equal(copy.rules('rival')[0].active,true);
  assert.equal((await target(copy)).offer,undefined);
  const records=memory.checkpoint().records.slice(1);
  assert.equal(new MethodMemory({version:1,records}).rules('no-source')[0].active,false);
});
test('a boundary, credit or override cannot count as an experiment',async()=>{
  for(const credit of [true,false]){
    const m=await source(),{offer,s,n}=await target(m);
    const check=m.checkpoint();
    assert.equal(s.review(n,credit?offer.command:commands[1],n,credit).status,'interrupted');
    assert.deepEqual(m.checkpoint(),check);
    assert.equal(new MemoryEpisode(m).test,undefined);
  }
});
test('same relation binds to other colours, step and axis, leaving ambiguous instances open',async()=>{
  const m=await source();
  const frame=(x,dir,count)=> {
    const a=Array.from({length:31},()=>Array(31).fill(7));
    for(let i=0;i<count;i++){
      const y=7+14*i;
      a[y][x]=a[y-2][x]=a[y+2][x]=a[y][x+2]=a[y][x-2]=9;
      a[y+2*dir][x]=2;
    }
    return a;
  };
  for(const n of [1,2]){
    const a=frame(12,-1,n),b=frame(12,1,n),c=frame(12,-1,n);
    for(let i=0;i<n;i++){
      const y=7+14*i;
      for(let j=y+2;j>=y-2;j--){b[j+5]=b[j];b[j]=Array(31).fill(7);}
    }
    const {matches}=m.seek(residual(a,b,commands[1]),a,b,'no-source',policy.budget);
    assert.equal(matches.length,n);
    assert.equal(matches[0].d,5);
    assert.equal(returned(matches[0],c).hit,true);
  }
});
test('two independent observations allow slot exchange, a failed analogy stays local',async()=>{
  const m=new MethodMemory();
  for(const first of [commands[0],commands[3]]){
    const g=(await fixture('HDLE',0))(),s=new MemoryEpisode(m,false);
    let b=board(g.frame,null,0);
    for(let i=0;i<8;i++){
      const o=s.suggest(b,commands,first);
      if(!o)break;
      const ret=g.send(+o.command.at(-1)),next=board(ret.frame,ret.frames,i+1);
      s.review(b,o.command,next,false);
      b=next;
    }
  }
  assert.equal(m.checkpoint().records.length,2);
  assert.deepEqual(m.rules('no-source').map(r=>r.layout),['01111']);
  const adapted=()=>m.rules('no-source',true).find(r=>r.layout==='01000');
  assert.equal(adapted().adapted.from,'01111');
  m.record({gap:'no-source',layout:'01000',refs:['x','y','y'],method:'recall',support:5,hit:false});
  assert.equal(adapted().active,false);
  assert.equal(m.rules('no-source')[0].active,true);
  assert.equal(m.rules('rival',true).find(r=>r.layout==='01000').active,true);
});
