// Recover a series of public images for transitions where an intermediate
// change may matter. These are exclusively retrospective measurements.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench} from './interventions.mjs';
import {read,save,digest} from './harness.mjs';
import {reference,archive} from './teaching-sources.mjs';
const path=code=>archive+'films/'+code+'.json.gz';
async function capture(r){
  const host=dispatcher(r.seed),b=bench(host,r);
  try{
    await b.prefix(0);
    const transitions=[];
    for(const [i]of r.steps.entries()){
      const o=await b.advance(i);
      transitions.push(o.frames??[]);
    }
    return {source:r.hash,transitions};
  }finally{host.close()}
}
function verify(r,data){
  assert.equal(data.source,r.hash);assert.equal(data.transitions.length,r.steps.length);
  for(const [i,s]of r.steps.entries()){
    const film=data.transitions[i];
    if(s.film)assert.equal(digest(film),s.film);
    if(s.images!=null)assert.equal(film.length,s.images);
  }
}
export function movie(code){
  let store;
  return (before,after)=>{
    if(!after.film)return;
    store??=read(path(code));
    const film=store.transitions[before.index-1];
    assert.equal(digest(film),after.film);
    return film;
  };
}
if(import.meta.main){
  const [mode,...codes]=process.argv.slice(2);
  for(const code of codes){
    const {source:r}=reference(code);
    const result=mode==='--write'?await capture(r):read(path(code));
    verify(r,result);
    if(mode==='--write')save(path(code),result);else assert.equal(mode,'--check');
    console.log(code,r.steps.length,r.steps.filter(t=>t.film).length);
  }
}
