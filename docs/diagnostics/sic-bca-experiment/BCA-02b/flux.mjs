import {createReadStream} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {id} from './indices.mjs';
import {observe} from './observateur.mjs';

// Read only public observations and the dispatch line. Skip annotations,
// family state and even ticket contents. Do not parse the rest of the file.
export async function* packets(path) {
  const input=createReadStream(path).pipe(createGunzip());
  const lines=createInterface({input,crlfDelay:Infinity});
  for await(const line of lines) {
    if(line.startsWith('{"type":"view",')) {
      const {packet,image,hash}=JSON.parse(line);
      assert.equal(id(packet),hash);
      assert.equal(id(packet.frame),image);
      assert.deepEqual(packet.availableActionIds,['WIN','GAME_OVER'].includes(packet.state)?[]:[6]);
      yield {rows:packet.frame};
    } else if(line.startsWith('{"type":"dispatch",')) {
      const {action:{id:kind,data:{x,y}}}=JSON.parse(line);
      assert.equal(kind,6);
      yield {xy:[x,y]};
    }
  }
}

export async function replay(path) {
  let observers,plans,predictions;
  const journal=[];
  for await(const {rows,xy} of packets(path)) {
    if(!observers) {
      assert.ok(rows);
      observers=['all','without-gain','without-retention','without-value'].map(mask=>observe(rows,mask));
      plans=observers.map(o=>o.consider());
    } else if(xy) {
      assert.ok(!predictions);
      predictions=observers.map(o=>o.predict(xy));
    } else {
      assert.ok(predictions);
      const outcomes=observers.map(o=>o.update(rows));
      journal.push({plans,predictions,outcomes});
      predictions=null;
      plans=observers.map(o=>o.consider());
    }
  }
  assert.ok(!predictions);
  return journal;
}
