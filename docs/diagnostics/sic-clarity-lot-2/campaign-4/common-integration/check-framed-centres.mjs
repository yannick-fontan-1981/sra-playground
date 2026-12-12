// Independent check of the public pixels for the stationary-room review.
// Usage: node check-framed-centres.mjs path/to/CATR/native.jsonl.audit.jsonl.gz
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
const totals = { replies:0, tracked:0, occupied:0, empty:0 };
const squares = (grid,[x,y]) => {
  assert.ok(Number.isInteger(x) && Number.isInteger(y) && y>0 && x>0);
  const patch=grid.slice(y-1,y+2).flatMap(line=>line.slice(x-1,x+2));
  assert.equal(patch.length,9);
  return patch;
};
for await (const line of createInterface({input:createReadStream(process.argv[2]).pipe(createGunzip())})) {
  const entry=JSON.parse(line);
  const check=entry.receipt?.nativeCheck;
  const record=check?.observationFacts;
  if(entry.kind!=='action'||record?.schema!=='sic.framed-trial.v1')continue;
  assert.equal(record.beforeRef,entry.decisionRef);
  assert.equal(record.afterRef,check.observationRef);
  totals.replies++;
  const before=entry.publicBefore.frame, after=entry.publicAfter.frame;
  for(const room of record.rooms) {
    totals.tracked++;
    assert.deepEqual(room.from,room.to);
    const body=squares(after,room.to);
    assert.equal(new Set(body).size,1);
    assert.deepEqual(body,squares(before,room.from));
    if(!room.frame)continue;
    const filled=new Set(squares(after,room.frame)).size===1;
    assert.equal(filled,room.frame.every((n,i)=>n===room.to[i]));
    totals[filled?'occupied':'empty']++;
  }
}
assert.deepEqual(totals,{replies:61,tracked:532,occupied:214,empty:73});
console.log(JSON.stringify(totals));
