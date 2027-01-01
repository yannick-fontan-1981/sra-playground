import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {stamp} from './pipe.mjs';
import {bytes,folder} from './campaign.mjs';
import {sequences} from './signals.mjs';
import {timing,sum,score} from './review.mjs';
import {stages,readers,reconstruct} from './study.mjs';
import {evaluateLedger,segments,reference,bound,outcomes,interaction} from './audit.mjs';

const firstCase=(entries,arms,idx,control,good)=>{
  const row=idx.find(i=>control.every(k=>arms[k][i].credit!==good)&&arms.model[i].credit===good);
  if(row==null)return null;
  return {index:row,case:entries[row],
    contrast:Object.fromEntries(['model',...control].map(k=>[k,arms[k][row]]))};
};
function check(record,options,memory,saved){
  assert.deepEqual(record.options,options);
  assert.equal(stamp(memory??null),record.incoming);
  assert.equal(stamp(saved),record.outgoing);
  assert.equal(bytes(saved),record.size);
  assert.equal(stamp([options,memory,record.rows,saved]),record.digest);
}
export function verify(dir){
  const root=folder(dir);
  function read(k){
    const bytes=readFileSync(join(root,k));
    return JSON.parse(k.endsWith('.gz')?gunzipSync(bytes):bytes);
  }
  const draw=read('draw.json');
  assert.deepEqual(draw.readers,readers);
  assert.deepEqual(draw.stages,stages);
  assert.equal(stamp(draw),read('done.json').draw);
  const {packMs,...sealed}=draw;
  const deck=sequences(draw.seed),entries=deck.targets,ref=entries.map(reference);
  assert.equal(stamp(deck),draw.corpus);
  const index=segments(entries),limits={};
  for(const [name,idx]of Object.entries(index))limits[name]=bound(ref,idx);
  assert.equal(limits.all.n,1536);
  assert.equal(limits.all.groups,128);
  assert.equal(limits.transfer.groups,64);
  const timings={packMs},training={},data={},arms={};
  for(const [key,[source,base,extra]]of Object.entries(stages)){
    const r=read('form-'+key+'.json.gz'),saved=read(key+'.law');
    const before=base?read(base+'.counts'):undefined;
    check(r,{learn:!!source,...extra},before,saved);
    for(const v of Object.values(saved))assert(!Object.hasOwn(v,'receipts'));
    if(source){
      const full=read(key+'.counts');
      assert.equal(stamp(full),r.counts);
      assert.equal(bytes(full),r.retained);
      for(const k of ['effect','means']){
        assert.deepEqual(saved[k].law,full[k].law);
        assert.equal(full[k].events,sum(full[k].receipts.flatMap(t=>t.counts)));
      }
    }
    const records=deck[source]??[];
    const cost=evaluateLedger(records,records.map(reference),r);
    training[key]={n:records.length,won:score(r.rows),memory:saved,bytes:r.size,
      retained:r.retained,reduced:r.outgoing,cache:r.cache,examples:r.length,cacheBytes:r.bytes,
      cost,first:r.rows.findIndex(t=>t.history[0].change==='revised'),digest:r.digest};
    timings['form-'+key]=timing({...r,measures:r.times});
  }
  for(const [name,[options={},base='joint',swap]]of Object.entries(readers)){
    const r=read(name+'.json.gz'),state=reconstruct(read(base+'.law'),swap);
    check(r,options,state,state);
    if(options.cache)assert.equal(training.lookup.cache,r.cache);
    const cost=evaluateLedger(entries,ref,r);
    arms[name]=r.rows;
    const stats=Object.fromEntries(Object.entries(index).map(([key,idx])=>
      [key,outcomes(entries,ref,r.rows,idx,arms.model)]));
    for(const [key,stat]of Object.entries(stats))assert(stat.won<=limits[key].publicLimit);
    data[name]={digest:r.digest,memory:r.incoming,policy:r.options,
      actions:stamp(r.rows.map(t=>t.history.map(s=>s.command??null))),stats,cost};
    timings[name]=timing({...r,measures:r.times});
    const s=stats.transfer;
    console.log(name,stats.all.won,s.won,s.touch,s.wait,s.lostTrial,cost.cuts,cost.branches);
  }
  assert.equal(data.model.digest,data.restored.digest);
  assert.equal(data.early.digest,data.rollback.digest);
  for(const key of ['denied','withoutRead','withoutUse'])
    for(const i of index.all)assert.equal(arms.model[i].history[0].work,arms[key][i].history[0].work);
  const factorial=Object.fromEntries(Object.entries(index).map(([k,idx])=>[k,interaction(arms,idx)]));
  const samples={
    selection:firstCase(entries,arms,index.transfer,['withoutRead','value','cold'],true),
    caution:firstCase(entries,arms,index.transfer,['method','systematic'],true),
    harm:firstCase(entries,arms,index['transfer/opposite'],['withoutRead'],false),
    unknown:firstCase(entries,arms,index['transfer/inverted'],['cold'],false),
    retention:firstCase(entries,arms,index['shear1'],['early','withoutRead'],true)
  };
  const fixed={draw:sealed,training,limits,data,factorial,samples};
  return {digest:stamp(fixed),fixed,timings};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=verify(process.argv[2]);
  console.log('replayed',report.digest);
  if(process.argv[3]==='--save'){
    writeFileSync(process.argv[4],gzipSync(JSON.stringify(report),{level:9}),{flag:'wx'});
  }else if(process.argv[3]==='--compare'){
    const ref=JSON.parse(gunzipSync(readFileSync(process.argv[4])));
    assert.equal(stamp(ref.fixed),ref.digest);
    assert.equal(report.digest,ref.digest);
    console.log('equal');
  }
}
