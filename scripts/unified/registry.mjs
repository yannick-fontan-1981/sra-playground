// Parent-side library assembly and verification. An anonymous pilot
// imports restrict.mjs only. No cohort, score or identity reaches it.
import assert from 'node:assert/strict';
import { read,evidence } from './harness.mjs';
import { experiences,induced,guarded,slices,subtractions,treatment,verifyIsolation } from './restrict.mjs';

const registry=new Map();
export function registryFile(arm){
  if(guarded.includes(arm))return 'U59h-register.json';
  if(induced.includes(arm))return 'U59e-register.json';
  if(experiences.includes(arm))return 'U59b-register.json';
  if(subtractions.includes(arm))return 'U57-gates.json';
  if(slices.includes(arm))return 'U56-withdrawals.json';
  return 'U56-separation.json';
}
export function verifyLibrary(row){
  const arm=treatment(row.policy,!!row.separation);
  if(!arm){assert(!row.separation);return;}
  const path=evidence+registryFile(arm);
  if(!registry.has(path)){
    const data=read(path);
    registry.set(path,data.summaries??data);
  }
  const entries=registry.get(path).filter(g=>g.test.includes(row.code));
  assert.equal(entries.length,1);
  verifyIsolation(row.separation,entries[0].arms[arm].digest);
}
export async function forPilot(arm,code){
  if(guarded.includes(arm))return (await import('./reliability.mjs')).reliable(arm,code);
  if(induced.includes(arm))return (await import('./refit.mjs')).refitted(arm,code);
  if(experiences.includes(arm))return (await import('./experience-bank.mjs')).experiencePacket(arm,code);
  if(subtractions.includes(arm))return (await import('./withdrawals.mjs')).separate(arm,code);
  if(slices.includes(arm))return (await import('./withdrawals.mjs')).subset(arm,code);
  if(arm)return (await import('./heritage.mjs')).packet(arm,code);
}
