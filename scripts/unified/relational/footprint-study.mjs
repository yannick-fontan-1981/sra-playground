// Frozen sources and separate invocations for acquisition, transfer
// without training records, and final verification after both phases.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from '../harness.mjs';
import {acquire,validateSchool} from './footprint-school.mjs';
import {apply,audit,scenes,strata,editions} from './footprint-field.mjs';
import {validateProof} from '../../../src/gsa/knowledge/common/evidence-footprint.mjs';

export const cohorts=[0,1,2,3],base='docs/unified/evidence/U872b-';
export const school=base+'learning.json.gz',snapshot=base+'memory.json.gz';
export const path=i=>base+'transfer-'+i+'.json.gz';
const seed=(source,i,label)=>digest([source,'track-reactivate',i,label]);
export const terrain=(source,i)=>scenes(seed(source,i,'testing'));
export function authority(source){
  assert(/^[a-f0-9]{40}$/.test(source));
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  assert.equal(git('rev-parse','HEAD'),source);
  assert.equal(git('diff','--name-only','HEAD','--','scripts/unified/relational',
    'src/gsa/knowledge/common','scripts/unified/transmission/room.mjs'),'');
}
function checked(collection){
  return collection.records.map((t,i)=>validateSchool(seed(collection.source,i,'training'),t));
}
async function learn(source){
  const records=[];
  for(const i of cohorts)records.push(await acquire(seed(source,i,'training')));
  return {source,records};
}
export function loadMemory(){
  const {source,states,seal}=read(snapshot);
  assert.equal(digest(states),seal);
  assert.equal(states.length,cohorts.length);
  for(const state of states)for(const k of Object.values(state))validateProof(k);
  return {source,states};
}
async function train(source){
  authority(source);assert(!existsSync(snapshot)&&!existsSync(school));
  const collection=await learn(source),proofs=checked(collection);
  save(school,collection);
  const states=proofs.map(x=>x.memory);
  save(snapshot,{source,states,seal:digest(states)});
  console.log(digest(states));
  for(const p of proofs)console.log(Object.entries(p.summary).map(([k,t])=>
    k+'='+t.unique+'/'+t.correct+'@'+t.edges).join(' '));
}
async function measure(source,i){
  const m=loadMemory();
  assert.equal(m.source,source);
  const data=terrain(source,i);
  const trial=await apply(m.states[i],data);
  const report=audit(data,trial,m.states[i]);
  return {source,i,domain:digest(data),memory:digest(m.states[i]),...trial,report};
}
export function combine(reports){
  const table={};
  for(const k of Object.keys(reports[0])){
    const t=table[k]={};
    for(const group of [...Object.keys(strata),'all']){
      const curves=reports.map(r=>group==='all'?r[k].total:r[k].regions[group].series);
      const points=curves[0].map((p,i)=>Object.fromEntries(Object.keys(p).map(m=>
        [m,sum(curves,s=>s[i][m])])));
      const scores=group==='all'?[]:reports.map(r=>r[k].regions[group].threshold);
      t[group]={points,scores};
    }
  }
  return table;
}
async function verify(repeat){
  const {source,states}=loadMemory(),e=read(school);
  assert.equal(e.source,source);
  const t=checked(e);assert.deepEqual(t.map(v=>v.memory),states);
  if(repeat){
    const copy=await learn(source);
    assert.deepEqual(checked(copy),t);
    for(const i of cohorts)for(const [k,c]of Object.entries(copy.records[i].courses))
      assert.deepEqual(c.out,e.records[i].courses[k].out);
  }
  const reports=[];
  for(const i of cohorts){
    const item=read(path(i)),data=terrain(source,i);
    assert.equal(item.domain,digest(data));assert.equal(item.source,source);
    assert.equal(item.memory,digest(states[i]));assert.equal(item.i,i);
    assert.deepEqual(Object.keys(item.groups),Object.keys(editions(states[i])));
    const r=audit(data,item,states[i]);
    assert.deepEqual(r,item.report);
    if(repeat)assert.deepEqual((await measure(source,i)).report,r);
    reports.push(r);
    console.log(i,digest(r));
  }
  const total=combine(reports);
  for(const name of Object.keys(strata)){
    console.log(name,...['cold','A','B','shadow','literal','reflexOff'].map(k=>
      total[k][name].points.map(t=>t.won).join('/')));
  }
  console.log('checked',digest(total));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,source,n]=process.argv.slice(2);
  if(op==='--train')await train(source);
  else if(op==='--collect'){
    authority(source);
    for(const i of n===undefined?cohorts:[Number(n)]){
      assert(cohorts.includes(i)&&!existsSync(path(i)));
      const item=await measure(source,i);
      save(path(i),item);console.log(i,digest(item.report));
    }
  }else await verify(op==='--replay');
}
