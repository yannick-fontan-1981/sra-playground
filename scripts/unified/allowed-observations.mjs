// Cache stable public inputs only, for repetitions of the fixed U687 experiment.
// Closed admissions cannot be requested. Metadata stays in the examiner.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registry,openCode,openFixed} from './discovery-roster.mjs';
import {read,save,digest,game} from './harness.mjs';
import {replay} from './replay.mjs';

export function authorized(code){
  assert.equal(openCode(code).population,'B');
  return openFixed(code);
}
function episode(row,observations){
  const budgets=game.get(row.code).budgets;
  const verified=[];
  let spent=0;
  for(const [i,step]of row.steps.entries()){
    const b=observations[i];
    assert.equal(digest(b),i?row.steps[i-1].after:row.opening);
    assert.equal(step.level,b.level);
    if(!i||step.level!==row.steps[i-1].level)spent=0;
    verified.push({input:{menu:b.availableActionIds,frame:b.frame,remaining:budgets[step.level-1]-spent},
      host:b.state==='GAME_OVER',credit:step.level<(row.steps[i+1]?.level??row.won+1),
      command:Number.isSafeInteger(step.action)?{d:step.action,...step.point&&{p:[step.point.x,step.point.y]}}:{host:step.action}});
    spent++;
  }
  return verified;
}
export function series(root,code){
  const row=authorized(code);
  const packet=read(join(root,code+'.json.gz'));
  assert.equal(packet.hash,row.hash);
  return episode(row,packet.frames);
}
export async function prepare(root){
  for(const {code,population} of registry){
    if(population!=='B')continue;
    const row=authorized(code),frames=[];
    const checked=await replay(row,(before)=>{frames.push(before)});
    assert.equal(checked.count,row.steps.length);
    episode(row,frames);
    save(join(root,code+'.json.gz'),{hash:row.hash,frames});
    console.log(code,frames.length,checked.won);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert(process.argv[2]);
  await prepare(process.argv[2]);
}
