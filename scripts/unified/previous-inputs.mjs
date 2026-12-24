// Rebuild the public menu before every action. No policy is run.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {checked} from './campaign.mjs';
import {read,save,evidence} from './harness.mjs';
import {replay} from './replay.mjs';

export async function menus(id){
  const panel=checked(id+'-native'),games=[];
  for(const row of panel.rows){
    const inputs=[];
    const result=await replay(row,(b,_,i)=>{
      const allowed=[...b.availableActionIds].sort((a,c)=>a-c);
      assert(allowed.includes(row.steps[i].action));
      assert.equal(allowed.length,new Set(allowed).size);
      assert(allowed.every(Number.isSafeInteger));
      inputs.push(allowed);
    });
    assert.equal(result.physical,row.physical);
    assert.equal(result.count,inputs.length);
    games.push({code:row.code,hash:row.hash,opening:row.opening,inputs});
    console.log(games.length,row.code,inputs.length);
  }
  return {id,games};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op]=process.argv.slice(2);
  const data=await menus(id),name=evidence+id+'-inputs.json.gz';
  if(op==='--write')save(name,data);
  assert.deepEqual(read(name),data);
}
