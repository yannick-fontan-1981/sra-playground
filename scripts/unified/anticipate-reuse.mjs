// Ask whether to reuse an operation. The label describes the later
// decision of a previously successful agent, not a reward.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {circumstances,channel} from '../../src/gsa/factors/repeat-circumstances.mjs';
import {fitCircumstances,estimate} from '../../src/gsa/factors/learn-circumstances.mjs';
const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function extract(examples,events){
  const pairs=[];
  let previous,run=0,before=scan(examples[0].view);
  assert.equal(examples.length,events.length);
  for(const [i,step]of examples.entries()){
    const c=command(step),next=examples[i+1],after=next&&scan(next.view);
    if(!step.credit&&Number.isInteger(c.d)){
      const facts=circumstances(before,c,after,{previous,run,menu:next.menu});
      assert(facts);
      const other=command(next),correct=sameCommand(c,other);
      const receipt=events[i].receipt;
      assert.equal(correct,receipt.reason==='repeat');
      if(Number.isInteger(other.d)){
        assert.notEqual(receipt.reason,'recovery');
        pairs.push({i,facts,correct,kind:channel(c)});
      }else assert.equal(receipt.reason,'recovery');
      run=previous&&sameCommand(previous,c)?run+1:1;
      previous=c;
    }else{previous=undefined;run=0}
    before=after;
  }
  return pairs;
}
export function capture(path){
  const s=read(evidence+'U511b-streams.json.gz');
  assert.equal(digest(s.data),s.summary.proof);
  const records=s.data.map(({code,source,events})=>{
    const d=read(join(path,code+'.json.gz'));
    assert.equal(d.hash,source);assert.equal(digest(d.examples),d.digest);
    return {code,items:extract(d.examples,events)};
  });
  const a=records.flatMap(w=>w.items);
  assert.equal(a.length,s.summary.pairs-s.summary.issued.recovery);
  assert.equal(sum(a,t=>+t.correct),s.summary.issued.repeat);
  return {summary:{parent:s.summary.proof,proof:digest(records),n:a.length},records};
}
const methods={channel:['channel'],past:['channel','history'],reply:['channel','history','response'],
  repeat:['channel','history','response','continue'],inverse:['channel','history','response','reverse']};
export function learn(records,p,identities){
  const {sets}=exclusions(identities);
  const groups=[],answers=[];
  for(const excluded of new Set(sets.values())){
    const test=records.filter(t=>excluded.has(t.code)),train=records.filter(t=>!excluded.has(t.code));
    if(!test.length)continue;
    const trees={};
    for(const [name,terms]of Object.entries(methods)){
      const baskets=train.map(w=>w.items.map(({correct,facts})=>[{
        facts:facts.filter(k=>terms.includes(k.split('/')[0])),correct}]));
      trees[name]=fitCircumstances(baskets,{depth:Math.max(...p.depths),minimum:p.minSources});
    }
    groups.push({test:test.map(t=>t.code),train:train.map(t=>t.code),trees});
    for(const {code,items}of test){
      assert(train.every(z=>!sets.get(code).has(z.code)));
      const results=items.map(({i,kind,facts,correct})=>{
        const scores={never:0,always:1,again:+facts.includes('history/continuing'),base:trees.channel.p};
        for(const [name,t]of Object.entries(trees))for(const depth of p.depths){
          if(!depth)assert(Math.abs(scores.base-t.p)<1e-10);
          else scores[name+depth]=estimate(t,facts,depth);
        }
        return {i,kind,correct,scores};
      });
      answers.push({code,results});
    }
  }
  assert.deepEqual(records.map(w=>w.code).sort(),answers.map(w=>w.code).sort());
  return {groups,answers};
}
const avg=(a,f)=>sum(a,f)/(a.length||1);
const good=(t,k)=>(t.scores[k]>.5)===t.correct;
export function report(data){
  const a=data.flatMap(w=>w.results),methods={};
  const worlds=data.filter(w=>w.results.length);
  for(const key in a[0]?.scores){
    const decisions=a.filter(t=>t.scores[key]>.5),right=decisions.filter(t=>t.correct).length;
    const loss=t=>(+t.correct-t.scores[key])**2;
    const changes=worlds.map(w=>sum(w.results,t=>+good(t,key)-(+good(t,'reply4'))));
    const net=changes.reduce((s,x)=>s+x,0);
    methods[key]={predicted:decisions.length,right,correct:sum(a,t=>+good(t,key)),
      error:avg(worlds,w=>avg(w.results,loss)),pooled:avg(a,loss),
      new:sum(a,t=>+(good(t,key)&&!good(t,'reply4'))),lost:sum(a,t=>+(!good(t,key)&&good(t,'reply4'))),
      net,better:changes.filter(x=>x>0).length,worse:changes.filter(x=>x<0).length,
      withoutBest:net-Math.max(0,...changes)};
  }
  return {n:a.length,worlds:worlds.length,repeat:a.filter(t=>t.correct).length,methods};
}
export function main(path){
  const p=read(evidence+'U518a-protocol.json'),file=evidence+'U518b-anticipation.json.gz';
  const {identities}=read(evidence+'U28-bank.json.gz');
  const inputs=process.argv.includes('--reuse')?read(file):capture(path);
  assert.equal(digest(inputs.records),inputs.summary.proof);
  if(process.argv.includes('--save'))save(file,inputs);
  const result=learn(inputs.records,p,identities);
  const {answers}=result;
  const select=k=>report(answers.map(w=>({...w,results:w.results.filter(t=>t.kind===k)})));
  const summary={protocol:digest(p),exclusions:digest(identities),parent:inputs.summary.proof,proof:digest(result),
    all:report(answers),move:select('move'),point:select('point'),press:select('press')};
  if(process.argv.includes('--save')){
    save(evidence+'U518c-reuse.json.gz',{summary,...result});save(evidence+'U518c-reuse.json',summary);
  }
  for(const [k,t]of Object.entries(summary.all.methods))
    console.log(k,t.predicted,t.right,t.correct,t.net,t.error.toFixed(4),t.better,t.worse);
}
if(import.meta.main)main(process.argv[2]);
