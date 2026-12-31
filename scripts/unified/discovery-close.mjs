// Re-read only existing development receipts and published C exhibits.
// The masked historical file is referenced by its seal and published totals.
// No extension to a protected inspector, trial, population or presentation.
import assert from 'node:assert/strict';
import {hash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {read,check,digest,sum} from './harness.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {verifyIntact} from './intact-seals.mjs';
import {verify as coexist} from './coexistence-verdict.mjs';
import {verify as withdrawn} from './withdrawal-verdict.mjs';
import {verify as observed} from './observer-verdict.mjs';

const root='docs/unified/';
const load=stem=>read(root+'evidence/'+stem+'.json.gz');
const codes=registry.map(t=>t.code).sort();
const byCode=r=>r.origin?.code??r.code;
function complete(rows){
  assert.deepEqual(rows.map(byCode).sort(),codes);
  for(const r of rows)openCode(byCode(r));
  return rows;
}
const two=(src,t)=>Object.fromEntries(['A','B'].map(k=>[k,sum(src.filter(r=>openCode(byCode(r)).population===k),t)]));
const same=(a,b)=>assert.deepEqual(a,b);
export function inventory(){
  const manifest=read(root+'discovery-register.json');
  const [ref]=manifest.slice(-1);
  const log=execFileSync('git',['log','--format=@%H','--name-only','--first-parent','-n','190',ref.proof],
    {encoding:'utf8',maxBuffer:16000000,windowsHide:true});
  const tracked=new Map(log.replaceAll('\r','').split('@').filter(Boolean).map(group=>{
    const [sha,...names]=group.split('\n');return [sha,names];
  }));
  for(const t of manifest){
    assert.match(t.source,/^[a-f0-9]{40}$/);assert.match(t.proof,/^[a-f0-9]{40}$/);
    assert(tracked.has(t.source),t.source);
    assert(tracked.get(t.proof)?.includes(t.path),t.path);
    if(t.integrity)assert.equal(hash('sha256',readFileSync(t.path)),t.integrity,t.path);
  }
  return manifest;
}
function prior(stem,expected){
  const x=load(stem);
  const rows=complete(x.rows.filter(t=>t.mode==='solo'));
  for(const {origin,arms}of rows){
    assert.equal(arms.adaptive.hash,arms.direct.hash);
    for(const t of Object.values(arms)){
      assert.equal(t.hash,digest(t.steps));assert.equal(t.proof.hash,t.hash);
      assert.equal(t.proof.code,origin.code);assert.equal(t.proof.count,t.steps.length);
      assert.equal(t.proof.won,t.won);assert(t.peak<=32);
    }
  }
  const exposure=two(rows,r=>r.arms.adaptive.won);
  same(exposure,expected);
  return rows;
}
function intactPredecessors(h){
  for(const tag of ['U697c-fields','U707c-address','U711c-address']){
    const t=load(tag);assert.equal(t.runs.length,3);
    for(const {records} of t.runs)for(const r of complete(records)){
      check(r);assert.equal(r.hash,h.run.records.find(x=>x.code===r.code).hash);
    }
    assert(t.comparison.every(r=>!r.issued&&r.gestures===7078&&r.won===270&&!r.changes.length));
    if(tag==='U711c-address'){
      const x=t.comparison.find(t=>t.arm==='borrow');
      same([x.offers,x.aligned],[183,181]);
    }
  }
  const v=load('U711b-address').comparison.filter(t=>t.history==='itinerary');
  same(['reference','borrow','borrowlocal','borrowalways'].map(k=>v.find(t=>t.arm===k).won),[6,18,18,18]);
}
function surfaces(){
  const u=load('U720b-views'),v=load('U721b-order');
  for(const r of [u,v]){
    for(const t of r.rows){
      const x=t.row;assert.equal(openCode(x.code).population,'B');
      assert.equal(x.code,'SB26');check(x);assert.equal(x.proof.hash,x.hash);
    }
  }
  const other=v.summary.filter(t=>t.view!=='native');
  same(u.summary.map(t=>t.view).sort(),other.map(t=>t.view).sort());
  assert.equal(new Set(other.map(t=>t.view)).size,10);
  same([sum(u.summary,t=>t.scored.full.won),sum(other,t=>t.scored.full.won)],[76,80]);
  for(const t of v.summary)same(['full','direct','early'].map(k=>t.scored[k].won),[8,8,8]);
}
export function consolidate(){
  const claims=inventory();
  const fixed=complete(load('U687b-prefixes').rows);
  for(const t of fixed)check(t);
  assert.equal(sum(fixed,t=>t.steps.length),7144);
  const first=prior('U687c-breaks',{A:59,B:2}),second=prior('U693b-breaks',{A:59,B:14});
  const h=load('U722b-intact');
  const state=verifyIntact(h);
  same([state.games,state.levels,state.steps,state.questions],[40,270,7078,7075]);
  intactPredecessors(h);surfaces();
  for(const [k,n]of [['U700c-address',13],['U702c-receiver',14],['U719b-active',8]])
    assert.equal(load(k).summary.full.won,n);
  const results=load('U723b-coexistence');
  const r=coexist(results),w=withdrawn(load('U725b-debits'),results),observer=observed(load('U724b-observer'));
  assert.equal(observer.differences.length,0);
  const grid=registry.map(({code,levels,population,fold})=>{
    const solo=x=>x.find(t=>t.origin.code===code).arms.adaptive;
    const run=k=>results.items.find(t=>t.origin.code===code&&t.arm===k).result;
    const old=h.run.records.find(t=>t.code===code);
    assert.equal(solo(first).hash,run('motion').hash);
    const entry={code,levels,population,fold};
    const columns={U687:solo(first),U693:solo(second),fields:run('field'),address:run('route'),
      placement:run('placement'),prior:run('embedded'),pool:run('pool'),relay:run('relay'),H:old};
    for(const [k,t]of Object.entries(columns))entry[k]=[t.won,t.steps.length];
    return entry;
  });
  const reported=readdirSync(root+'evidence').filter(n=>/^U\d+[a-z]+-verdict\.json$/.test(n))
    .sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))||a.localeCompare(b)).at(-1);
  return {reported,claims,grid,r,w,observer,state};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=consolidate();
  console.log(t.reported,t.claims.length,t.grid.length,t.state.hash,t.observer.differences,t.w.report);
}
