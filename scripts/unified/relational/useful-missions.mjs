// C examiner. No training sequence, preferred service or experimental
// label is offered to the learner. Each request starts with the same
// previously reconstructed terms for that session.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {population,respond,version} from './contrast-school.mjs';
import {samples,bill,build} from './service-trials.mjs';
import {rules} from './prior-receipts.mjs';
import {cases} from './conditional-stocks.mjs';
import {quality,expected} from './service-workshop.mjs';
import {room,leased} from './sealed-room.mjs';
import {digest,read,save} from '../harness.mjs';

export function pupil(){
  const list=build().manifest.listing.filter(([s])=>s.startsWith('src/')).map(([s])=>s.split('/').at(-1).slice(0,-4));
  return room('useful-reader',list.concat('relevant-partitions','disagreement-value'));
}
export const environment={people:4,links:true};
export const settings={
  purpose:{},none:{max:0},plain:{direct:true},reverse:{reverse:true},
  inherited:{inherited:true},full:{enumerate:true},unfocused:{unfocused:true},
  double:{unfocused:true,max:2},any:{anyDisagreement:true,askRedundant:true},
  first:{guess:true}
};
const partition=(q,terms,limits)=>terms.map(c=>respond(q,c,limits)==='yes');
const intersection=rows=>{
  const valid=rows[0].valid.filter(v=>rows.every(u=>u.valid.includes(v)));
  return {valid,state:valid.length?'yes':rows.every(v=>v.state==='no')?'no':'unknown'};
};

export function verify(t,prior,records,control){
  assert(records.length>0&&records.length<=1+(control.max??1));
  const {sample,origins,privileged}=t;
  let terms=prior.maintain,was;
  const issued=[];
  for(const [turn,r]of records.entries()){
    const {cost,trace,proposal,memory}=r.result;
    bill(cost);
    assert.equal(cost.calls,turn+1);
    assert.equal(cost.spent.probes,turn+Number(!!proposal));
    assert.equal(cost.spent.investigations,cost.spent.probes);
    if(was)for(const [k,v]of Object.entries(was.spent))assert(cost.spent[k]>=v);
    was=cost;
    const options=terms.map(l=>expected(sample,origins,prior.allocate[0],l));
    if(trace?.permission){
      assert(options.every(v=>v.condition!=='unknown'));
      assert.deepEqual(trace.permission,options.map(v=>v.condition==='yes'));
    }
    const contrast=trace?.inquiry;
    if(contrast){
      assert.deepEqual(contrast.wanted,trace.permission);
      for(const row of contrast.cases){
        const seen=partition(row.sample,terms,environment);
        assert.deepEqual(row.forecast,seen);
        const n=seen.filter(Boolean).length;
        assert.equal(row.gain,n*(seen.length-n));
        const unsettled=new Set(),useful=new Set();
        for(const [i,a]of options.entries())for(let j=0;j<i;j++){
          if(a.condition===options[j].condition)continue;
          unsettled.add(i+'-'+j);
          if(seen[i]!==seen[j])useful.add(i+'-'+j);
        }
        assert.equal(row.potential,unsettled.size);
        assert.equal(row.relevant,useful.size);
      }
    }
    if(proposal){
      assert(!memory&&turn+1<records.length);
      assert(!issued.includes(digest(proposal)));
      const v=contrast.cases.find(t=>digest(t.sample)===digest(proposal));
      const rank=control.anyDisagreement||control.unfocused?'gain':'relevant';
      assert(v[rank]>0&&v[rank]===Math.max(...contrast.cases.map(t=>t[rank])));
      issued.push(digest(proposal));
      const answer=respond(proposal,rules('maintain')[t.b],environment);
      terms=terms.filter(c=>respond(proposal,c,environment)===answer);
      assert(terms.length>0);
    }else{
      assert.equal(turn,records.length-1);
      assert.deepEqual(memory,{allocate:prior.allocate,maintain:terms});
      const proof=quality(r.result,intersection(options));
      const actual=quality(r.result,privileged);
      if(!control.guess){
        assert.notEqual(proof,'error');
        assert.notEqual(actual,'error');
      }
      return {proof,actual,memory,issued};
    }
  }
  assert.fail('Missing final response');
}

export async function send(reader,sample,prior,truth,control){
  let message={memory:prior,sample,limits:environment};
  const records=[];
  for(let j=0;j<=Math.min(2,control.max??1);j++){
    const r=await reader.send(message);
    records.push(r);
    if(!r.result.proposal)return records;
    message={received:respond(r.result.proposal,truth,environment)};
  }
  assert.fail('Excessive questions');
}
export async function play(){
  const data=cases(),pop=population(),room=pupil(),roster=Object.keys(settings);
  const laws=rules('maintain');
  const trials=[];
  for(const [i,rows]of data.entries()){
    const {memory,b}=pop[i],batch=samples(rows),runs={};
    for(const name of roster.slice(i%roster.length).concat(roster.slice(0,i%roster.length))){
      const control=settings[name];
      runs[name]=await leased(room,{control},async reader=>{
        const answers=[];
        for(const [k,sample]of batch.entries()){
          const records=await send(reader,sample,memory,laws[b],control);
          verify(rows[k],memory,records,control);
          answers.push(records);
        }
        return answers;
      });
    }
    trials.push({prior:digest(memory),batch:digest(batch),runs});
  }
  return {revision:version(),manifest:room.manifest,trials};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const output=process.argv[2];
  assert(output&&!existsSync(output));
  const data=await play();
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
