// The registry and this selection are used only in the examiner.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest} from './admissions.mjs';
import {build} from './reproject-acquisition.mjs';
import {runSeries} from './development-pairs.mjs';
const lessons=JSON.parse(readFileSync('docs/unified/instruction/discretion.json','utf8'));
const trial=controls=>({lessons,controls:{reprojectMotion:true,...controls}});
export const rooms={
  old:{controls:{},lessons},careful:trial({}),quiet:trial({deferReprojection:true}),
  active:trial({allowPrediction:true}),silent:trial({allowPrediction:true,deferReprojection:true}),
  conflict:trial({allowPrediction:true,onlyConflict:true}),surprise:trial({allowPrediction:true,onlySurprise:true}),
  direct:trial({allowPrediction:true,direct:true}),restart:trial({allowPrediction:true})
};
assert.equal(digest(rooms.old),'ed11d6096194cfc13771b22b508b6afc51f7456251e635890601653194e6f547');
export const plan=['SS06','SS08','SS09','SS10'].flatMap((code,i)=>{
  const names=Object.keys(rooms);
  return names.map((_,j)=>({code,arm:names[(i+j)%names.length]}));
});
export const chamber='e5b56f90f842c3512c71fe6a3b47762743404aafa888cc718e4052c36c1743dd';
export const scratch='../u-lab/U937-programs/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runSeries({url:import.meta.url,build,chamber,plan,rooms,scratch});
