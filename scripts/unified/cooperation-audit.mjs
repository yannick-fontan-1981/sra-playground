// Specify both factors before inspecting any trajectories. The first
// two crosses share the same reference and a common exclusion condition.
// Store each verified trajectory once, including non-winning attempts.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum,evidence,selected} from './harness.mjs';
import {combine,keyOf,studentPolicy} from './teaching-removals.mjs';
import {collect,interaction,contrast} from './factored-results.mjs';
import {track,unpackArm,accounting,instruction} from './reuse-audit.mjs';

const full='factoredtransaction',pair=['roles','sites'];
const none=keyOf('all'),unconditional=combine(['all'],'flat');
const rest=combine(pair),alone=combine(pair,'keep');
export const designs={
  lessons:{
    tests:{rolesAndSites:[rest,keyOf('sites'),keyOf('roles'),full],
      pairAndOthers:[none,alone,rest,full]},
    checks:{frequencies:[none,unconditional],conditions:[unconditional,full]}
  },
  procedures:{
    tests:{orderAndDelivery:[full+'withoutorderdelivery',full+'withoutdelivery',full+'withoutorder',full]},
    checks:{}
  }
};
const policies=({tests,checks})=>[...new Set([...Object.values(tests),...Object.values(checks)].flat())];
const rootPolicy=name=>'counted-'+name;
const reference=()=>read(evidence+'U80b-results.json.gz').arms.at(-1);
function evaluate(id,arms){
  const {tests,checks}=designs[id],{taught,external}=instruction();
  const factors={},comparisons={};
  for(const [k,order] of Object.entries(tests)){
    factors[k]=interaction(...order.map(p=>arms[p]));
  }
  for(const [k,[a,b]] of Object.entries(checks)){
    // First differing gestures are optional in the compact archive.
    const plain=p=>({manifest:arms[p].manifest,rows:arms[p].rows.map(t=>({...t,intents:[]}))});
    const changes=contrast(plain(a),plain(b)).changes.map(({left,right,...row})=>row);
    comparisons[k]={changes,all:accounting(changes,selected.all),
      taught:accounting(changes,taught),external:accounting(changes,external)};
  }
  return {factors,comparisons};
}
export function aggregate(id,root,control=root){
  const archive={},arms={},compact={};
  for(const p of policies(designs[id])){
    const dir=p===full?control:root;
    arms[p]=collect(dir+'-'+p+'-native/native/counted-'+p);
  }
  for(const [p,a] of Object.entries(arms)){
    assert.equal(a.manifest.policy,rootPolicy(p));
    compact[p]=track(archive,a,arms[full],studentPolicy(rootPolicy(p)));
  }
  return {id,arms:compact,modules:arms[full].modules,archive,...evaluate(id,arms)};
}
export function verify(data){
  const {id,arms,modules,archive,factors,comparisons}=data;
  const unpacked={},used=new Set();
  assert.deepEqual(Object.keys(arms).sort(),policies(designs[id]).sort());
  for(const [p,a] of Object.entries(arms)){
    const {manifest}=a;
    assert.equal(manifest.policy,rootPolicy(p));
    for(const k of ['fingerprint','source','node','view'])assert.equal(manifest[k],arms[full].manifest[k]);
    const rows=unpackArm(a,archive,used);
    for(const row of rows)assert.equal(row.modules,digest(modules[row.modules]));
    unpacked[p]={manifest,rows};
  }
  assert.equal(used.size,Object.keys(archive).length);
  const previous=reference();
  for(const t of unpacked[full].rows)assert.equal(t.hash,previous.rows.find(q=>q.code===t.code).hash);
  assert.deepEqual(evaluate(id,unpacked),{factors,comparisons});
  return {unique:used.size,commands:sum(Object.values(arms),t=>t.summary.gestures)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,id,root,control]=process.argv.slice(2);
  const fromDisk=id==='--show';
  const result=fromDisk?read(file):aggregate(id,root,control);
  console.log(verify(result));
  for(const [p,{summary:r}] of Object.entries(result.arms))
    console.log(p,r.finished,r.won,r.gestures);
  for(const [k,t] of Object.entries(result.factors))
    console.log(k,t.games,t.levels,t.actions,t.commonWins,t.jointWins,t.jointLosses);
  if(!fromDisk)save(file,result);
}
