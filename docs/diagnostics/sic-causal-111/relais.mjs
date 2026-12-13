import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {createGameDispatcher} from '../../../src/runtime/native-game-dispatcher.ts';
import assert from 'node:assert/strict';
const dir=process.argv[2];
const {replay}=JSON.parse(gunzipSync(readFileSync(new URL('preuves.json.gz',import.meta.url))));
const cuts=process.argv[3]==='cuts';
const raw=JSON.parse(readFileSync(join(dir,cuts?'sscuts.json':'ssjobs.json')));
const tests=cuts?raw.flatMap(x=>Array.from({length:x.stop-x.start+1},(_,i)=>({...x,stop:x.start+i}))):raw;
const result=[];
for(const {commands,...p} of tests){
  const game=createGameDispatcher(()=>{throw Error('unexpected backend')});
  let b=await game.dispatch({type:'load',code:p.code,level:1});
  const h=createHash('sha256');
  for(const [i,action] of commands.entries()){
    if(i===p.start&&i)assert.equal(h.copy().digest('hex'),p.prior);
    if(i>=p.start&&i<p.stop)continue;
    p.last=i+1;
    if(!b.availableActionIds.includes(action.id)){p.invalid=i+1;break;}
    b=await game.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
    h.update(JSON.stringify([action,b.frame,b.frames,b.level,b.levelsCompleted,b.state]));
    if(replay[p.code].resets.includes(i+1))b=await game.dispatch({type:'reset'});
    if(b.levelsCompleted>=p.level)break;
  }
  result.push({...p,credit:b.levelsCompleted===p.level,trace:h.digest('hex')});
}
writeFileSync(join(dir,cuts?'sscuts.jsonl':'sshandoffs.jsonl'),result.map(r=>JSON.stringify(r)).join('\n')+'\n');
