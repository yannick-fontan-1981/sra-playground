// Offline acquisition of stable public observations from the admitted
// development cohort only. The fixtures live outside the engine and Git.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {replay} from './replay.mjs';

export function admitted(input){
  const data=read(join(input,'panel.json.gz'));
  assert.deepEqual(data.rows.map(t=>t.code).sort(),successes);
  const proof=read(join(input,'checked.json.gz'));
  assert.equal(proof.runs.length,successes.length);
  for(const t of data.rows){
    const run=proof.runs.find(r=>r.code===t.code);
    assert(t.finished&&t.won===t.levels&&t.view==='native');
    assert.equal(t.hash,run.hash);
    assert.equal(t.opening.length,64);
    assert.equal(t.steps.length,run.count);
    assert.equal(digest(t.steps),run.hash);
  }
  return data;
}

export async function record(input,output){
  const {rows}=admitted(input);
  let total=0;
  for(const row of rows){
    const name=join(output,row.code+'.json.gz');
    if(existsSync(name)){
      const cache=read(name);
      assert.equal(cache.hash,row.hash);
      assert.equal(digest(cache.examples),cache.digest);
      assert.equal(cache.examples.length,row.steps.length);
    }else{
      const examples=[];
      await replay(row,(before,after,i,t)=>{
        const {action,point}=t;
        examples.push({view:before.frame,menu:before.availableActionIds,
          action,...point&&{point},credit:after.levelsCompleted>before.levelsCompleted,changed:t.changed});
      });
      save(name,{hash:row.hash,digest:digest(examples),examples});
    }
    total+=row.steps.length;
    console.log('admitted',total);
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await record(...process.argv.slice(2));
