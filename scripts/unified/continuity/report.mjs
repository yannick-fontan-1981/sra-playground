// Recompute outcomes and check withdrawals from saved trajectories. Costs
// by wall clock stay outside the reproducible digest.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {stamp} from './pipe.mjs';
import {folder,curriculum,mixed,learning,evaluation,bytes} from './campaign.mjs';
import {audit,timing,score,group,splits,difference,ledger,certificate,pairCheck,sum} from './review.mjs';

function compact(row){
  return {images:row.images,credit:row.credit,steps:row.history.map(s=>{
    const {role,facts,command,origin,preserve,forecast,grounds,attached,need,chain,
      possible,branches,spent,observation,seal}=s;
    return {role,facts,command,origin,preserve,forecast,grounds,attached,need,chain,possible,
      branches,spent,observation,seal};
  })};
}
function first(index,deck,arms,witnesses){
  const base=arms.model;
  const found=index.find(i=>witnesses.every(([name,sign])=>
    sign===1?base[i].credit&&!arms[name][i].credit:sign===-1?!base[i].credit&&arms[name][i].credit:
      base[i].credit===arms[name][i].credit));
  if(found===undefined)return null;
  const keys=['model',...witnesses.map(t=>t[0])];
  return {i:found,entry:deck[found],cases:Object.fromEntries(keys.map(k=>[k,compact(arms[k][found])]))};
}
function compare(index,arms){
  return Object.fromEntries(Object.keys(arms).map(name=>[name,
    Object.fromEntries(Object.entries(index).map(([group,idx])=>[group,difference(arms[name],arms.model,idx)]))]));
}
export function review(dir){
  const root=folder(dir);
  const read=k=>JSON.parse(readFileSync(join(root,k),'utf8'));
  const result=k=>JSON.parse(gunzipSync(readFileSync(join(root,k+'.json.gz'))));
  const draw=read('draw.json'),done=read('complete.json');
  assert.equal(stamp(draw),done.id);
  assert.deepEqual(draw.learners,Object.keys(learning));
  assert.deepEqual(draw.readers,Object.keys(evaluation));
  const {packMs,...sealed}=draw;
  const schedule=curriculum(draw.seed),deck=schedule.targets,index=splits(deck);
  assert.equal(stamp(schedule),draw.seal);
  const verification=certificate(deck);
  const acquire={},arms={},data={},time={packMs};
  let cacheHash;
  for(const [name,{examples,base,natural,cache}] of Object.entries(learning)){
    const entries=schedule[examples]??[];
    const r=result(name),law=read(name+'.law');
    assert.deepEqual(r.options,{expect:true,join:true,learn:!!examples,active:!!examples&&!natural,collectCache:!!cache});
    assert.deepEqual(law,r.state);
    assert.equal(r.incoming,stamp(base?read(base+'.counts'):null));
    assert(!Object.hasOwn(law,'receipts'));
    if(examples){
      const counts=read(name+'.counts');
      assert.equal(r.receipts,stamp(counts));
      assert.deepEqual(counts.law,law.law);
      assert.equal(sum(counts.receipts.flatMap(p=>p.counts)),law.events);
      assert.equal(r.size,bytes(counts));
    }
    if(cache)cacheHash=r.cacheDigest;
    const h=audit(entries,r,law);
    acquire[name]={n:r.rows.length,won:score(r.rows),law,bytes:bytes(law),updateBytes:r.size,
      firstRevision:h.findIndex(s=>s.revision==='revised'),revised:h.flatMap((s,i)=>
        ['proposed','revised'].includes(s.revision)?[[i,s.version]]:[]),
      incoming:r.incoming,out:stamp(law),receipts:r.receipts,stored:r.stored,
      cacheSize:r.cacheSize,cacheDigest:r.cacheDigest,cost:ledger(h),result:r.result};
    time[name]=timing(r);
  }
  for(const [name,{load='XY',options,mix}] of Object.entries(evaluation)){
    const r=result(name);
    assert.deepEqual(r.options,{expect:true,join:true,...options});
    const original=read(load+'.law'),law=mix?mixed(original):original;
    assert.equal(r.bytes,bytes(law));
    assert.equal(r.incoming,stamp(law));
    if(options?.cache)assert.equal(cacheHash,r.cacheDigest);
    const h=audit(deck,r,law);
    pairCheck(deck,r.rows);
    arms[name]=r.rows;
    const stats=Object.fromEntries(Object.entries(index).map(([k,idx])=>[k,group(deck,idx,r.rows)]));
    data[name]={digest:r.result,incoming:r.incoming,policy:r.options,cost:ledger(h),stats,
      cacheHits:h.filter(t=>t.origin==='same-context').length,
      outcomes:stamp(r.rows.map(t=>t.credit)),
      actions:stamp(r.rows.map(t=>t.history.map(s=>s.command??null)))};
    time[name]=timing(r);
    console.log(name,stats.all.won,stats['shear/latent'].won,stats.all.measures);
  }
  assert.equal(data.model.digest,data.restoredBoth.digest);
  assert.equal(data.afterX.digest,data.restored.digest);
  for(const name of ['passive','unbound','noMeasure'])for(const i of index.all){
    const a=arms.model[i].history[0],b=arms[name][i].history[0];
    assert.equal(a.observation,b.observation);
  }
  for(const i of index.all)
    assert.equal(arms.model[i].history[0].consult,arms.mute[i].history[0].consult);
  const relative=compare(index,arms);
  const trials=[['cold','afterX'],['cold','afterY'],['cold','afterT'],['localX','afterX'],
    ['localY','afterY'],['localT','afterT'],['plain','composition'],['plain','expect'],
    ['plain','model'],['cold','model'],['afterY','oppositeOrder']];
  const controls=Object.fromEntries(trials.map(([a,b])=>[a+'-'+b,
    Object.fromEntries(Object.entries(index).map(([k,idx])=>[k,difference(arms[a],arms[b],idx)]))]));
  const factorial=Object.fromEntries(Object.entries(index).map(([k,idx])=>{
    const s=['plain','composition','expect','model'].map(n=>data[n].stats[k].won);
    const patterns={};
    for(const i of idx){
      const key=['plain','composition','expect','model'].map(n=>+arms[n][i].credit).join('');
      patterns[key]=(patterns[key]??0)+1;
    }
    return [k,{s,interaction:s[3]-s[1]-s[2]+s[0],patterns}];
  }));
  const cases={
    junction:first(index['shear/latent'],deck,arms,[['composition',1],['expect',1],['cold',1],['passive',1]]),
    revision:first(index.new1,deck,arms,[['afterX',1]]),
    retained:first(index.new0,deck,arms,[['afterY',1]]),
    danger:first(index.hazard,deck,arms,[['cold',-1]]),
    contradiction:first(index.inverse,deck,arms,[['cold',-1]]),
    delay:first(index.late,deck,arms,[['once',1]])};
  const fixed={draw:sealed,verification,acquire,data,factorial,relative,controls,cases};
  return {digest:stamp(fixed),fixed,time};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=review(process.argv[2]);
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
