// Offline review sources. Never import these identities or either side of a
// recorded decision from the common pilot.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,digest,evidence,matchSet} from './harness.mjs';
import {teachers} from './teach-forecasts.mjs';
import {teacherEvidence,successes,initial,outside} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {consult} from '../hid/paper.mjs';
import {additionalReference,admission} from './teaching-admissions.mjs';

export const archive=evidence+'U211c/';
export const course='docs/unified/distillation/decisions/';
const books='docs/unified/distillation/';
const papers=read(books+'sources.json').games;
const packet=c=>archive+'intents/'+c+'.json.gz';
export function encode(cases,dir){
  const list=loadRegister().filter(t=>outside.includes(t.code));
  matchSet(list,outside);
  for(const {code,source}of cases){
    assert(outside.includes(code));
    const e=list.find(t=>t.code===code);
    const path=join(dir,e.tag+'-'+e.policy.slice(8)+'-native','native',e.policy,code+'.json.gz');
    const {receipt:r,sha256}=read(path);
    assert.equal(sha256,digest(r));
    assert.equal(source.receipt,sha256);
    assert.equal(source.hash,digest(r.steps));
    assert.equal(source.audit,digest(r.unified.decisions));
    save(packet(code),r.unified.decisions);
  }
}
let a,b,legacy;
export function reference(code){
  if(!successes.includes(code)){
    const {source,trace,audit,decisions,packets}=additionalReference(code);
    return {source,trace,audit,decisions,packets,kind:'common',paper:papers[code]?.main};
  }
  const teacher=initial.some(t=>t.code===code);
  const group=teacher?(a??=teacherEvidence()):(b??=allCases(loadRegister().filter(t=>outside.includes(t.code))));
  const test=group.find(t=>t.code===code);
  assert(test);
  const {source:r,trace,audit}=test;
  let decisions,kind;
  if(teacher){
    const rows=teachers(r);
    if(rows.length){
      const table=new Map(rows.map(t=>[t.ticket,t]));
      decisions=r.steps.map((s,i)=>table.get('solo/'+(i+1)));
      kind='isolated';
    }else{
      legacy??=read(evidence+'U210c-legacy.json.gz');
      const {receipt,sha256}=legacy.find(t=>t.receipt.code===code);
      assert.equal(digest(receipt),sha256);
      assert.equal(sha256,r.receipt);
      decisions=receipt.unified.decisions;kind='earlier';
    }
  }else{
    decisions=read(packet(code));
    assert.equal(digest(decisions),r.audit);
    kind='common';
  }
  assert.equal(decisions.length,r.steps.length);
  for(const [i,s]of r.steps.entries()){
    const t=decisions[i];
    if(!t){assert.equal(typeof s.action,'string');continue}
    assert.equal(t.ticket,'solo/'+(i+1));
    assert(t.source&&t.after);
    if(t.level)assert.equal(t.level,s.level);
    if(kind==='common')assert.equal(t.outcome,r.intents[i].outcome);
  }
  return {source:r,trace,audit,decisions,kind,paper:papers[code]?.main};
}
export function citation(code,range,root){
  assert(successes.includes(code)||/^[A-Z0-9]{4}$/.test(code)&&existsSync(admission(code)));
  const file=code+'_description_raisonnement.md',ref=papers[code]?.main;
  if(!ref){
    assert(!range?.length,code);
    if(root)assert(!consult(root,code,{}).available);
    return {file,available:false};
  }
  const [first,last]=range;
  assert(Number.isInteger(first)&&Number.isInteger(last)&&first>0&&last>=first&&last-first<20&&last<=ref.lines);
  const expected={file,sha256:ref.sha256,first,last,available:true};
  if(root){
    const {excerpt,...identity}=consult(root,code,{first,last});
    assert.deepEqual(identity,expected);
    assert(excerpt.trim().length>0);
  }
  return expected;
}
if(import.meta.main){
  const [op,dir]=process.argv.slice(2);
  if(op==='--collect')encode(allCases(loadRegister().filter(t=>outside.includes(t.code))),dir);
  else assert.equal(op,'--check');
  const counts={};
  for(const c of successes){
    assert(!outside.includes(c)||existsSync(packet(c)));
    const {kind,decisions}=reference(c);
    counts[kind]=(counts[kind]??0)+decisions.length;
  }
  console.log(counts);
}
