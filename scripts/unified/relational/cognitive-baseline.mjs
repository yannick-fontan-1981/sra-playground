// Passive audit. Hard-coded identities below refer to admitted development
// archives only. No learner import and no network or native environment.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {checkSegment,activity,counts} from './precarious.mjs';
const signatures={
  'U914b-general':'c1bb15ddede6a0ff0d701ac2d273a47f234b0505c89e235a5d44f0c41a63cd47',
  'U914b-cases':'72e02295898688f1c4dc23688e5082a0ec8dde47c44233fc160eed833a81c50c',
  'U915b-circumstances':'e4d77b5fdb9dc531ff4c93216647cda18ca4bf39c1912c86916bf9c65a430e5c',
  'U915b-continuations':'95ea05ce3e9d9c29a8f5e9618113c3bb9fe69a84445a8ee6d2517e2c16fe97a9',
  'U918b-lineage':'59b2f6d6d00196f14bd8f50eef36a7581fa2bd42a56ed2d31cfed3c7ad49e32b',
  'U924b-general':'f928b92c0c3be1142bd90a86778b1ce2b0388e03359acd2137e956140e30b9b2',
  'U926c-comparison':'fe8d89d044edf50e201032f3db13f5660960ed3ef9cd6a6a2117ba08fd62eb1f',
  'U928b-restart':'f6afb1808cdef9a914e0c5d6da636a60a2b7197babb366aa8a81ec3b1d90e832'
};
const E='docs/unified/evidence/';
const path=E+'U931b-reconstruction.json.gz';
function load(name){
  assert(Object.hasOwn(signatures,name));
  const raw=readFileSync(E+name+'.json.gz');
  assert.equal(createHash('sha256').update(raw).digest('hex'),signatures[name]);
  return JSON.parse(gunzipSync(raw));
}
const id=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const rows=(f,n,code)=>f.items.find(t=>t.arm===n&&t.result.code===code).result;
const similar=(r,t)=>r.steps.findIndex((x,i)=>id(x)!==id(t.steps[i]))+1;
function survey(name){
  const {items}=load(name);
  const all=[],examples=[],byCase=[];
  let contact;
  for(const {arm,result:r} of items){
    if(arm!=='active')continue;
    const ledger=activity(r);
    assert.equal(r.steps.length,ledger.filter(t=>t.offered).length);
    byCase.push({code:r.code,counts:counts(ledger)});
    all.push(...ledger);
    if(r.code==='SS10')contact={hash:r.hash,steps:r.steps,ledger:ledger.filter(t=>t.before||t.denied||
      (t.at>=200&&t.at<=212)),summary:counts(ledger)};
    for(const t of ledger){
      if(t.again||t.before||t.outcome==='revision'||t.reason)
        examples.push({code:r.code,...t});
    }
  }
  assert.equal(byCase.length,40);
  return {counts:counts(all),examples,byCase,contact};
}
function price(){
  const runs=load('U914b-cases');
  const a=rows(runs,'walk','SS18'),b=rows(runs,'combined','SS18');
  assert.deepEqual(a.proof.reached,b.proof.reached.slice(0,-1));
  const mark=a.proof.reached.at(-1);
  assert.equal(mark,330);assert.equal(similar(a,b),0);
  const series=r=>checkSegment(r.events.slice(mark));
  const plan=x=>x.events[mark].proof.project.steps;
  const first=plan(a).findIndex((p,i)=>id(p)!==id(plan(b)[i]))+1;
  const interrupted=series(a),complete=series(b);
  const end=a.events.at(-1).proof;
  const proof=complete.rows.filter(t=>t.estimate&&t.estimate.horizon>1);
  for(const t of proof){
    const actual=complete.rows.slice(t.at).reduce((n,e)=>n+e.paid,0)+t.measured;
    assert(t.estimate.minimum<=actual);
  }
  return {mark,interrupted,complete,first,afterCommon:a.steps.length,end:{cut:end.attempts[0].cut,
    lack:end.lack,paid:end.cost.spent.edges,left:end.cost.left.edges},checked:proof.length};
}
function interruption(){
  const full=load('U926c-comparison'),short=load('U928b-restart');
  return short.items.map(({result:r})=>{
    const a=rows(full,'history',r.code),b=rows(full,'credit',r.code);
    const n=r.cost[0],base=a.steps.slice(0,n);
    assert.deepEqual(base,r.steps.slice(0,n));assert.deepEqual(a.receipts.slice(0,n),r.receipts.slice(0,n));
    const minimal={code:r.code,actions:n,prefix:id(base),paid:id(a.receipts.slice(0,n)),
      changed:base.filter(t=>t.changed).length,films:base.filter(t=>t.film).length,
      offers:r.interruption.first.stats.offers,commitments:r.interruption.first.stats.issued,
      oldAuthority:null,forecast:null};
    // The contents of H's carry are not recorded on those trials. No
    // attribution of necessity to a role, a rule or a reference frame.
    const tails=x=>x.steps.slice(x.cost[0]);
    const assessment={loss:a.won-r.won,first:similar(a,r)||null,alsoAfterK:id(tails(r))===id(tails(b))};
    return {minimal,assessment};
  });
}
export function baseline(){
  const old=survey('U914b-general'),current=survey('U924b-general');
  const history=load('U915b-circumstances').current.total,resumption=load('U915b-continuations').summary;
  const exposed=load('U918b-lineage').reverse.find(x=>x.code==='SS10');
  assert.equal(old.contact.hash,exposed.hash);
  assert.equal(old.counts.choices,history.decisions);
  assert.equal(old.contact.summary.denied,exposed.repeats[0].newSearches);
  const difference=similar(old.contact,current.contact);
  delete old.contact.steps;delete current.contact.steps;
  return {signatures,old,current,history,resumption,difference,repeat:exposed.repeats[0],
    interruption:interruption(),price:price()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=baseline();
  if(process.argv[2]==='--write')writeFileSync(path,gzipSync(JSON.stringify(data)+'\n'),{flag:'wx'});
  assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),JSON.parse(JSON.stringify(data)));
  console.log(JSON.stringify(data.old.counts),JSON.stringify(data.current.counts));
  console.log('scope',data.difference,data.interruption.length,data.price.interrupted.warning,data.price.checked);
}
