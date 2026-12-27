// A sequential score can increase because a mechanism unlocks the next
// experiment, or because two mechanisms are both needed on one opening.
// Preserve the common-opening flag instead of counting every later level
// as a separate simultaneous interaction.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {collect,joint} from './factored-results.mjs';
import {verifyBatches} from './transfer-score.mjs';

const tests=[['registermemory','forecastcost'],['programreuse','otherturns'],['registermemory','otherturns']];
const name=(...omitted)=>'factoredregisters'+(omitted.length?'without'+omitted.join(''):'');
const policy=(...omitted)=>'counted-'+name(...omitted);
function compare(saved,controls){
  const prior=controls.filter(t=>t.manifest.view==='native');
  const e=prior[0],r=e.rows[0];
  const lookup=new Map([...prior,...saved].map(t=>[t.manifest.policy,t]));
  const series=tests.map(([a,b])=>{
    const names=[policy(a,b),policy(b),policy(a),policy()];
    const selected=names.map(k=>lookup.get(k));
    for(const item of selected){
      for(const key of ['source','fingerprint','view','node'])assert.equal(item.manifest[key],e.manifest[key]);
      assert.equal(item.rows.length,1);
      for(const key of ['code','opening','memoryDigest','seed'])assert.equal(item.rows[0][key],r[key]);
    }
    const result=joint(selected);
    for(const arm of result.arms)verifyBatches(arm,[[r.code]]);
    const {levels,games,actions,required,crossings,interaction}=result.factorial.perGame[0];
    return {a,b,names,levels,games,actions,required,crossings,interaction,
      common:crossings.filter(c=>c.common&&c.status==='joint').map(c=>c.level)};
  });
  return {manifest:e.manifest,experiment:digest(saved),prior:digest(controls),series};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,dir]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const stem=evidence+'U204b-order',testFile=stem+'.json.gz',output=stem+'.json';
  const controls=read(evidence+'U203g-runs.json.gz');
  const saved=op==='--write'?tests.map(([a,b])=>
    collect(join(dir,'U204b-'+name(a,b)+'-native','native',policy(a,b)))):read(testFile);
  const report=compare(saved,controls);
  if(op==='--write'){save(testFile,saved);save(output,report)}
  else assert.equal(digest(report),digest(read(output)));
  for(const t of report.series)console.log(t.a,t.b,t.levels,t.interaction,t.required,t.common);
}
