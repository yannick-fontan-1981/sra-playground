// Public packets are returned by the dispatcher, before the next
// command. Recheck every step and film hash, not only the last image.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {sources} from './graduate-bench.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,pixels} from './interventions.mjs';
import {digest,save,evidence} from './harness.mjs';
export async function packets(r){
  const h=dispatcher(r.seed),b=bench(h,r);
  const rows=[];
  try{
    const opening=await b.prefix(0);
    const w=opening.frame[0].length;
    for(const [i,t] of r.steps.entries()){
      const s=await b.advance(i);
      const film=(s.frames??[]).map(frame=>pixels({frame}));
      rows.push({i,film,after:pixels(s),won:s.levelsCompleted,state:s.state});
      if(t.film)assert.equal(digest(s.frames),t.film);
    }
    return {code:r.code,source:r.hash,w,rows,proof:digest(rows)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const cases=[];
  for(const k of ['REGN','FITE']){
    const a=await packets(sources.find(t=>t.code===k));
    console.log(k,a.rows.length,a.rows.reduce((n,r)=>n+r.film.length,0));
    cases.push(a);
  }
  save(process.argv[2]??evidence+'U149c-public-films.json.gz',{cases});
}
