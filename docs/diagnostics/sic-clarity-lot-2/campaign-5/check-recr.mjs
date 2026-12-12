// Diagnostic fixture. Read the original L1 archive, without invoking the solver.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

function componentSizes(points) {
  const pending = new Set(points.map(([x,y]) => x + ',' + y));
  const sizes = [];
  while (pending.size) {
    const queue = [pending.values().next().value];
    pending.delete(queue[0]);
    for (const key of queue) {
      const [x,y] = key.split(',').map(Number);
      for (const [i,j] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
        const adjacent = i + ',' + j;
        if (pending.delete(adjacent)) queue.push(adjacent);
      }
    }
    sizes.push(queue.length);
  }
  return sizes.sort((a,b)=>b-a);
}

const expected = new Map([[31,[23,55,13,109]],[62,[13,55,15,109]],[123,[23,55,15,184]]]);
const rows = gunzipSync(readFileSync(process.argv[2])).toString('utf8').trim().split('\n')
  .map(line => JSON.parse(line)).filter(row => row.kind === 'action');
const digest = board => createHash('sha256').update(JSON.stringify(board)).digest('hex').slice(0,16);
for (const [n,[column,row,regions,largest]] of expected) {
  const r = rows[n-1], s = r.summary, next = rows[n], target = s.choice.facts.target;
  assert.equal(r.sourceSha,'bdb3c184bbfdb9cd1a26e931571075f5c1c4da31');
  assert.equal(r.game,'RECR');
  assert.equal(r.sequence,n);
  assert.equal(next.sequence,n+1);
  assert.equal(r.level,next.level);
  assert.deepEqual(r.command,{id:6,data:{x:column-1,y:row-1}});
  assert.deepEqual(target.command.data,r.command.data);
  assert.deepEqual(target.shape,{color:0,area:32});
  assert.equal(s.choice.capturedAt.sequence,n-1);
  assert.equal(s.choice.capturedAt.observationRef,r.decisionRef);
  assert.ok(s.choice.evidence.includes(r.decisionRef));
  const before=r.publicBefore, after=r.publicAfter;
  const ref=r.receipt.nativeCheck.observationRef;
  assert.equal(ref,next.decisionRef);
  assert.equal(ref,s.reasoning.evidenceRef);
  assert.ok(r.decisionRef.endsWith(':frame:'+digest(before.frame)));
  assert.ok(ref.endsWith(':frame:'+digest(after.frame)));
  assert.deepEqual(after.frame,next.publicBefore.frame);
  assert.deepEqual(before.availableActionIds,[5,6,7]);
  assert.deepEqual(after.availableActionIds,before.availableActionIds);
  assert.deepEqual([before.palette[0],after.palette[3]],['#FFFFFF','#666666']);
  const [x0,y0,x1,y1]=target.box;
  const crop=board=>board.slice(y0,y1+1).map(line=>line.slice(x0,x1+1));
  assert.deepEqual(crop(before.frame),s.proof.before);
  assert.deepEqual(crop(after.frame),s.proof.after);
  const changes=[], local=[];
  for (const [y,line] of before.frame.entries()) for(const [x,pixel] of line.entries()) {
    if(pixel===after.frame[y][x]) continue;
    changes.push([x,y]);
    if(x>=x0&&x<=x1&&y>=y0&&y<=y1) {
      assert.equal(pixel,0);
      assert.equal(after.frame[y][x],3);
      local.push([x,y]);
    }
  }
  assert.equal(before.frame[row-1][column-1],0);
  assert.equal(after.frame[row-1][column-1],3);
  assert.deepEqual(componentSizes(local),[32]);
  const sizes=componentSizes(changes);
  assert.equal(sizes.length,regions);
  assert.equal(sizes[0],largest);
  console.log(JSON.stringify({game:r.game,action:n,column,row,local:local.length,regions,largest,inputs:after.availableActionIds}));
}
