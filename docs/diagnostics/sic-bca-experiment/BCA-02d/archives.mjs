// Chronological prediction pass. No game or scorer import.
import assert from 'node:assert/strict';
import {packets} from '../BCA-02b/flux.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {watch,decide} from './acces.mjs';

const histories={},archives={};
for(const name of ['A-all','B-all','A-without-value','B-without-value']) {
  const file=new URL('../BCA-02/recus/'+name+'.jsonl.gz',import.meta.url);
  const plans=[],log=[],details=[];
  let o,pre,send,seal;
  for await(const {rows,xy} of packets(file)) {
    if(!o) { o=watch(rows); continue; }
    if(xy) {
      pre=o.before();
      send=o.sent(xy);
      seal=id([pre,send]);
      assert.equal(send.frame,pre.frame);
      continue;
    }
    const ret=o.returned(rows);
    assert.equal(id([pre,send]),seal);
    assert.equal(ret.outcome.after,id(rows));
    const {phase,frame,advice,visits,options,facts,cues,missing,original,read,answer,contrast}=pre;
    const summary={phase,frame,advice,visits,options,facts:facts.map(f=>f.returned),cues,missing,
      original:original?.control,read:read?.control,reply:answer.focus,proof:answer.proof?.returned,
      probe:contrast?.proposal,withoutChange:decide(pre,'change').kind,withoutReuse:decide(pre,'reuse').kind};
    let index=plans.findIndex(p=>id(p)===id(summary));
    if(index<0) index=plans.push(summary)-1;
    log.push({plan:index,sent:send.xy,expected:send.kind,result:ret.result,after:ret.outcome.after,
      beforeSeal:seal});
    details.push({pre,send,ret});
    pre=send=null;
  }
  assert.equal(log.length,55);
  assert.equal(send,null);
  const hash=id(details);
  const history={plans,log,facts:details.at(-1).pre.facts};
  if(histories[hash]) assert.deepEqual(history,histories[hash]);
  histories[hash]=history;
  archives[name]=hash;
  if(process.argv.includes('--full')) console.log(JSON.stringify({name,details}));
}
assert.equal(Object.keys(histories).length,2);
if(!process.argv.includes('--full')) console.log(JSON.stringify({archives,histories}));
