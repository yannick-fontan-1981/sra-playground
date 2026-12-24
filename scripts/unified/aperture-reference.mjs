// Offline falsification only. The action trace is read here, never by
// the decision process. Rebuild each public film in a separate host.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save} from './harness.mjs';
import {chamber} from '../../src/gsa/aperture-view.mjs';
import {initialize} from '../../src/gsa/ballistic-links.mjs';
import {addressed} from '../../src/gsa/ballistic-controls.mjs';
import {projected,observed,filmEvidence,underlying} from '../../src/gsa/aperture-evidence.mjs';

const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const traces=JSON.parse(gunzipSync(readFileSync(process.argv[4]??'../hid08-complete/'+code+'.json.gz')));
const host=dispatcher(g.seed),collection=[];
try{
  let b=await host.send({type:'load',code,level:1});
  for(const {l,steps} of traces){
    const m=chamber(b.frame),events=[];
    let s=initialize(m),frames=0;
    for(const {grid,id,data} of steps){
      assert.equal(b.frame.flat().map(t=>t.toString(16)).join(''),grid);
      const c={action_ref:'ACTION'+id,data},a=projected(m,s,addressed(m,c));
      const z=await host.send({type:'action',actionId:id,...(id===6?{data}:{})});
      const credit=z.levelsCompleted>b.levelsCompleted;
      assert.equal(credit,!!a.s.credit);
      if(!credit){
        const v=observed(m,z.frame);
        for(const k of ['retained','switches','services'])assert.deepEqual(a[k],v[k]);
        underlying(m,v);
      }
      const path=filmEvidence(m,z.frames,a);
      if(a.path.length)assert.deepEqual(path,a.path);
      frames+=a.path.length;
      events.push({before:digest(grid),c,after:digest(z.frame),credit,projection:digest(a.path),
        measured:path&&digest(path),physical:a.path.length,images:z.frames.length});
      s=a.s;b=z;
    }
    assert(events.at(-1).credit);
    collection.push({level:l,frames,events});
    console.log(l,frames,events.length);
  }
  if(file)save(file,{code,autonomous:false,collection});
}finally{host.close()}
