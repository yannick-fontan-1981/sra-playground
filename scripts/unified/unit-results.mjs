import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as campaign from './unit-study.mjs';
import {main,stress} from './correspondence-reserve.mjs';
import {counts} from './correspondence-comparison.mjs';
import {overview,issue} from './exposed-matrix.mjs';

const by=(ks,fn)=>Object.fromEntries(ks.map(k=>[k,fn(k)]));
function geometry(r){
  const hints=r.detail.filter(t=>t.partition);
  for(const {partition:p}of hints){
    const a=p.size[p.axis];
    assert(a>2);
    assert(p.support.every(x=>x%a===0));
    if(p.basis==='isolated'){
      assert.equal(p.isolated,1);assert.deepEqual(p.support,[a]);
    }else{
      assert.equal(p.basis,'common-divisor');assert(p.isolated<2);
      assert(p.support[0]>a&&p.support[1]>p.support[0]);
      let [x,y]=p.support;
      while(y)[x,y]=[y,x%y];
      assert.equal(x,a);
    }
  }
  return [hints.length,hints.filter(t=>t.partition.isolated===0).length];
}
export function analyse(groups,db){
  const prior=groups.filter(t=>t.family!=='composed'),probe=groups.filter(t=>t.family==='composed');
  const principal=prior.filter(t=>t.family!=='rival'&&main.includes(t.control));
  const additional=by([...stress,'rival','frozen','composed-frozen'],c=>{
    const rows=c==='composed-frozen'?probe.filter(t=>t.control==='frozen')
      :prior.filter(t=>c==='rival'?t.family===c:t.control===c);
    return by(db.names,a=>counts(rows,a));
  });
  const cuts=by(db.names,a=>{
    const counts=groups.flatMap(t=>t.pair.map(x=>geometry(x[a])));
    return {readings:counts.reduce((n,[v])=>n+v,0),episodes:counts.filter(([v])=>v).length,
      withoutWitness:counts.filter(([,v])=>v).length};
  });
  return {principal:overview(principal,db),additional,cuts,
    control:overview(probe.filter(t=>t.control!=='frozen'),db)};
}
export const options={campaign,analyse,source:'a9a7eb47bd86b358eb5bd8abd77a741fc488c0e5',
  reference:'docs/unified/evidence/U824b-paged.json.gz',asset:'docs/unified/evidence/U825b-unit.json.gz'};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  issue(options,process.argv[2],process.argv[3]);