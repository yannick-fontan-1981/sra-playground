// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './sequence.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='e8f5305d5376cb6c568b66e66da264e02071b617';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U874b-'+k+'.json.gz');
const previous='docs/unified/evidence/U870b-general.json.gz';

import {auditExtent,general as checkEarlier} from './extent-results.mjs';

// Reconstruct the sequences from successive acceptances *after*
// the trajectory. Repeated crossings have to name the same sign.
// The last update at a boundary is a claim only, marked separately.
const same=(a,b)=>String(a)===String(b);
function decode(records){
  const words=records[0].sizes.map(n=>Array(n).fill(null));
  for(const {p,actual}of records){
    for(const [i,j]of p.positions.entries()){
      if(actual[i]!==j+1)continue;
      if(words[i][j]!==null)assert.equal(words[i][j],p.symbol);
      words[i][j]=p.symbol;
    }
  }
  assert(words.every(w=>w.every(v=>v!==null)));
  return words;
}
// Verify projections using literal strings in an independent calculation.
function predict(words,start,sequence,law){
  const full=words.map(w=>w.join(''));
  const partial=full.map((w,i)=>w.slice(0,start[i]));
  for(const k of sequence.map(String)){
    if(full.every((w,i)=>w[partial[i].length]!==k))continue;
    for(const [i,w]of full.entries()){
      const left=partial[i];
      if(left===w)continue;
      if(w[left.length]===k){partial[i]+=k;continue}
      if(law==='independent')continue;
      if(law==='interrupt'){partial[i]='';continue}
      assert.equal(law,'overlap');
      let end=left+k;
      while(!w.startsWith(end))end=end.slice(1);
      partial[i]=end;
    }
  }
  return partial.map(t=>t.length);
}
export function auditSequence(row,challenged=false){
  assert.equal(row.hash,'e73a0e95342ee47747c4a4ac466cc95c9a6175a26500282d488fc97caaed4326');
  assert.deepEqual(row.cost,[5,7,7,9,10,9]);
  assert.equal(row.proof.state,'WIN');
  assert.deepEqual(row.proof.reached,[5,12,19,28,38,47]);
  let begin=0,tests=0,confirmed=0,measured=0,discounted=0,refusals=0,multiple=0,prev;
  const all=[],ruptures=[];
  for(const cut of row.proof.reached){
    const entries=row.events.slice(begin,cut).map(({proof,review},i)=>{
      const {requirements:sizes,readings}=proof.requests.find(t=>t.rel==='registration').information;
      const {planned:p,search}=proof.acquisition;
      assert.equal(p.symbol,p.route[0]);assert.deepEqual(p.positions,readings);
      assert.equal(proof.command.d,p.choices[0]);tests+=Number(p.test);
      if(!i){
        assert(search);
        assert.deepEqual(readings,sizes.map(()=>0));
        assert.equal(p.recalled,begin?4:0);
      }else{
        assert(!search);assert.deepEqual(prev.actual,p.positions);
        assert.deepEqual(prev.revision.model,p.model);
        assert.deepEqual(prev.revision.domains[p.symbol],p.choices);
      }
      const projected=proof.forecasts.find(t=>t.expected?.possible);
      const {possible,next,symbol,choices,finish}=p;
      assert.deepEqual(projected.expected,{possible,next,symbol,choices,finish});
      const received=review.reads.find(t=>t.relation==='registration');
      assert.equal(received.status,'confirmed');
      prev=received;
      if(review.credit){
        assert.equal(begin+i+1,cut);assert(finish);
        assert.equal(projected.change,'credit');
        assert(received.terminal);assert.equal(received.succession.bindings,4);
        assert.deepEqual(next,sizes);
        return {p,actual:next,search,sizes};
      }
      const {actual,revision}=received;
      measured++;
      if(same(actual,next))confirmed++;
      if(revision.erased.length)ruptures.push(begin+i+1);
      if(actual.filter((j,k)=>j===readings[k]+1).length>1)multiple++;
      if(same(actual,readings))refusals++;
      const held=possible.filter(q=>same(q.next,actual));
      assert(held.length);
      assert.deepEqual(revision.model,p.model.filter(k=>held.some(q=>!q.law||q.law===k)));
      return {p,actual,search,sizes};
    });
    const words=decode(entries);
    for(const {p,search,sizes}of entries){
      for(const v of p.possible){
        const expected=v.symbol===null?p.positions:predict(words,p.positions,[v.symbol],v.law);
        assert.deepEqual(v.next,expected);
      }
      if(!search)continue;
      const trials=search.trials;
      assert.deepEqual(search.plan,p.route);
      for(const {result,tests}of trials)for(const t of tests){
        const end=predict(words,p.positions,result.plan,t.rival);
        assert.deepEqual(end,t.last);
        assert.equal(t.complete,same(end,sizes));
      }
      assert(trials.at(-1).tests.every(t=>t.complete));
      for(const t of trials.slice(0,-1)){
        assert(t.tests.some(v=>!v.complete));discounted++;
      }
    }
    all.push(words);
    begin=cut;
  }
  assert.deepEqual(ruptures,[23,31]);assert.equal(measured,41);
  assert.equal(refusals,1);assert.equal(confirmed,40);assert.equal(tests,6);
  assert.equal(discounted,challenged?5:0);
  return {all,tests,measured,confirmed,discounted,multiple,ruptures};
}
function targeted({groups}){
  const r=k=>by(groups,k,'SEQN');
  const full=auditSequence(r('combined'));
  const adverse=auditSequence(r('opposing'),true);
  assert.deepEqual(adverse.all,full.all);
  assert.equal(full.multiple,16);
  assert.deepEqual(Object.keys(contrast).map(k=>r(k).won),
    [0,0,0,0,6,2,2,1,1,6,0,6,2,6,6,6,3,6,6,6,6,0]);
  for(const name of focus){
    const n=k=>by(groups,k,name);
    if(name!=='SEQN'){
      for(const key of Object.keys(contrast).filter(k=>k!=='one'))
        assert.equal(n(key).hash,n('combined').hash);
    }
    for(const key of ['direct','flat','opposite','reverse','rigid','bare','opposing','overlap'])
      assert.equal(n(key).hash,n('combined').hash);
  }
  const m=k=>r(k).won;
  assert.equal(m('combined')-m('succession')-m('synchrony')+m('neither'),6);
  assert.equal(m('opposing')-m('initial')-m('combined')+m('bare'),4);
  assert.deepEqual(r('lean').cost,[5,7,8,10,10,10]);
  assert.equal(r('again').events.at(-1).proof.acquisition.stop,'search-limit');
  const tx=r('opposing').events[19].proof.acquisition.search;
  assert.deepEqual(tx.trials.map(t=>t.result.plan.length),[8,9]);
  assert.deepEqual(tx.trials[0].tests.map(t=>t.complete),[true,false,false]);
  assert.equal(r('initial').steps[5].action,3);
  assert.equal(r('opposing').steps[5].action,1);
  auditExtent(by(groups,'combined','THER'));
}
export function general(summary){
  checkEarlier(summary);
  const {groups}=summary;
  auditSequence(by(groups,'active','SEQN'));
  for(const arm of ['empty','unlinked','passive'])assert.equal(by(groups,arm,'SEQN').won,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
