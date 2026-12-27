import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {trial,physical,summary} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';

const root='counted-factoredgrammar';
const design=[];
const add=(start,remove='',view='native')=>design.push({
  start,policy:root+(remove?'without'+remove:''),view});
for(const start of [0,8,null])for(const cut of ['wordbreaksunitcue','unitcue','wordbreaks',''])add(start,cut);
for(const v of projections)add(0,'',v);
for(let n=1;n<8;n++)add(n);

export function report(arms){
  assert.equal(arms.length,design.length);
  const {source,fingerprint,node,code,memoryDigest}=arms[0].packet.receipt;
  const rows=arms.map((t,i)=>{
    const {policy,view,start}=design[i],r=t.packet.receipt;
    for(const [k,v]of Object.entries({source,fingerprint,node,code,memoryDigest,policy,view}))
      assert.equal(r[k],v);
    assert.equal(start,t.start);
    assert(!r.steps.some(v=>v.film));
    if(start!==null)assert.equal(t.record.find(p=>p.raw!==p.seen)?.turn,start);
    return summary(t);
  });
  const effects=[];
  for(const start of [0,8,null]){
    const group=rows.filter(t=>t.view==='native'&&t.start===start);
    const key=name=>group.map(t=>t[name]);
    const interaction=([b,a,c,ac])=>ac-a-c+b;
    effects.push({start,levels:key('levels'),steps:key('steps'),interaction:interaction(key('levels')),
      costInteraction:interaction(key('steps'))});
  }
  const variants=rows.filter(t=>t.view!=='native');
  const cold=rows.find(t=>t.policy===root&&t.view==='native'&&t.start===0);
  return {source,fingerprint,node,code,memoryDigest,digest:digest(arms),effects,
    physicalMatches:variants.filter(t=>t.physical===cold.physical).length,
    steps:rows.reduce((n,t)=>n+t.steps,0),cpuUs:rows.reduce((n,t)=>n+t.cpuUs,0),rows};
}
const target=evidence+'U181c-strips.json.gz',out=evidence+'U181c-outcomes.json';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,folder,code,start='0',stride='1']=process.argv.slice(2);
  assert(['--run','--pack','--check','--replay'].includes(mode));
  const name=i=>join(folder,'reading-'+i+'.json.gz');
  if(mode==='--run'){
    assert(Number.isSafeInteger(+start)&&+start>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+start;i<design.length;i+=+stride){
      const arm=design[i];
      const t=await trial(code,arm.policy,arm.start,arm.view),v=summary(t);
      save(name(i),t);
      console.log(i,v.policy,v.view,v.start,v.levels,v.steps,v.forecasts,v.correct,v.refuted.length);
    }
  }else{
    const arms=mode==='--pack'?design.map((_,i)=>read(name(i))):read(target);
    const result=report(arms);
    if(mode==='--pack'){
      save(target,arms);
      save(out,result);
    }else{
      assert.equal(digest(result),digest(read(out)));
      if(mode==='--replay')for(const t of arms){
        const {packet,record,start,proof}=t;
        const verified=await physical(inspect(packet),record,start,packet.receipt.unified.decisions);
        assert.deepEqual(verified,proof);
      }
    }
    console.log(result.effects,result.physicalMatches,result.steps,result.cpuUs);
  }
}
