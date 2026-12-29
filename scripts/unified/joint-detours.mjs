import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {layouts,compare} from './detour-lab.mjs';

export function dualDestinations(tasks){
  // Two equally visible panels. In this control one of the contacts
  // previously interpreted as an intermediate condition ends the task.
  return tasks.filter(t=>t.series===1&&t.tr<4)
    .flatMap(t=>[1,2].map(stopAt=>({...t,stopAt})));
}
export function experiments(mode){
  const tasks=layouts();
  const full=compare(tasks,'one',mode);
  const basis=read(evidence+'U374a-detours.json');
  assert.equal(basis.input,full.input);assert.equal(basis.total.current,full.total.previous);
  assert.equal(basis.total.cost,full.total.previousCost);
  console.log('full',full.total);
  const alternate=compare(dualDestinations(tasks),'one',mode);
  console.log('alternate',alternate.total);
  const narrow=compare(tasks.filter(t=>t.tr<4),'one',mode,25);
  console.log('narrow',narrow.total);
  return {full,alternate,narrow};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=evidence+'U374b-detours.json',r=experiments('combine');
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
}
