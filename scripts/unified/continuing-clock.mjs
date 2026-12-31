// Exposed U745 material. No acquisition and no new draw.
import assert from 'node:assert/strict';
import {writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {measure,load} from './continuing-study.mjs';
import {pathOf,revision,checkLaunch,checkPublic} from './continuing-verdict.mjs';
import {paired} from './continuing-pairs.mjs';
import {series,sha} from './continuing-draw.mjs';
import {difference,statistics} from './continuing-examiner.mjs';
import {emptyPacket} from '../../src/gsa/knowledge/common/deposits.mjs';

const options={
  earlier:{},withdraw:{timing:'withheld'},lower:{timing:'lower'},
  inherited:{timing:'inherited'},measured:{timing:'measured'},
  combined:{timing:'combined'},noReclaim:{timing:'combined',restoration:'global'},
  justReclaim:{timing:'global',restoration:'combined'},
  direct:{timing:'combined',direct:true},
  permutation:{timing:'combined',acquired:{reverse:true},invert:true,repeat:true,
    reverseSensors:true,reverseOptions:true},
  noAuthorization:{timing:'combined',acquired:{readOnly:true}},
  cold:{timing:'combined'}
};
const treatment='combined';
const archive='docs/unified/evidence/U746b-clock.json.gz';
const scenarios=s=>series(revision,s,'final',null,2);
const group=()=>load(pathOf('confirmation')).records.filter(t=>t.rotation==='xy');
function configuration(p,arm){
  const packet=arm==='cold'?emptyPacket():p.packets[p.runs.three.setup.packet].packet;
  return {packet,settings:options[arm]};
}

async function run(input){
  const result=[];
  let receipt;
  for(const p of input){
    const specs=scenarios(p.system);
    const runs={};
    // Counterbalance the position of the direct and implemented controls.
    const order=Object.keys(options);
    if(p.system)order.reverse();
    for(const arm of order){
      const r=await measure(specs,configuration(p,arm),receipt);
      receipt=r.open.receipt;
      console.log(p.system,arm,r.summary.credits,r.summary.actions,Math.round(r.ms));
      runs[arm]=r;
    }
    result.push({system:p.system,runs});
  }
  return result;
}

export function summarize(records,reference,treat,views=2){
  const arms=Object.keys(records[0].runs);
  const all=k=>records.flatMap(p=>p.runs[k].rows.map(r=>({...r,base:p.system+'/'+r.base})));
  const prior=all(reference),active=all(treat);
  return Object.fromEntries(arms.map(k=>{
    const rows=all(k);
    const summary=statistics(rows);
    const base=paired(records,reference,k,views);
    assert.equal(base.bases,summary.bases);
    return [k,{summary,base,againstPrior:difference({rows:prior},{rows}),
      againstActive:difference({rows:active},{rows})}];
  }));
}
function verify(records,input){
  assert.deepEqual(records.map(p=>p.system),input.map(p=>p.system));
  const receipt=records[0].runs.earlier.open.receipt;
  const ids=new Set();
  for(const [idx,p]of records.entries()){
    const specs=scenarios(p.system);
    const previous=input[idx];
    assert.deepEqual(Object.keys(p.runs).sort(),Object.keys(options).sort());
    for(const [arm,r] of Object.entries(p.runs)){
      const setup=configuration(previous,arm);
      assert.equal(sha(setup.packet),r.setup.packet);
      assert.deepEqual(r.settings,setup.settings);
      assert.deepEqual(r.open.receipt,receipt);
      checkLaunch(ids,r);
      assert(r.rows.every(e=>e.packet===r.setup.packet));
      r.scores=checkPublic(r,specs,false,new Map());
    }
    const a=p.runs;
    assert.equal(difference(previous.runs.three,a.earlier).same,specs.length);
    for(const [x,y]of [['earlier','withdraw'],['combined','direct'],['combined','permutation']]){
      assert.equal(difference(a[x],a[y]).same,specs.length);
    }
  }
  const arms=summarize(records,'earlier',treatment);
  const [x,y,z,w]=['earlier','noReclaim','justReclaim','combined'].map(k=>arms[k].summary.credits);
  const values=Object.values(arms).map(a=>a.summary);
  const total=f=>values.reduce((s,x)=>s+f(x),0);
  return {arms,program:sha(receipt),interaction:w-y-z+x,processes:ids.size,episodes:total(x=>x.episodes),
    commands:total(x=>x.actions),cuts:total(x=>x.outcome.cuts),peak:Math.max(...values.map(v=>v.peakWidth))};
}
function show({arms,...bill}){
  for(const [k,{summary:r,base:g,againstPrior:a}]of Object.entries(arms)){
    console.log(k,r.credits,g.both,r.actions,r.undo,a.changes.length,a.gains.length,a.losses.length,r.cpu,
      r.cycleMs[1].toFixed(2));
  }
  console.log(bill);
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const target=process.argv[2],input=group();
  if(target){
    assert(!existsSync(target));
    assert.equal(git('status','--porcelain'),'');
    const code=git('rev-parse','HEAD');
    const records=await run(input);
    const verdict=verify(records,input);
    const report={code,revision,records,verdict};
    writeFileSync(target,gzipSync(JSON.stringify(report),{level:9}),{flag:'wx'});
    assert.equal(sha(report),sha(load(target)));
    show(verdict);
  }else{
    const {records,verdict}=load(archive);
    const got=verify(records,input);
    assert.deepEqual(got,verdict);
    show(got);
  }
}
