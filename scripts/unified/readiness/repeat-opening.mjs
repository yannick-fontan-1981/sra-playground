// Reproduce just the selected development policy. Read no prior outcome
// file and expose no options for selecting cases or changing parameters.
import './closed.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,save,registry,openCode} from './admissions.mjs';
import {settings,experiment} from './initiation.mjs';
import {rooms} from './initiative-room.mjs';

export const scratch='../u-lab/U935-fresh/';
export const anchor='87b7916dae003b79d8ad9240db3de4ee5cb5b82b';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const files=['scripts/unified/readiness/','scripts/unified/transmission/','src/gsa/knowledge/common/'];
const pieces=[
 'closed','admissions','history','pinned','opening-duty','relay','initiative-room','initiation'
].map(k=>files[0]+k+'.mjs').concat(['room','student','discretion'].map(k=>files[1]+k+'.mjs'),
  ['steering','initiative','commitment-window'].map(k=>files[2]+k+'.mjs'));
export function frozen(){
  const ids=git('ls-tree',anchor,'--',...pieces).split('\n').sort();
  assert.equal(ids.length,pieces.length);
  assert.deepEqual(git('ls-tree','HEAD','--',...pieces).split('\n').sort(),ids);
  return ids;
}
export const configuration={...settings,arms:['proof']};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,2);assert.equal(git('status','--porcelain'),'');
  assert(!existsSync(scratch));
  const source=git('rev-parse','HEAD'),policy=digest(configuration);
  const ids=frozen(),start=performance.now(),variants=await rooms();
  const proof=variants.proof.manifest;
  assert.equal(settings.screenedSeals.proof,proof.seal);
  const node=process.version,arm='proof';
  const plan=registry.map(({code})=>({code,arm})),receipts=[];
  assert.equal(plan.length,40);
  save(scratch+'room.json.gz',{manifest:variants.main.manifest,proof,parameters:configuration,ids,anchor});
  for(const [i,{code}]of plan.entries()){
    const origin=openCode(code),now=performance.now(),cpu=process.cpuUsage();
    const result=await experiment(arm,code,variants);
    const time=process.cpuUsage(cpu),elapsedMs=performance.now()-now;
    assert(elapsedMs>0&&elapsedMs<600000);assert.equal(source,git('rev-parse','HEAD'));
    const seal=digest(result);
    const item={arm,origin,source,node,policy,result,seal,elapsedMs,peakKiB:process.resourceUsage().maxRSS,
      cpuUs:time.user+time.system};
    save(scratch+i+'.json.gz',item);receipts.push(seal);
    console.log(i+1,code,result.won,result.steps.length,Math.round(elapsedMs),item.peakKiB);
  }
  assert.equal(git('status','--porcelain'),'');
  save(scratch+'index.json.gz',{source,policy,node,arms:[arm],count:1,plan,receipts,elapsedMs:performance.now()-start});
}
