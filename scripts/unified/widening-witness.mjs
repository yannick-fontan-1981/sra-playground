// Offline experiment on a declared development example. No driver or
// policy imports this file. Stop after the first observation or one
// intervention followed by a common action. Never search for a victory.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {recordAt,mentors,decode} from './distill-records.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {laboratory} from './branch-tests.mjs';
import {move,scan,displacements} from '../../src/gsa/factors/scene.mjs';

const readout=s=>({frame:pixels(s),w:s.frame[0]?.length,state:s.state,available:s.availableActionIds});
const screen=t=>scan(decode(t.frame,t.w));
const point=([x,y])=>({action:6,point:{x,y}});
export function compact(block){
  const {opening,tests}=block;
  return tests.map(({history,condition})=>{
    const end=history.at(-1);
    const pre=history.length===1?opening:history[0].effect;
    const m=screen(pre),n=screen(end.effect);
    const delta=displacements(m,n).pairs.map(t=>({from:t.old.p,to:t.now.p,size:[t.old.a,t.old.b],d:t.d}));
    return {condition,action:end.cmd.action,complete:!end.credited&&end.effect.state==='NOT_FINISHED',delta};
  });
}

export async function collect({source,starts},dir){
  const m=mentors.find(v=>v.code===source);
  assert(m);
  const sample=recordAt(dir,m);
  const h=dispatcher(m.seed),b=bench(h,m),rows=[];
  try{
    for(const {index,selectors=[]} of starts){
      const base=await b.prefix(index);
      const opening=readout(base),branch=laboratory(b,m,index,base);
      assert.equal(opening.frame,sample.events[index].frame);
      const tests=[];
      const arms=[{condition:'alone'},...selectors.map(({condition,at})=>({condition,cmd:point(at)}))];
      for(const {condition,cmd} of arms){
        for(const action of opening.available.filter(move)){
          const word=cmd?[cmd,{action}]:[{action}];
          const r=await branch(word,readout,(_,k,t)=>k<word.length&&
            (t.state!=='NOT_FINISHED'||!t.availableActionIds.includes(action)));
          assert.equal(r.restored,signature(base));
          assert.equal(r.history.length,word.length);
          tests.push({condition,...r});
        }
      }
      rows.push({index,opening,signature:signature(base),tests});
    }
    return {source,trace:sample.proof,history:m.hash,rows,costs:b.costs};
  }finally{h.close()}
}
export function checkSurvey(spec,report){
  assert.equal(spec.source,report.source);
  assert.equal(report.history,mentors.find(v=>v.code===report.source).hash);
  assert.deepEqual(spec.starts.map(s=>s.index),report.rows.map(r=>r.index));
  const summary=[];
  for(const [i,row] of report.rows.entries()){
    const {selectors=[]}=spec.starts[i];
    const menu=row.opening.available.filter(move);
    const conditions=['alone',...selectors.map(t=>t.condition)];
    for(const c of conditions){
      const arms=row.tests.filter(t=>t.condition===c);
      assert.deepEqual(arms.map(t=>t.history.at(-1).cmd.action),menu);
      assert.equal(new Set(arms.map(t=>t.history.at(-1).before)).size,1);
      for(const a of arms){
        let sig=row.signature;
        for(const t of a.history){
          assert.equal(t.before,sig);sig=t.after;
        }
        if(c==='alone')assert.equal(a.history.length,1);
        else assert.deepEqual(a.history[0].cmd,point(selectors.find(t=>t.condition===c).at));
        assert.equal(a.restored,row.signature);
      }
    }
    summary.push({index:row.index,controls:compact(row)});
  }
  return {tests:sum(summary,t=>t.controls.length),summary};
}
if(import.meta.main){
  const [op,specPath,dir]=process.argv.slice(2);
  const spec=read(specPath);
  assert.match(spec.tag,/^U\d+[a-z]+$/);
  const file=evidence+spec.tag+'-survey.json.gz';
  if(op==='--collect'){
    const report=await collect(spec,dir);
    const result=checkSurvey(spec,report);
    save(file,{spec,report,result,proof:digest([spec,report,result])});
  }
  const t=read(file);
  assert.deepEqual(t.spec,spec);assert.equal(t.proof,digest([spec,t.report,t.result]));
  assert.deepEqual(checkSurvey(t.spec,t.report),t.result);
  console.log(t.result.tests,t.report.costs,t.proof);
}
