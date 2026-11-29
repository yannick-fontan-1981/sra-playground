import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { recordTransition, repeatedReturns, reviseSubgoal } from '../src/sic/subgoal-revision.ts';
import { seededDraw } from './p07-access/generator.mjs';

const seed=Number(process.argv[3]??58121319), budget=24, count=1024;
const draw=seededDraw(seed);
function makeEpisode(id,family){
  const length=2+draw(4), route=2+draw(5), delay=1+draw(7);
  const observations=Array.from({length:1+length+route},(_,i)=>`${id}/${draw(10000)}/${i}`);
  const choices=['A','B','C'];
  const preferred=choices.splice(draw(3),1)[0];
  const alternative=choices.splice(draw(2),1)[0];
  return {family,length,route,delay,observations,preferred,alternative,spare:choices[0]};
}
function play(world, revise){
  let position=0, waiting=0, cause, tests=0, firstRevision=null;
  const memory={};
  for(let used=1;used<=budget;used++){
    const available=position===0?[world.preferred,world.alternative,world.spare]:[world.preferred];
    const from=world.observations[position], key=action=>JSON.stringify([from,action]);
    const decision=reviseSubgoal(available,memory,key,revise?cause:undefined);
    const action=decision.choice;
    if(decision.evidence){
      tests++;
      firstRevision??={turn:used,witnesses:decision.evidence.length};
    }
    if(position===0){
      if(action===world.preferred){
        waiting++;
        if(world.family==='delayed'&&waiting===world.delay)position=world.length+1;
        else if(world.family!=='delayed')position=1;
      }else if(action===world.alternative){
        position=world.family==='delayed'?1:world.length+1;
      }else position=1;
    }else if(position<=world.length){
      if(++position>world.length)position=0;
    }else if(++position===world.observations.length)return {won:true,used,tests,firstRevision};
    const to=world.observations[position];
    recordTransition(memory,key(action),{observation:to,reference:String(used)});
    cause=from!==to?repeatedReturns(memory,key(action)):undefined;
  }
  return {won:false,used:budget,tests,firstRevision};
}
const families={};
for(const name of ['closed_route','delayed','shared_prefix']){
  const totals={episodes:count,base:0,candidate:0,gained:0,lost:0,baseActions:0,candidateActions:0,revisions:0};
  for(let i=0;i<count;i++){
    const world=makeEpisode(i,name);
    if(name==='shared_prefix'){
      // Keep the same number of required steps. Place the choice one beat earlier
      // by using the same return for the first movement of both routes.
      world.observations[1]=world.observations[world.length+1];
    }
    const base=play(world,false), candidate=play(world,true);
    totals.base+=Number(base.won);
    totals.candidate+=Number(candidate.won);
    totals.gained+=Number(candidate.won&&!base.won);
    totals.lost+=Number(!candidate.won&&base.won);
    totals.baseActions+=base.used;
    totals.candidateActions+=candidate.used;
    totals.revisions+=candidate.tests;
    if(candidate.firstRevision&&!totals.firstRevision)totals.firstRevision=candidate.firstRevision;
  }
  assert.equal(totals.candidate-totals.base,totals.gained-totals.lost);
  families[name]=totals;
}
writeFileSync(process.argv[2],JSON.stringify({seed,budget,families},null,2)+'\n',{flag:'wx'});
