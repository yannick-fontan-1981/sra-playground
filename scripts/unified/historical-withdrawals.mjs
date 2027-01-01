// Fixed, examiner-only, paired H controls. No policy can read this schedule,
// any H trace, the game name or an indication of which gesture was elected.
import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {intact} from './intact-seals.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {ledger,reference,attribution} from './distillation-sources.mjs';
import {read,digest,save} from './harness.mjs';
import {replay} from './replay.mjs';
import {inputs,inspect,pathFor} from './panel.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

export const identity='83d2cde035980eebdc20c4eb8312c87912a6ed708db5d2c31173c84f8136e33f';
const policy=relation=>relation===null?intact:intact+'withoutnomination'+relation.toLowerCase();
export function schedule(){
  const data=read(ledger);
  assert.equal(digest(data),identity);
  const {rows}=attribution(data);
  const order=rows.flatMap(({code,counts})=>{
    assert.equal(openCode(code).rights,'development-native');
    const terms=counts.map(t=>t.relation).filter(k=>!['undo','reset'].includes(k)).sort();
    return [null,...terms].map(relation=>{
      const name=policy(relation);
      assert.equal(studentPolicy(name),name);
      if(relation)assert.deepEqual(withdrawals(name),['nomination'+relation.toLowerCase()]);
      return {code,relation,policy:name};
    });
  });
  assert.equal(order.length,107);
  assert.equal(new Set(order.map(t=>t.code+'/'+t.policy)).size,order.length);
  assert.deepEqual(order.filter(t=>!t.relation).map(t=>t.code),registry.map(t=>t.code));
  return order;
}
const file=fileURLToPath(new URL('./panel.mjs',import.meta.url));
const clean=()=>{
  assert.equal(execFileSync('git',['status','--porcelain'],{encoding:'utf8',windowsHide:true}),'');
  assert(!process.env.HID_VIEW);
  return inputs();
};
async function one(root,base,t){
  const {code,policy}=t;
  const manifest={...base,policy,view:'native'};
  const filename=pathFor(root,policy,'native',code);
  const output=join(root,'proof',policy,code+'.json.gz');
  if(!existsSync(filename)){
    const status=await new Promise((resolve,reject)=>{
      const p=spawn(process.execPath,[file,'--worker',root,JSON.stringify(manifest),code,'0'],
        {stdio:['ignore','inherit','inherit'],windowsHide:true});
      p.once('error',reject);p.once('exit',resolve);
    });
    assert.equal(status,0);
  }
  const raw=read(filename),row=inspect(raw,manifest);
  assert.equal(row.source,base.source);
  assert.equal(row.code,code);
  const h=read(reference);
  const old=h.run.records.find(r=>r.code===code);
  assert.equal(raw.receipt.memoryDigest,old.memoryDigest);
  assert.equal(row.opening,old.opening);
  assert.equal(row.seed,old.seed);
  if(!t.relation){
    assert.equal(row.hash,old.hash);
    assert.equal(row.audit,h.seals.find(r=>r.code===code).decisions);
  }
  if(!existsSync(output)){
    const physical=await replay(row);
    save(output,{...t,source:base.source,seal:raw.sha256,physical});
  }
  const proof=read(output);
  assert.equal(proof.seal,raw.sha256);
  assert.equal(proof.source,base.source);
  assert.equal(proof.physical.hash,row.hash);
  assert.equal(proof.physical.count,row.steps.length);
  assert.equal(proof.physical.won,row.won);
  assert.equal(proof.physical.code,code);
  return {code,policy,seal:raw.sha256,proof:digest(proof)};
}
export async function run(root,count){
  assert(Number.isInteger(count)&&count>=1&&count<=6);
  const base=clean(),plan=schedule(),start=Date.now(),receipts=[];
  const target=join(root,'study.json.gz');
  assert(!existsSync(target));
  // Scheduling only. References first, heaviest open histories first.
  // Do not select by the value, direction or onset of any difference.
  const weight=new Map(read(reference).run.records.map(t=>[t.code,t.steps.length]));
  const jobs=plan.map((_,i)=>i).sort((i,j)=>Number(!plan[j].relation)-Number(!plan[i].relation)||
    weight.get(plan[j].code)-weight.get(plan[i].code)||i-j);
  const errors=[];
  async function next(){
    while(jobs.length){
      const i=jobs.shift();
      try{receipts[i]=await one(root,base,plan[i])}
      catch(error){errors.push({item:plan[i],error});console.error('INCOMPLETE',plan[i],error)}
    }
  }
  await Promise.all(Array.from({length:count},next));
  if(errors.length)throw new AggregateError(errors.map(t=>t.error),errors.length+' incomplete pairs');
  assert.deepEqual(clean(),base);
  assert.equal(receipts.length,plan.length);
  const report={base,identity,plan,count,receipts,elapsedMs:Date.now()-start};
  save(target,report);
  console.log('checked',base.source,plan.length,report.elapsedMs);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,n='4']=process.argv.slice(2);
  if(root)await run(root,Number(n));
  else console.log(schedule().length,identity);
}
