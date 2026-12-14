import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {batches} from './archives.mjs';
import {games} from './games.mjs';
const records=readFileSync(new URL('origine.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).map(l=>JSON.parse(l));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const visible=b=>hash([b.frame,b.availableActionIds,b.level,b.levelsCompleted,b.state]);
const results=[];
for (const {code,repeated} of records) {
  if(!repeated.length) continue;
  const {effects,trace,levels,recoveries}=batches.find(r=>r.code===code);
  assert.deepEqual(recoveries,{reset:0,undo:0});
  const commands=effects.map(([id,data])=>({id,...(data?{data}:{})}));
  async function play(at=-1,substitute){
    let b=await games.dispatch({type:'load',code,level:1});
    const h=createHash('sha256'), views=[visible(b)], packets=[];
    for (const [i,original] of commands.entries()){
      const move=i+1===at?substitute:original;
      if(!b.availableActionIds.includes(move.id) || b.levelsCompleted===levels) break;
      b=await games.dispatch({type:'action',actionId:move.id,...(move.id===6?{data:move.data}:{})});
      const outcome=[b.frame,b.frames,b.level,b.levelsCompleted,b.state];
      h.update(JSON.stringify([move,...outcome]));
      views.push(visible(b));
      packets.push(hash(outcome));
    }
    return {views,packets,credits:b.levelsCompleted,digest:h.digest('hex')};
  }
  const original=await play();
  assert.equal(original.digest,trace);
  for(const {earlier,now} of repeated){
    assert.equal(original.views[earlier-1],original.views[now-1]);
    assert.equal(original.views[earlier],original.views[now]);
    // The earlier transition could have been known by the time of 'now'.
    // The selection of this test itself is retrospective.
    const alt=commands[earlier-1], target=commands[now-1];
    assert.notDeepEqual(alt,target);
    const actual=await play(now,alt);
    assert.deepEqual(actual.packets.slice(0,now-1),original.packets.slice(0,now-1));
    const mismatch=(a,b)=>a.findIndex((v,i)=>v!==b[i]);
    const first=mismatch(original.views,actual.views);
    const frames=mismatch(original.packets,actual.packets);
    const row={code,earlier,now,alt,target,firstView:first<0?null:first,firstPacket:frames<0?null:frames+1,
      credits:actual.credits,levels,trace:actual.digest};
    console.log(code,earlier,now,row.firstView,row.firstPacket,row.credits);
    results.push(row);
  }
}
assert.equal(results.length,15);
writeFileSync(process.argv[2],results.map(v=>JSON.stringify(v)).join('\n')+'\n');
