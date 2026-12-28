// One count per mechanism, never per game, role or parameter setting.
// The programs are run before the catalogue is consulted for comparison.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {questions,variantsFor,observe,investigate} from '../../src/gsa/factors/variations/collection.mjs';
import {patterns,axes,criterion} from './variation-book.mjs';

export const sizes=[3,2,5,8];
export const codeOf=(axis,i)=>'Q'+String(questions.indexOf(axis)+1).padStart(2,'0')+'.'+String(i).padStart(3,'0');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const summary=r=>r.map(t=>t.value).join('');
const positions=[0,1,2,3];
export function execute(axis,index){
  const id=codeOf(axis,index);
  const worlds=sizes.map(size=>positions.map(cell=>observe(axis,index,cell,{size})));
  const response=worlds.map(summary);
  for(const controls of worlds)for(const t of controls){
    const {actual,expected,label,relation='=',value}=t;
    assert(label?.length>2&&t.name&&typeof t.name==='string',id);
    assert.deepEqual(JSON.parse(JSON.stringify(t)),t,id+' invalid reading');
    // The numerical or symbolic result, not a returned verdict, is checked.
    let result;
    if(relation==='='||relation==='≠'){
      const equal=JSON.stringify(actual)===JSON.stringify(expected);
      result=relation==='='?equal:!equal;
    }else if(relation==='∈')result=expected.some(t=>JSON.stringify(t)===JSON.stringify(actual));
    else{
      assert(Number.isFinite(actual)&&Number.isFinite(expected),id);
      const sign=Math.sign(actual-expected);
      result={'>':sign===1,'>=':sign!==-1,'<':sign===-1,'<=':sign!==1}[relation];
    }
    assert.equal(value,Number(result),id);
  }
  const investigation=investigate(axis,index,{order:[2,0,3,1],remaining:4});
  assert.equal(investigation.identified,response[0],id);
  assert.deepEqual(investigation.record.map(t=>t.before),[16,8,4,2]);
  const short=investigate(axis,index,{remaining:3});
  assert(!short.identified&&short.possible.length===2,id);
  return {id,axis,index,method:worlds[0][0].name,response,worlds,
    probes:investigation.record.map(t=>t.input),digest:digest(worlds)};
}
export function runAll(selection=questions){
  const measurements=selection.flatMap(axis=>[...variantsFor(axis).keys()]
    .sort((a,b)=>a-b).map(k=>execute(axis,k)));
  assert.equal(new Set(measurements.map(t=>t.method)).size,measurements.length,'Repeated method name');
  return measurements;
}
export function review(measurements=runAll(),catalogue=patterns()){
  const book=new Map(catalogue.map(t=>[t.id,t]));
  assert.deepEqual(axes,questions);
  const rows={},totals=questions.map(()=>({coded:0,agree:0,diverge:0,vary:0}));
  for(const v of measurements){
    const t=book.get(v.id);
    assert(t&&t.key===v.axis&&!rows[v.id],v.id);
    const aggregate=totals[t.axis];
    const disagree=v.response.some(bits=>bits!==t.bits);
    const changes=new Set(v.response).size>1;
    aggregate.coded++;aggregate[disagree?'diverge':'agree']++;
    aggregate.vary+=+changes;
    rows[v.id]={...v,expected:t.bits,disagree,changes,proposal:digest([t,criterion(t)])};
  }
  const total=Object.fromEntries(Object.keys(totals[0]).map(key=>[key,totals.reduce((n,t)=>n+t[key],0)]));
  assert.equal(total.coded,total.agree+total.diverge);
  return {scope:'constructed mechanisms, independent of declared answers and of native scores',sizes,totals,total,rows};
}
export function slim(report){
  return {...report,rows:Object.fromEntries(Object.entries(report.rows).map(([id,row])=>[id,{
    method:row.method,changes:row.changes,disagree:row.disagree,response:row.response,
    probes:row.probes,readings:row.worlds[0].map(({name,input,...v})=>v)
  }]))};
}
if(import.meta.main){
  const [mode,tag,...requested]=process.argv.slice(2);
  if(mode&&!['--save','--check'].includes(mode))throw Error('Expected --save or --check');
  if(mode)assert.match(tag,/^U\d+[a-z]*$/);
  const path='docs/unified/evidence/'+tag+'-coding.json.gz';
  const old=mode==='--check'?JSON.parse(gunzipSync(readFileSync(path))):undefined;
  if(requested.some(k=>!questions.includes(k)))throw Error('Unknown question');
  const measurements=old?Object.values(old.rows).map(t=>execute(t.axis,t.index)):
    runAll(requested.length?requested:questions);
  const report=review(measurements);
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(report)),{flag:'wx'});
  if(old)assert.deepEqual(report,old);
  console.log(JSON.stringify({total:report.total,digest:digest(report),coded:report.totals.map(t=>t.coded)}));
}
