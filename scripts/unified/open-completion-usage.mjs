// Count invocations only inside the exposed diagnostic. Verify the
// frozen implementation as well as the physical public replays.
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {bindings} from './compile-family-spans.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {student} from './compare-sic-world.mjs';

export function calls(report,dir){
  const {functions,pairs}=bindings();
  const before=read(evidence+'U423d-comparison.json');
  assert.equal(report.code,before.code);
  const records={};
  const addresses=['factors/completion#assemble','factors/exchange#partition'];
  const locations=addresses.map(name=>{
    const i=functions.indexOf(name);
    assert(i>=0);
    return {name,i,shared:pairs.flatMap(p=>['M','P'].filter(s=>p[s].slot===i).map(s=>p.id+'.'+s))};
  });
  for(const [k,r] of Object.entries(report.records)){
    const {row,receipt}=student(dir,report.code,r.policy.replace(/^counted-factored/,''));
    assert.equal(row.source,r.source);assert.equal(row.hash,r.hash);assert.equal(row.won,r.won);
    const checked=read(join(dir,'native',r.policy,'checked.json.gz'));
    assert.equal(checked.runs[0].physical,r.physical);
    const measurements=receipt.unified.familyMeter;
    assert.equal(measurements.schema,digest(functions));
    assert.equal(measurements.windows.reduce((s,x)=>s+x[2],0),row.steps.length);
    records[k]={executed:row.steps.length,won:row.won,physicallyChecked:r.physical,
      invoked:measurements.totals.filter(Boolean).length,
      addresses:locations.map(({name,i})=>({
        name,calls:measurements.totals[i],
        before:measurements.windows.filter(([u])=>u.includes(i)).reduce((s,x)=>s+x[2],0),
        after:measurements.windows.filter(([,u])=>u.includes(i)).reduce((s,x)=>s+x[2],0)
      }))};
  }
  const revisions=[before.gsa.source,report.records.base.source];
  const hash=revision=>execFileSync('git',['rev-parse',revision+':src/gsa/factors/completion.mjs'],{encoding:'utf8'}).trim();
  const versions=revisions.map(hash);
  assert.equal(versions[0],versions[1]);
  return {scope:'Explicitly opened study only. The reused operator file predates this experiment. Address counts cannot assign a call to one of several teaching examples. Equal totals need not mean identical trajectories.',revisions,versions,locations,records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,dir,out]=process.argv.slice(2);
  const a=calls(read(file),dir);save(out,a);
  console.log(a.locations);
  for(const [k,v] of Object.entries(a.records))console.log(k,v.won,v.executed,v.addresses);
}
