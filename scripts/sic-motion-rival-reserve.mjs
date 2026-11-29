import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { agreedMotion, nextMotionProbe, reviseMotion } from '../src/sic/motion-rivals.ts';
import { seededDraw } from './p07-access/generator.mjs';

const width = 7;
const axes = [-width,width,-1,1];
const inputs = [0,1,2,3];
const budget = 12;
function episode(draw, id) {
  const interior = inputs.flatMap((_,row)=>[1,2,3,4,5].map(x=>(row+1)*width+x));
  const wall = interior.splice(draw(interior.length),1)[0];
  const start = interior[draw(interior.length)];
  const targets = interior.filter(x=>x!==start);
  const goal = targets[draw(targets.length)];
  const map = [...inputs];
  for(let i=3;i>0;i--){ const j=draw(i+1); [map[i],map[j]]=[map[j],map[i]]; }
  const family = ['unchanged','permuted','contextual'][id%3];
  return {floor:new Set(interior),start,goal,wall,family,map:family==='unchanged'?[...inputs]:map};
}
function directionToGoal(world, start) {
  const queue = [{cell:start,first:-1}], visited = new Set([start]);
  for(const {cell,first} of queue)for(const axis of inputs){
    const dest = cell+axes[axis];
    if(!world.floor.has(dest)||visited.has(dest)) continue;
    const action = first<0?axis:first;
    if(dest===world.goal)return action;
    visited.add(dest); queue.push({cell:dest,first:action});
  }
  throw Error('Disconnected goal');
}
function play(world, mode, trajectory) {
  const overrides = new Map();
  let rivals, pos=world.start, probes=0, opened=0;
  for(let count=1;count<=budget;count++){
    const desired=directionToGoal(world,pos);
    const open=axes.map(d=>world.floor.has(pos+d));
    const actionMap=new Map(overrides);
    for(const i of inputs)if(!actionMap.has(i)&&![...overrides.values()].includes(i))actionMap.set(i,i);
    if(rivals?.maps.length===1&&rivals.evidence.length>=2)
      for(const i of inputs)actionMap.set(i,agreedMotion(rivals,i));
    const probe=mode==='active'&&rivals?nextMotionProbe(rivals,open):undefined;
    const action=probe??[...actionMap].find(([,v])=>v===desired)?.[0]??inputs.find(i=>!actionMap.has(i))??desired;
    // The environment alone sees the actual mapping and the threshold.
    const local=world.family==='contextual' && pos%width<3 ? inputs : world.map;
    const actual=open[local[action]]?local[action]:-1;
    const mismatch=actual>=0 && actionMap.has(action) && actionMap.get(action)!==actual;
    if(mode!=='previous'&&(rivals||mismatch)&&(actual>=0||probe!==undefined)){
      if(!rivals)opened++;
      rivals=reviseMotion(rivals,action,actual,open,String(count));
      if(probe!==undefined){rivals.probes++;probes++;}
    }
    if(mismatch){
      for(const [a,v] of overrides)if(a===action||v===actual)overrides.delete(a);
      overrides.set(action,actual);
    }
    trajectory?.push({count,pos,desired,action,actual,probe:probe!==undefined,survivors:rivals?.maps.length});
    if(actual>=0)pos+=axes[actual];
    if(pos===world.goal)return {won:true,actions:count,probes,opened};
  }
  return {won:false,actions:budget,probes,opened};
}
const seed=19570231, draw=seededDraw(seed), families={}, witnesses={};
function tally(){return {episodes:0,priorWins:0,wins:0,gained:0,lost:0,actions:0,priorActions:0,probes:0,opened:0,commonDelta:0};}
for(let i=0;i<2048;i++){
  const world=episode(draw,i);
  const reference=play(world,'previous');
  const family=families[world.family]??={active:tally(),passive:tally()};
  for(const mode of ['active','passive']){
    const result=play(world,mode),s=family[mode];
    s.episodes++; s.priorWins+=+reference.won; s.wins+=+result.won;
    s.gained+=+(result.won&&!reference.won);s.lost+=+(!result.won&&reference.won);
    s.actions+=result.actions;s.priorActions+=reference.actions;s.probes+=result.probes;s.opened+=result.opened;
    if(reference.won&&result.won)s.commonDelta+=result.actions-reference.actions;
    if(mode==='active' && result.won!==reference.won){
      const key=result.won?'gained':'lost';
      if(!witnesses[key]){
        const prior=[], candidate=[];
        play(world,'previous',prior);play(world,'active',candidate);
        witnesses[key]={id:i,family:world.family,start:world.start,goal:world.goal,wall:world.wall,prior,candidate};
      }
    }
    assert.equal(s.wins-s.priorWins,s.gained-s.lost);
  }
}
const receipt={seed,budget,episodes:2048,families,witnesses};
writeFileSync(process.argv[2],JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
