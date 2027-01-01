// Reuse two previously published and exposed C laboratories. Actual
// public episodes start from their original image and remaining budget.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,save} from './harness.mjs';
import {watched,placements} from './inquiry-study.mjs';
import {stocks} from './endowment-study.mjs';
import {settings} from './renewal-controls.mjs';
import {reproduce} from './exposed-comparison.mjs';
import {detached} from './detached-model.mjs';
import {current} from './guarantee-trials.mjs';

const variation={joint:true};
export const policies={prior:{},model:{variation},direct:{direct:true,variation},
  unbudgeted:{variation:{...variation,reserve:false}},
  existing:{variation:{...variation,project:false}},passive:{variation:{...variation,showOnly:true}},
  simple:{policy:'first',variation},permuted:{invert:true,reverseOptions:true,reverseSensors:true,repeat:true,variation}};
export const comparisons=family=>family==='retained'?['prior','model','direct']:
  family==='placements'?['prior','model','direct','unbudgeted']:Object.keys(policies);
export function sources(family){
  if(family==='stock')return Array.from(stocks());
  assert(['placements','retained'].includes(family));
  return Array.from(placements());
}
function collect(t){
  const {input,command,branches,spent,cuts,used,width,options,current,return:next,review,reason,details}=t;
  const joint=details.find(v=>v.joint)?.joint;
  return {input,command,branches,spent,cuts,width,options,current,return:next,review,reason,
    ...joint&&{joint},...details[0]?.transitions!=null&&{arcs:details[0].transitions},
    ms:+Object.values(used).reduce((s,v)=>s+v,0).toFixed(4)};
}
function configuration(family,name){
  const settingsByFamily={...family==='stock'&&settings.model,...policies[name]};
  if(family==='retained')
    settingsByFamily.variation={...settingsByFamily.variation,obligations:true};
  return settingsByFamily;
}
export async function session(family,name){
  assert(comparisons(family).includes(name));
  const sha=current(),tic=performance.now(),usage=process.cpuUsage();
  const {createCommon,receipt}=await detached('inquiry');
  const config=configuration(family,name);
  const samples=sources(family);
  const start=performance.now(),rows=[],tape=new Map();
  for(const [i,{create,...meta}]of samples.entries()){
    const r=watched(create,()=>createCommon(config),tape);
    rows.push({...meta,...r,events:r.events.map(collect)});
    if(i&&i%384===0)console.log(family,name,i);
  }
  const cpu=process.cpuUsage(usage),peak=process.resourceUsage().maxRSS,elapsed=performance.now()-start;
  const count=rows.filter(t=>t.credit).length;
  console.log(family,name,rows.length,count,rows.reduce((s,t)=>s+t.commands,0));
  assert.equal(sha,current());
  return {family,name,sha,config,node:process.version,link:digest(receipt),load:start-tic,elapsed,cpu,peak,rows};
}
export function verifyRun(data){
  const {family,name,rows,config}=data;
  const worlds=sources(family),prefix=new Map();
  assert.deepEqual(config,configuration(family,name));
  assert.equal(rows.length,worlds.length);
  for(const [i,r] of rows.entries()){
    const {create,...meta}=worlds[i];
    for(const [key,v] of Object.entries(meta))assert.deepEqual(r[key],v);
    for(const t of r.events){
      assert(t.width<=t.branches&&t.branches<=32);
      if(prefix.has(t.input))assert.deepEqual(prefix.get(t.input),t.command);
      else prefix.set(t.input,t.command);
    }
    reproduce(create,r);
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [,,dir,family,arm]=process.argv;
  for(const name of arm?[arm]:comparisons(family)){
    const file=dir+'/'+family+'-'+name+'.json.gz';
    assert(!existsSync(file));
    save(file,await session(family,name));
  }
}
