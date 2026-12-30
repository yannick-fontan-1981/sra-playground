import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {approved,stream} from './semantic-choice-audit.mjs';
import {read,digest,save,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {recorder,matchFields} from '../../src/gsa/factors/context-registration.mjs';
export function register(events){
  assert.equal(events.proof,digest(events.data));
  matchSet(events.data,successes);
  const data=[];
  for(const item of approved()){
    const {code}=item.source;
    const ref=events.data.find(t=>t.code===code);
    assert.equal(ref.source,item.trace.proof);
    const record=recorder(),rows=[];
    let episode=0,undo=0,reset=0,at=0;
    stream(item,true,({v,options,credit})=>{
      const tape=item.trace.events;
      while(typeof tape[at]?.d==='string'){
        if(tape[at].d==='undo')undo++;else if(tape[at].d==='reset')reset++;
        at++;
      }
      assert.equal(tape[at++].d,options[0].c.d);
      const menu=options.map(t=>t.claims.map(c=>[c.path,!!c.other.length]));
      assert.deepEqual(ref.rows[rows.length].menu,menu);
      const stamp=record(v.scene,options);
      rows.push({episode,undo,reset,...stamp});
      if(credit)episode++;
    });
    assert.equal(rows.length,ref.rows.length);
    data.push({code,rows});
  }
  return {source:events.proof,fields:matchFields,data,hash:digest(data)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const record=register(read(process.argv[2]));save(process.argv[3],record);
  console.log(record.source,record.hash,record.data.length);
  console.log(record.data.reduce((stats,t)=>stats.map((v,i)=>v+t.rows.at(-1)[['undo','reset'][i]]),[0,0]));
}
