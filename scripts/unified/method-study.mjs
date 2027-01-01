// Same A+B, no supplied connection in the treatment graph. This selection
// is fixed for the whole roster. It never reaches the learner as an ID.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {policies as known} from './prepared-study.mjs';
import {runAdmissions} from './open-batches.mjs';
import {save,digest} from './harness.mjs';
import {executeCycle} from './reconstruct.mjs';
import {detached} from './detached-model.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';

const use=(controls={},prior=known.model,settings={})=>({...prior,
  surface:{...prior.surface,prepareInput:false,methods:true,...controls},
  measureMethods:true,...settings});
export const policies=Object.freeze({
  model:use(),prior:known.model,absent:known.prior,
  prescribed:use({givenLink:true}),ordered:use({givenOrder:true}),
  both:use({givenLink:true,givenOrder:true}),
  types:use({matchTypesOnly:true}),cut:use({detachLink:true}),
  withheld:use({},known.model,{denyAssembly:true}),
  all:use({systematic:true}),unprotected:use({unprotected:true}),
  cheap:use({cheapProof:true}),flat:use({hideRoles:true}),
  noquantity:use({hideStock:true}),impatient:use({broadContrast:true}),
  direct:use({},known.direct),permuted:use({reverseProviders:true},known.permuted)
});
export const names=Object.keys(policies);
export const access=policy=>policy.surface.prepareInput||policy.surface.givenLink?'given':'free';
export async function prepare(){
  const free=await detached('free-inquiry'),given=await detached('term-inquiry');
  const linkage={free:free.receipt,given:given.receipt};
  assert.equal(Object.values(linkage.free).filter(t=>t.removed).length,3);
  const identity=digest(linkage);
  return {linkage,async execute(arm,code,configuration=policies){
    assert(Object.hasOwn(configuration,arm));
    const policy=configuration[arm],branch=access(policy);
    const graph=branch==='free'?free:given;
    const result=await executeCycle(code,policy,graph.createCommon,createInquiry,identity);
    return {...result,branch};
  }};
}
export async function runMethods(url,configuration=policies,codes){
  const branches=Object.keys(configuration);
  const {execute,linkage}=await prepare();
  assert.deepEqual(process.argv[3].split(','),branches);
  await runAdmissions(url,branches,(arm,code)=>execute(arm,code,configuration),
    {arms:configuration,linkage:digest(linkage)},process.argv.slice(2),codes);
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runMethods(import.meta.url);
