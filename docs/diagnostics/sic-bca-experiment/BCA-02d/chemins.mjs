// Fixed sends for development worlds only. A path is written down by the
// experimenter. Neither the action advice nor the verdict drives the path.
import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {veille} from './veille.mjs';
import {world} from './jumeaux.mjs';

export const settings=[];
for(const request of [0,1]) for(const cross of [false,true])
  for(const swap of [false,true]) for(const values of [[0,1],[1,0],[0,0],[1,1]])
    settings.push({request,cross,swap,values});

export const one=['first','back'],both=[...one,'other','back'];
export function trial(config,path) {
  const w=world(config),o=veille(w.initial),events=[];
  let prefix=id(w.initial),state='live';
  for(const key of path) {
    const xy=Array.isArray(key)?key:w[key];
    const pre=o.before(),send=o.sent(xy),seal=id([prefix,pre,send]);
    const result=w.click(xy);
    const out=o.returned(result.rows);
    assert.equal(seal,id([prefix,pre,send]));
    events.push({prefix,pre,send,seal,out,event:result.event});
    state=result.state;
    prefix=id([prefix,xy,out.outcome.after]);
  }
  const plan=o.before();
  return {events,prefix,plan,state,seal:id([prefix,plan]),correct:w.correct};
}
export function sameStart(reference,other) {
  const n=reference.events.length;
  assert.deepEqual(other.events.slice(0,n).map(e=>e.seal),reference.events.map(e=>e.seal));
  const next=other.events[n]??other;
  assert.equal(reference.prefix,next.prefix);
  assert.deepEqual(reference.plan,next.pre??next.plan);
}
