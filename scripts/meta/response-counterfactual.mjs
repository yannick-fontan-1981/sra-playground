import {ResponseMemory,ResponseEpisode} from '../../src/gsa/response-episode.mjs';
import {challengeOrder} from '../../src/gsa/response-program.mjs';
import {make,path} from './criteria.mjs';
import {save} from './principles.mjs';
import {board} from './method-trials.mjs';
import {commands} from './native-judge.mjs';
import M81 from '../../docs/meta/M81-checkpoint.json' with {type:'json'};
import M83 from '../../docs/meta/M83.json' with {type:'json'};
import M86 from '../../docs/meta/M86.json' with {type:'json'};
import assert from 'node:assert/strict';

// For the open-loop control only, feed the old recorded images whatever
// the new command was. No judge position or artificial credit is supplied.
const normal=new ResponseMemory(M81,{frozen:true});
const reordered=new ResponseMemory(M81,{frozen:true,reorder:true});
function test(t,create,memory,film){
  const game=create(),steps=[],frames=[];
  const episode=new ResponseEpisode(memory);
  let b=board(game.frame,null,0);
  for(let i=0;i<5;i++){
    const offer=episode.suggest(b,commands,t.first);
    if(!offer)break;
    const {command}=offer;
    const o=film?film[i]:game.send(+command.at(-1));
    frames.push(o);
    const next=board(o.frame,o.frames,i+1);
    const result=episode.review(b,command,next,!!o.levelsCompleted);
    steps.push({command,source:b.o.frame_hash,status:result.status,
      forecast:offer.response?.forecast,observed:result.response?.observed?.patch});
    if(result.centre&&!film){
      assert.deepEqual(result.centre,game.position());
      assert.deepEqual(result.origin,create().position());
    }
    b=next;
  }
  return {steps,frames};
}
const native=[],controls=[];
for(const row of [...M83.changes,...M86.changes]){
  const {t,active}=row;
  const create=await make(t);
  const history=active.observations[0].response.history;
  const plan=challengeOrder(history,normal.policy());
  const original=test(t,create,normal);
  const alternate=test(t,create,reordered);
  assert.deepEqual(path(original),active.path);
  assert.notEqual(alternate.steps[2].command,original.steps[2].command);
  assert.equal(alternate.steps.at(-1).status,'response-supported');
  assert.deepEqual(original.steps.slice(0,2),alternate.steps.slice(0,2));
  native.push({source:t.source,plan,original:original.steps,alternate:alternate.steps});
  const same=test(t,create,normal,original.frames);
  const left=test(t,create,reordered,original.frames);
  const right=test(t,create,normal,alternate.frames);
  assert.deepEqual(path(same),path(original));
  for(const c of [left,right])assert.equal(c.steps.at(-1).status,'response-refuted');
  controls.push({source:t.source,same:path(same),firstFilm:left.steps,secondFilm:right.steps});
}
console.log(native.length,'paired interventions',controls.length*2,'crossed films rejected');
save('M84',{native});
save('M85',{controls});
