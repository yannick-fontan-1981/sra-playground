import assert from 'node:assert/strict';
import {test} from 'node:test';
import {verifyDelays} from '../../scripts/unified/proposed-delays.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {projectedCommands,tally,status,sourceRows} from '../../scripts/unified/model-alternatives.mjs';

test('A projected selection uses the predicted position at that point of the program',()=>{
  const p={
    project:{length:3},
    trajectory:{ops:[1,-2,-1],centers:[[2,4],[2,3],[1,1],[2,2]]},
    evidence:{prior:{agents:[0,2]},scope:{states:[{agents:[1,3]},{agents:[1,3]},{agents:[1,3]}]}}
  };
  assert.deepEqual(projectedCommands(p,[1,6]),[{d:1},{d:6,p:[2,2]},{d:6,p:[2,3]}]);
  assert.deepEqual(projectedCommands(p,[1,5]),[{d:1},{d:5},{d:5}]);
  p.evidence.scope.states.shift();
  assert.throws(()=>projectedCommands(p,[1,6]));
});

test('The development source is closed and contains every command in the ten recorded trajectories',()=>{
  const data=sourceRows();
  const sum=f=>data.reduce((n,r)=>n+f(r),0);
  assert.equal(sum(r=>r.gestures),4231);
  const moments=data.flatMap(r=>r.answered.filter(t=>t.prior.proposed&&!t.prior.same));
  assert.equal(moments.length,161);
  assert.equal(moments.filter(t=>t.prior.assessment?.status==='supported').length,106);
});

test('Overlapping opportunities on the same level are not independent successes',()=>{
  const attempt=(at,stop)=>({at,level:1,prior:{commands:[1],controls:{verified:false,live:2,agree:1}},
    result:{stop,observed:['x']},reference:3});
  const a=attempt(1,'unfinished'),b=attempt(2,'credit');
  assert.equal(status(a),'unfinished');
  assert.equal(status(b),'shorter');
  const x=tally([{count:4,trials:[a,b],opportunities:[a,b]}]);
  assert.equal(x.all.tested,2);
  assert.deepEqual(x.first.result,{unfinished:1});
  assert.equal(x.unanimous.tested,0);
});

test('U675 compares the entire supported population, including overlapping and losing alternatives',()=>{
  const report=read('docs/unified/evidence/U675b-model-alternatives.json.gz');
  const rows=sourceRows();
  assert.deepEqual(report.counts,tally(report.data));
  const {gestures,proposals,prefix,attempts,all,first,revalidated}=report.counts;
  assert.deepEqual([gestures,proposals,prefix,attempts],[4231,161,15095,3365]);
  assert.deepEqual([all.tested,first.tested,revalidated.tested],[106,34,27]);
  assert.deepEqual(all.result,{shorter:29,equal:4,longer:37,terminal:8,unfinished:28});
  assert.deepEqual(first.result,{shorter:13,equal:1,longer:6,terminal:4,unfinished:10});
  const symptoms=[];
  for(const [i,r]of report.data.entries()){
    const source=rows[i];
    assert.deepEqual([r.code,r.hash,r.repeat],[source.code,source.hash,true]);
    const where=source.answered.filter(t=>t.prior.proposed&&!t.prior.same&&
      t.prior.assessment.status==='supported');
    assert.deepEqual(r.trials.map(t=>t.at),where.map(t=>t.at));
    for(const t of r.trials){
      assert.equal(digest(t.prior),t.seal);
      assert.deepEqual(t.prior.commands[0],source.answered[t.at-1].prior.proposed);
      assert(t.prior.remaining>=t.prior.commands.length);
      assert.equal(t.reference,source.reached[t.level-1]-t.at+1);
      if(t.result.stop!=='terminal')assert.equal(t.result.observed.length,t.prior.commands.length);
      if(t.prior.commands.length<t.reference)symptoms.push(status(t));
    }
  }
  assert.deepEqual(['shorter','terminal','unfinished'].map(k=>symptoms.filter(t=>t===k).length),[29,2,22]);
});

test('U675 distinguishes a retrospectively short route from a shorter prediction at selection time',()=>{
  const data=read('docs/unified/evidence/U675c-delays.json.gz');
  verifyDelays(data,read('docs/unified/evidence/U675b-model-alternatives.json.gz'));
  assert.deepEqual(data.totals,{comparable:87,shorter:{shorter:21,unfinished:16,terminal:2},
    usedPrefix:{shorter:10,unfinished:1},fresh:{shorter:11,unfinished:15,terminal:2}});
});
