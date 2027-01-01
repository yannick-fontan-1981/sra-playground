// Isolated symbolic C reader. Its only per-trial input is a typed
// observation. No generator, reachability, expected score or native
// archive is imported. Start with a fresh ledger and cache on every turn.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {detached} from './detached-model.mjs';

export const fingerprint='fbea14ce40ac62ade81419aadf8a9e8b139703ad15f26adf580c162034259003';
export const variations={
  composed:{},fixed:{fixedOptics:true},released:{ignoreCrossing:true},
  both:{fixedOptics:true,ignoreCrossing:true},shadow:{observeTransport:true},
  prior:{transport:false},walking:{noExchange:true},direct:{direct:true}
};
const settings={watch:true,parallel:true,retain:true,distinct:true,split:true,risk:true,services:true,defer:true,
  materials:true,substrates:true,interim:true,arrays:true,transport:true,covers:true};
export const limits={
  tight:{search:2400,edges:24000},ordinary:{search:60000,edges:300000}
};
export async function modules(){
  const result=await preview();
  assert.equal(result.fingerprint,fingerprint);
  return result;
}
// Open fixtures only. The archived launcher above still demands its exact graph.
export async function preview(){
  // Reuse the actual imports of the detached U786b graph. Do not give
  // these references a second path to whole historical programs.
  const {receipt}=await detached('surface-inquiry');
  const observed=createHash('sha256').update(JSON.stringify(receipt)).digest('hex');
  async function sealed(stem){
    const file='gsa/knowledge/'+stem+'.mjs';
    assert(Object.hasOwn(receipt,file));
    return import('../../src/'+file+'?surface-inquiry-without-proposals');
  }
  const {agenda,resolve}=await sealed('common/agenda');
  const {measure}=await sealed('atlas/address-effort');
  const {initialEffort}=await sealed('atlas/projects');
  const {realize}=await sealed('common/surface-program');
  return {agenda,resolve,measure,initialEffort,realize,fingerprint:observed};
}
export function attempt(graph,packet,arm,tier){
  assert(Object.hasOwn(variations,arm)&&Object.hasOwn(limits,tier));
  const start=performance.now();
  const {agenda,resolve,measure,initialEffort,realize}=graph;
  const options={...settings,...variations[arm]};
  const cost=measure({...initialEffort(),...limits[tier]},options);
  const {frame,facts,remaining,menu}=packet;
  const {book,requests}=agenda({frame,menu,remaining},[facts]);
  const items=requests.map(t=>resolve(book,t));
  const r=items.length?realize(items,{menu,remaining,cost,memo:{}},options):{attempts:[],offers:[]};
  // Single destination mark, no unnamed switches. Under these assumptions
  // the emitter can propose at most one complete project.
  assert(r.offers.length<=1);
  const [plan]=r.offers, [a={}]=r.attempts;
  const {spent,branches,cuts,calls}=cost.report();
  const commands=plan?.steps.map(t=>t.d)??[];
  return {needs:requests.map(t=>t.effect),attempted:!!items.length,offer:!!plan,
    commands,predictions:plan?.legs.map(t=>t.after)??[],
    summary:{short:a.demand?.otherMechanism??null,required:a.demand?.required??null,
      transport:a.transport?.relation??null,jobs:a.transport?.jobs??[],
      stages:a.transport?.phases.map(({state,...v})=>v)??[],
      expanded:a.expanded??0,transitions:a.transitions??0,cut:a.cut??null},
    spent,branches,cuts,calls:calls.map(t=>t.term),ms:performance.now()-start};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const zero=performance.now();
  const graph=await modules();
  const coldMs=performance.now()-zero;
  const {inputs,arm,tier}=JSON.parse(readFileSync(0,'utf8'));
  const results=inputs.map(packet=>attempt(graph,packet,arm,tier));
  const {user,system}=process.cpuUsage();
  process.stdout.write(JSON.stringify({fingerprint,coldMs,results,
    cpuUs:user+system,peakKiB:process.resourceUsage().maxRSS}));
}
