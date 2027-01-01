// Offline recovery for the U808 index. The worker outputs already
// existed when the final temporary filename exceeded a path component.
// Run only from the clean, original frozen source. No calls to execute().
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,renameSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const source='090dc57cdf236f8a56da631965f37700cdc41bf6';
function clean(){
  const git=(...xs)=>execFileSync('git',xs,{encoding:'utf8'}).trim();
  assert.equal(git('rev-parse','HEAD'),source);
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
}
const [root]=process.argv.slice(2);
assert(root);
clean();
const load=stem=>import(pathToFileURL(resolve('scripts/unified/'+stem+'.mjs')));
const {read,digest,save}=await load('harness');
const {policies,names:arms}=await load('secondary-projects');
const {detached}=await load('detached-model');
const {registry}=await load('discovery-roster');
const {frozenBatch}=await load('open-batches');
const linkage=(await detached('surface-inquiry')).receipt,link=join(root,'linked.json.gz');
const policy=digest({arms:policies,linkage:digest(linkage)});
const node=process.version;
const plan=registry.flatMap(({code},i)=>arms.map((_,j)=>({code,arm:arms[(i+j)%arms.length]})));
const dest=join(root,'index-'+arms.join(',')+'.json.gz');
const short=join(root,'checked-'+policy+'.json.gz');
assert(!existsSync(dest)&&!existsSync(short));
assert.equal(plan.length,920);
const receipts=plan.map(({code,arm})=>{
  const t=read(join(root,arm,code+'.json.gz'));
  assert.deepEqual(t.origin,registry.find(r=>r.code===code));
  assert.equal(t.source,source);
  assert.equal(t.node,node);
  assert.equal(t.policy,policy);
  assert.equal(t.arm,arm);
  assert.equal(t.result.code,code);
  assert(t.elapsedMs>=0&&t.elapsedMs<600000);
  assert.equal(t.seal,digest(t.result));
  return t.seal;
});
clean();
if(existsSync(link))assert.deepEqual(read(link),linkage);
else save(link,linkage);
save(short,{source,policy,node,arms,count:4,plan,receipts,elapsedMs:null,
  assembly:'Rechecked all individual receipts after temporary filename overflow. Wall duration unavailable.'});
assert(!existsSync(dest));
renameSync(short,dest);
assert.equal(frozenBatch(root,arms).items.length,plan.length);
console.log('checked',source,policy,plan.length);