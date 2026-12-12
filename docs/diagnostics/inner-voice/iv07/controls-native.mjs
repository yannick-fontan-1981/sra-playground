// Compare receipts only after each native process has exited. Keep the
// original digests, withdrawals, links, missing fields and per-run costs.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const dir=process.argv[2];
const json=async p=>JSON.parse(await readFile(p));
const local=name=>json(new URL(name+'.json',import.meta.url));
const [prsm,rule,{protectedRuns}]=await Promise.all(
  ['prsm-results','prsm-rule','comparison'].map(f=>local('../iv06/'+f)));
async function collect() {
  const [fresh,exported,...runs]=await Promise.all(
    ['prsm-results','prsm-rule',...protectedRuns.map(r=>r.game+'-'+r.mode)]
      .map(f=>json(join(dir,f+'.json'))));
  return {prsm:fresh,rule:exported,runs};
}
const data=dir?await collect():await local('controls-native');
const stable=({wallMs,directMs,...record})=>record;
const untimed=({report,...rest})=>({...rest,report:report.map(({time,overhead,...x})=>x)});
assert.deepEqual(untimed(data.prsm),untimed(prsm));
assert.deepEqual(data.rule,rule);
assert.deepEqual(data.runs.map(stable),protectedRuns.map(stable));
assert.equal(data.runs.length,12);
assert.equal(data.prsm.report.length,9);
for(const row of [...data.prsm.report,...data.runs]){
  const {mode,actions,credits,time,game='PRSM'}=row;
  const direct=time?time.probes+time.monitoring+time.forecastMs:row.directMs;
  const wall=time?time.elapsed:row.wallMs;
  assert.ok(wall>0 && direct>=0 && direct<2000);
  if(time)assert.equal(direct,row.overhead);
  console.log(game,mode,actions,credits,direct.toFixed(2),wall.toFixed(2));
}
if(dir)await writeFile(join(dir,'controls-native.json'),JSON.stringify(data)+'\n');
