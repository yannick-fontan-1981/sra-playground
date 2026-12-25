// Distinct games and altered depictions are different experimental units.
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {intentions} from '../../src/gsa/factors/alignment.mjs';
import {orientationFor} from './teach-reference.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function views(rows){
  const w=rows[0].length,h=rows.length;
  return {
    original:[rows,t=>t],
    rotation:[rows[0].map((_,j)=>rows.map(row=>row[j]).reverse()),([x,y])=>[y,2*(h-1)-x]],
    reflection:[rows.map(row=>row.slice().reverse()),([x,y])=>[2*(w-1)-x,y]],
    palette:[rows.map(row=>row.map(v=>(5*v+7)%16)),t=>t],
    enlarged:[rows.flatMap(row=>Array(2).fill(row.flatMap(v=>[v,v]))),([x,y])=>[(x-1)/2,(y-1)/2]]
  };
}
export function compare(rows,tree){
  const table={};
  for(const [k,[picture,recover]] of Object.entries(views(rows))){
    const s=scan(picture),hyp=intentions(s,tree);
    const identify=t=>recover([t.x+t.r,t.y+t.s]);
    const signature=t=>[recover(t.q.center),t.q.m.parts.map(identify).sort(),t.q.members.map(identify).sort(),t.q.mask,t.rank];
    const encode=list=>digest(list.map(t=>JSON.stringify(signature(t))).sort());
    table[k]={count:hyp.proof.count,ties:hyp.proof.ties,scored:encode([...hyp.grouped.values()].flat()),
      best:encode(hyp.selected),framing:encode(hyp.framing)};
  }
  return table;
}
export function audit(entries){
  const all=Object.values(entries).flatMap(t=>t.records);
  const result={frames:all.length,worlds:Object.keys(entries).length,candidates:sum(all,t=>t.tests.original.count),
    proposed:all.filter(t=>t.tests.original.count).length};
  for(const k of ['rotation','reflection','palette','enlarged']){
    const errors={};
    for(const name of ['scored','best','framing']){
      errors[name]=all.filter(t=>t.tests.original[name]!==t.tests[k][name]).map(t=>[t.code,t.i]);
    }
    result[k]=errors;
  }
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder]=process.argv.slice(2);
  const file=evidence+'U108-depictions.json.gz';
  const entries=folder==='--show'?read(file).entries:{};
  for(const m of mentors){
    if(folder!=='--show'){
      const {events}=recordAt(folder,m),tree=orientationFor(m.code);
      const records=[];
      for(const [i,x]of events.entries())if(!i||events[i-1].credit){
        records.push({code:m.code,i,tests:compare(decode(x.frame,x.w),tree)});
      }
      entries[m.code]={records,hash:m.hash,proof:digest(records)};
    }
    const t=entries[m.code];
    assert.equal(t.hash,m.hash);assert.equal(t.proof,digest(t.records));
  }
  const summary=audit(entries);
  if(folder==='--show')assert.deepEqual(summary,read(file).summary);
  else save(file,{entries,summary});
  console.log(JSON.stringify(summary).slice(0,900));
}
