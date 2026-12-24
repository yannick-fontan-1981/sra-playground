// Replay journal evidence from outcomes alone. This file never supplies player data.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const root='docs/unified/evidence/';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const gz=p=>JSON.parse(gunzipSync(readFileSync(p)));
const load=id=>new Map(gz(root+id+'-runs.json.gz').rows.map(r=>[r.code,r]));
const archive=process.argv[2], path=root+'U23-journals.json.gz';
const all=load('U22-world'), withdrawn=load('U22-fragments'), ref=load('U19-native');
function get({code,view,policy,receipt}) {
  const raw=gz(archive+'/'+view+'/'+policy+'/'+code+'.json.gz');
  assert.equal(hash(raw.receipt),receipt);
  return raw.receipt.unified.knowledge;
}
const journals=archive?Object.fromEntries([...all.values(),...withdrawn.values()].map(r=>[r.receipt,get(r)])):gz(path);
function tally(entries){
  const out={};
  for(const x of entries)for(const [k,v] of Object.entries(x))out[k]=(out[k]??0)+v;
  return out;
}
function inspect(r){
  const {journal,claims,witnesses,stats}=journals[r.receipt], k=new Knowledge(journal);
  assert.equal(hash(k.checkpoint()),hash(journal));
  assert.equal(k.keys.size,claims);
  assert.equal(k.beliefs.proofs.size,witnesses);
  const {decisions:d}=r;
  assert.equal(r.hash,ref.get(r.code).hash);
  const after=new Map(d.map((v,i)=>[v.receipt.after,i]));
  assert.equal(after.size,d.length);
  const history=new Map(), row=[];
  const states={};
  for(const id of k.keys.values()){
    const a=k.meaning(id).relation+'/'+k.status(id).state;
    states[a]=(states[a]??0)+1;
  }
  for(const proof of k.beliefs.proofs.values()){
    const s=proof.source, t=after.get(s.ref), prior=d[t].exchange;
    assert.equal(prior.author,s.author);
    assert.equal(prior.command,s.action);
    assert.equal(prior.source,s.before);
    assert.equal(s.kind==='credit',d[t].receipt.credit);
    if(s.contrast)assert(after.get(s.contrast)<t);
    const id=proof.claim.replace('against/','');
    if(!history.has(id))history.set(id,[]);
    history.get(id).push({at:t,agrees:id===proof.claim});
  }
  for(const [i,v] of d.entries()){
    const {confirmed,refuted,unresolved,controls=[]}=v.receipt.subscribers.world;
    const tests=v.exchange.expectations.world.tests;
    assert.equal(tests.length,confirmed+refuted+unresolved);
    const q={confirmed,refuted,unresolved,controls:controls.length,issued:tests.length,reuse:0};
    for(const t of tests){
      const before=history.get(t.id).filter(x=>x.at<i);
      assert(before.length>0,'absent prior observations');
      assert(before.every(x=>x.agrees===(t.kind==='contact'?t.expected:true)),'cherry-picked evidence');
      if(t.kind==='contact'&&r.steps[before.at(-1).at].level!==r.steps[i].level)q.reuse++;
    }
    row.push(q);
  }
  const checks=tally(row);
  for(const key of ['confirmed','refuted','unresolved','issued','reuse'])assert.equal(checks[key],stats[key]);
  const cross=row.findIndex(q=>q.reuse);
  return {code:r.code,claims,witnesses,states,checks, ...(cross<0?{}:{firstReuse:cross+1}),log:hash(journal)};
}
const wide=[...all.values()].map(inspect);
const paired=[...withdrawn.values()].map(r=>({code:r.code,fragments:inspect(r),shared:wide.find(s=>s.code===r.code)}));
const methods=rows=>tally(rows.map(r=>r.algebra));
const calls=methods([...all.values()]),baseline=methods([...all.keys()].map(code=>ref.get(code)));
const delta=Object.fromEntries(Object.keys(calls).filter(k=>!baseline[k]).sort().map(k=>[k,calls[k]]));
const summary={pathsChanged:0,newlyObserved:delta,
  totals:tally(wide.map(r=>r.checks)),states:tally(wide.map(r=>r.states)),
  paired:Object.fromEntries(['fragments','shared'].map(side=>[side,tally(paired.map(r=>r[side].checks))]))};
const out={summary,wide,withdrawn:paired.map(x=>x.fragments)};
if(archive){
  writeFileSync(path,gzipSync(JSON.stringify(journals),{level:9}));
  writeFileSync(root+'U23-world.json',JSON.stringify(out,null,2)+'\n');
}else assert.deepEqual(out,JSON.parse(readFileSync(root+'U23-world.json')));
console.log(summary);
