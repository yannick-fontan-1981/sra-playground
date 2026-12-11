import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const root = 'docs/diagnostics/sic-clarity-lot-4', work = root + (process.argv[4] === '8' ? '/pass-8' : process.argv[4] === '7' ? '/pass-7' : process.argv[4] === '6' ? '/pass-6' : process.argv[4] === '5' ? '/pass-5' : '/pass-4');
const { groups, tests, series } = JSON.parse(readFileSync(work+'/request.json'));
const sample = JSON.parse(readFileSync(work+'/focus.json'));
const [batch,out] = process.argv.slice(2), games = groups[Number(batch)];
assert.ok(games?.length && games.every(g=>/^[A-Z0-9]{4}$/.test(g)));
mkdirSync(out,{recursive:true});
const run = (...args) => execFileSync(process.execPath,args,{stdio:'inherit'});
writeFileSync(out+'/batch.json',JSON.stringify({games,series,tests,replay:true}));
run('scripts/sic-clarity-lot-4-series.mjs',out+'/batch.json',out);
const receipt=JSON.parse(readFileSync(out+'/receipt.json'));
assert.ok(receipt.validationPassed);
const focused={}, fields=['reason','expectation','result'];
for(const game of games) {
  if(!sample[game]) continue;
  const archive = readdirSync(root).filter(dir=>/^series-(1[89]|2[0-8])$/.test(dir))
    .map(dir=>join(root,dir,game+'-review.json.gz')).find(file=>{try{readFileSync(file);return true;}catch{return false;}});
  const baseline = archive ?? join(root,'series-13',game+'-full-4f9d2632.json.gz');
  const old = game==='SK48' ? null : JSON.parse(gunzipSync(readFileSync(baseline))).rows;
  const {rows}=JSON.parse(readFileSync(out+'/'+game+'-review.json'));
  if(old) assert.equal(old.length,rows.length);
  const seen=new Map(), compact=[], levels={}, differences=[];
  for(const [i,r] of rows.entries()){
    assert.equal(r.sequence,i+1);
    const ref=r.receipt.nativeCheck?.observationRef;
    if(i) {
      assert.equal(r.beforeSha256,rows[i-1].afterSha256);
      assert.equal(rows[i-1].receipt.nativeCheck?.observationRef,r.decisionRef);
    }
    seen.set(r.decisionRef,i);
    assert.ok(ref && !seen.has(ref));
    assert.equal(r.choice.capturedAt.sequence,i);
    assert.equal(r.choice.capturedAt.observationRef,r.decisionRef);
    assert.equal(r.choice.capturedAt.level,r.level);
    for (const key of r.choice.evidence) assert.ok(seen.has(key),game+' unknown ref A'+(i+1));
    const prev=old?.[i];
    if(prev){
      for(const k of ['beforeSha256','afterSha256','sequence','level']) assert.equal(r[k],prev[k],game+' A'+(i+1)+' '+k);
      for(const k of fields){
        assert.equal(r.legacy[k],prev.fields?.[k]?.legacy??prev.legacy?.[k]??null,game+' A'+(i+1)+' '+k);
        if(r.composed[k] !== (prev.fields?.[k]?.composed??prev.composed?.[k]??null)) differences.push([i+1,k]);
      }
    }
    const local=levels[r.level]=(levels[r.level]??0)+1;
    compact.push([r.level,local,r.criterion,fields.map(k=>[r.legacy[k],r.composed[k]]),r.choice.evidence.map(x=>seen.get(x)),r.location.sha256,r.receipt.nativeCheck.matched]);
  }
  const prior=JSON.parse(gunzipSync(readFileSync(root+'/pass-3/'+game+'.json.gz')));
  const previous=JSON.parse(readFileSync(root+'/pass-3/merged/replays.json')).games[game];
  for(const [n,part,k,words] of previous.changes) prior[n-1][part][k][1]=words;
  const edits=[],addedEvidence=[];
  for(const [i,r] of compact.entries()){
    const prev=prior[i];
    for(const k of [0,1,2,6]) assert.deepEqual(r[k],prev[k],game+' evidence or verdict changed A'+(i+1)+' col '+k);
    assert.deepEqual(r[4].slice(0,prev[4].length),prev[4],game+' lost or reordered evidence A'+(i+1));
    if(r[4].length>prev[4].length) addedEvidence.push([i+1,r[4].slice(prev[4].length)]);
    for(const [k,pair] of r[3].entries()){
      assert.equal(pair[0],prev[3][k][0]);
      if(pair[1]!==prev[3][k][1]) edits.push([i+1,k,pair[1]]);
    }
  }
  const bytes=Buffer.from(JSON.stringify(compact));
  const packed=gzipSync(bytes,{level:9});
  writeFileSync(join(out,game+'-comparison.json.gz'),packed);
  console.log('SIC_DELTA '+JSON.stringify({game,levels,changes:differences.length,sha256:createHash('sha256').update(bytes).digest('hex')}));
  const delta=gzipSync(JSON.stringify({edits,addedEvidence,proofs:compact.map(r=>r[5]).join('')}),{level:9});
  for(const piece of delta.toString('base64').match(/.{1,10000}/g)) console.log('SIC_PATCH '+game+' '+piece);
  focused[game]=sample[game];
}
if(Object.keys(focused).length) {
  process.env.SIC_VIEW_SAMPLE=out+'/focus.json';
  writeFileSync(process.env.SIC_VIEW_SAMPLE,JSON.stringify(focused));
  run('scripts/verify-sic-lot4-links.mjs',out,out,receipt.sourceSha);
}
