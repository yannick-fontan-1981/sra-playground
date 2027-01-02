// C examiner only. This check reruns every measurement without sharing prefixes.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,read} from '../harness.mjs';
import {applications,cohort,laws} from './facility-examples.mjs';
import {tests,source} from './facility-transfer.mjs';
import {bundle as followup} from './lease-controls.mjs';
import {load} from './aftermath-controls.mjs';
import {bundle,sources,courses,arms,requests,runEpisode} from './relevance-controls.mjs';
import {monitor,relevance,review} from '../../../src/gsa/knowledge/common/future-relevance.mjs';
import {practice} from '../../../src/gsa/knowledge/common/interpret-services.mjs';

const revision='f7d5aad3eac2b2537a85285b52783320b6e8cce7';
const raw=['2a262613e0cc5d44958e0ce868d915ff598c4efd67c02a772a4b88562c779365',
  'bdefc6cbc62c9253794a26f926a64298a5a7dad5661f33251b21f994de627919',
  'b936fccefafbe19f16a97f09e308a30191d7420230a24dec6621d538f50f948c'];
export const dir='docs/unified/evidence/U909b-';
const clean=t=>JSON.parse(JSON.stringify(t));
export function receipts(){
  const [s,a,t]=['study','apply','transfer'].map((k,i)=>{
    const f=read(dir+k+'.json.gz');
    assert.equal(f.revision,revision);
    assert.equal(digest(f),raw[i]);
    return f;
  });
  assert.equal(a.input,raw[0]);assert.equal(t.input,raw[1]);
  assert.deepEqual(s.manifest,bundle().manifest);
  assert.deepEqual(a.manifest,s.manifest);
  assert.deepEqual(t.manifest,followup().manifest);
  assert.deepEqual(Object.keys(s.studies),Object.keys(sources));
  for(const x of [a,t])assert.deepEqual(Object.keys(x.runs),Object.keys(arms));
  assert.equal(a.facilities,digest(applications()));
  assert.deepEqual(a.tests,tests);
  return {s,a,t,revision,raw};
}
export function histories(s,jobs){
  const prior=requests(jobs);
  assert.equal(digest(prior),s.origins);
  for(const [k,[course,settings={},previous]]of Object.entries(sources)){
    const {memory,logs}=s.studies[k].result;
    const m=monitor(previous?s.studies[previous].result.memory:[],settings);
    let j=0;
    for(const pair of courses[course]){
      for(const i of pair)assert.deepEqual(logs[j++].result,clean(m.consider(prior[i])));
      m.boundary();
    }
    assert.equal(logs.length,j);assert.deepEqual(memory,m.save());
  }
}

export function checkPrefix(row,full,stop){
  const suppressed=row.checks.some(c=>c.stop);
  const previous=suppressed?stop:full;
  assert.deepEqual(row.queries,previous.queries);
  assert.deepEqual(row.memory,previous.memory);
  assert.deepEqual(row.result.trials,previous.result.trials);
  assert.equal(row.result.outcome,previous.result.outcome);
  assert.equal(row.result.spent.probes,row.queries.length+Number(suppressed));
  if(suppressed){
    assert.equal(full.earliest,row.queries.length);
    assert.deepEqual(full.queries.slice(0,full.earliest),row.queries);
    assert.deepEqual(full.first,row.memory);
  }
}

export async function replay(){
  const {s,a}=receipts(),jobs=cohort(),set=applications(),{trained}=load();
  const old=read('docs/unified/evidence/U907b-controls.json.gz');
  assert.equal(digest(trained),a.calibration);
  histories(s,jobs);
  for(const [k,[origin,settings={}]]of Object.entries(arms)){
    const terms=origin?s.studies[origin].result.memory:[];
    const rows=a.runs[k].result;
    let i=0;
    for(const law of laws){
      const {model}=source(trained.runs,'live',law);
      const pupil=practice(model,{}),decide=relevance(terms,settings);
      for(const {bench}of set)for(const t of tests){
        let session;
        const local={send(input){
          if(!session)session=review(pupil.episode(input),decide,settings);
          return {result:input.sample?session.step():session.step(input)};
        }};
        const record=await runEpisode(local,jobs[t],bench,law);
        assert.deepEqual(rows[i],clean(record));
        checkPrefix(rows[i],old.runs.both.result[i],old.runs.stop.result[i]);
        i++;
      }
      assert.deepEqual(pupil.memory,model);
    }
    assert.equal(i,rows.length);
    console.log(k,i);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await replay();
