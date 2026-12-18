import assert from 'node:assert/strict'
import {view} from './memoire-gi03.mjs'

export const seq=n=>Array.from({length:n},(_,i)=>i)
export const rows=(p,k,xs)=>assert.deepEqual(p(k).map(x=>JSON.stringify(x)).sort(),
  xs.map(x=>JSON.stringify(x)).sort(),k)
export const event=(id,tables={},extra={})=>({id,scope:'a',source:'local',version:'v',revision:0,tables,...extra})
export const history=(events,extra={})=>view({ticks:seq(5),asOf:4,versions:[{id:'v',parents:[]}],
  head:'v',scopes:['a'],events,...extra})
