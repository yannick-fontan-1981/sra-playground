// Examiner-only upper bound with true law, after an observed denial.
// An already refused use leaves the public registers unchanged.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {target} from './continuity-revision.mjs';
import {manifest,inventory} from './continuity-trials.mjs';
import {rootPath} from './continuity-verdict.mjs';
import {draw} from './continuity-draw.mjs';
import {optimum,chamber} from './continuity-chamber.mjs';

export function recourse(view,law,attempt){
  const first=attempt.report.receipts[0];
  if(!first||first.success)return;
  const n=first.cost,prefix=attempt.actions.slice(0,n);
  const stay=optimum(view,law,60000,prefix);
  const again=optimum({...view,horizon:view.horizon-n-1},law);
  assert.notEqual(stay.possible,null);
  assert.notEqual(again.possible,null);
  const resume=again.ops&&['reset',...again.ops];
  for(const suffix of [stay.ops,resume])if(suffix){
    const env=chamber(view,law);
    for(const op of prefix.concat(suffix))env.apply(op);
    assert.ok(env.audit().done);
  }
  return {n,prefix,local:stay.ops??null,resume:resume??null};
}
export function bounds(file=target){
  const data=JSON.parse(gunzipSync(readFileSync(file))),seed=manifest(rootPath).seed;
  const found=[];
  for(const [id,arms]of data.records.entries()){
    const bundle=draw(seed,id);
    const limits=inventory(rootPath,id);
    for(const [j,t]of bundle.twins.entries()){
      const at=bundle.hold.length+j;
      if(!limits.targets[at].possible)continue;
      const pairs=t.views.map((v,i)=>{
        const baseline=arms.inherited.episodes[at*2+i];
        const result=arms.transfer.episodes[at*2+i];
        const after=recourse(v,t.law,baseline);
        assert(after||baseline.report.stop==='credit');
        return {before:baseline.report.stop==='credit',solved:result.report.stop==='credit',after};
      });
      found.push({id:id+'/'+t.address,pairs});
    }
  }
  const values={possible:found.length};
  for(const [k,test]of Object.entries({first:z=>!z.after,previous:z=>z.before,
    revised:z=>z.solved,reset:z=>!z.after||z.after.resume,local:z=>!z.after||z.after.local,
    either:z=>!z.after||z.after.resume||z.after.local})){
    values[k]=found.filter(t=>t.pairs.every(test)).length;
  }
  return {values,found};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.log(bounds(process.argv[2]).values);
}
