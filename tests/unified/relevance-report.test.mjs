import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {balanced,contrasts} from '../../scripts/unified/relational/relevance-report.mjs';
import {dir,checkPrefix} from '../../scripts/unified/relational/relevance-replay.mjs';

const r=read(dir+'report.json.gz'),distinct=read(dir+'contrasts.json.gz');

test('inverting the assignment also reports losses at the same price',()=>{
  const x={forward:['solved','unknown'],backward:['unknown','solved']};
  const y={forward:['unknown','unknown'],backward:['solved','solved']};
  assert.deepEqual(balanced(x,y),{matched:1,inverted:3,win:0,loss:2,both:1,neither:1,errors:0});
  assert.equal(contrasts(['error'],['solved']).errors,1);
  assert.throws(()=>contrasts([],['unknown']));
});
test('a claimed omission must preserve the earlier orders, reply and memory',()=>{
  const stub={queries:['p'],result:{trials:[[1]],outcome:'solved',spent:{probes:2}},memory:{x:1}};
  const row={...stub,checks:[{stop:true}]};
  const full={queries:['p','q'],first:stub.memory,earliest:1};
  checkPrefix(row,full,stub);
  assert.throws(()=>checkPrefix(row,{...full,first:{}},stub));
  assert.throws(()=>checkPrefix(row,{...full,queries:['z','q']},stub));
  assert.throws(()=>checkPrefix(row,{...full,earliest:2},stub));
});
test('only the continuation changes and reservations remain charged',()=>{
  for(const [k,v]of Object.entries(r.totals)){
    assert.equal(v.solved,r.counts.episodes);
    assert.equal(v.wrong+v.errors,0);
    assert.equal(v.queries+v.stopped,r.totals.cold.queries);
    assert.equal(v.charged.probes,r.totals.cold.charged.probes);
    assert.equal(r.pairs[k].newFirst,0);
    assert(v.peak<=32);
  }
  assert.equal(r.totals.exact.known,800);
  assert.equal(r.totals.stable.known,2400);
  for(const [k,v]of [['first','direct'],['change','cold'],['passive','cold'],
      ['reopening','cold'],['stop','release'],['cumulative','change']]){
    assert.deepEqual(r.totals[k].solvedBy,r.totals[v].solvedBy);
    assert.equal(r.totals[k].queries,r.totals[v].queries);
  }
});
test('balanced gains are also present when repeated identical comparisons count once',()=>{
  assert.equal(r.counts.pairedQueries,30816);
  assert.equal(r.match.win,2400);assert.equal(r.match.loss,0);
  assert.equal(distinct.distinct,32);assert.equal(distinct.win,6);assert.equal(distinct.loss,0);
  assert.equal(new Set(distinct.ordered.map(q=>q.id)).size,distinct.distinct);
  for(const k of ['win','loss','both','neither']){
    assert.equal(distinct.ordered.reduce((n,p)=>n+p.value[k]*p.repeats,0),r.match[k]);
  }
  assert.equal(r.pairs.first.vsFull.forward.loss,1248);
  assert.equal(r.pairs.first.vsFull.backward.loss,0);
  assert.equal(r.pairs.second.vsFull.backward.loss,1152);
  assert.equal(r.pairs.second.vsFull.forward.loss,0);
});
