import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {displayPrefix} from './teaching-views.mjs';
import {seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {equalFace} from '../../src/gsa/symbolic-transitions.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {ReturnPaths} from '../../src/gsa/factors/return-paths.mjs';

const data=evidence+'U213f-';
const records=d=>d?.modelReceipt?.accord?.facets?.conditions??[];
const plan=d=>d?.modeling?.question?.calculation;
const reverse=d=>[1,2,3,4].find(k=>unit[d].every((v,i)=>v===-unit[k][i]));

function phases(decisions){
  const indexes=[];
  for(const [i,d]of decisions.entries())for(const t of records(d))
    if(t.event==='entered')indexes.push({i,contact:t.contact});
    else{
      const entry=indexes.find(v=>v.contact===t.contact);
      if(entry)entry[t.event]=i;
    }
  return indexes;
}
async function replay(row,decisions){
  const h=dispatcher(row.seed),b=bench(h,row),trials=[];
  try{
    for(const {i,vacated,retained}of phases(decisions)){
      if(retained==null)continue;
      const level=row.steps[i].level,start=row.steps.findIndex(t=>t.level===level);
      let {state:s,m}=await displayPrefix(b,row,start);
      const opening=signature(s);
      const history=new ReturnPaths();
      for(let j=start;j<i;j++){
        const origin=seeBoard(m,s.frame).pos;
        s=await b.advance(j);
        const d=row.steps[j].action,dest=seeBoard(m,s.frame).pos;
        history.record('view',origin,d,dest,signature(s));
      }
      const first=seeBoard(m,s.frame);
      s=await b.advance(i);
      const at=seeBoard(m,s.frame).pos;
      const sample=(s,action)=>{
        const v=seeBoard(m,s.frame);
        assert(v);
        return {action,ref:signature(s),state:s.state,occupied:v.pos===at,
          site:v.tiles[at]?.type,changed:!equalFace(v.face,first.face),
          pos:v.pos,credit:s.levelsCompleted>=level};
      };
      const before=first.tiles[at]?.type,trace=[sample(s,row.steps[i].action)];
      for(let j=i+1;j<=retained;j++)trace.push(sample(await b.advance(j),row.steps[j].action));
      const back=[];
      for(let j=retained;j>i;j--){
        const action=reverse(row.steps[j].action);
        s=await b.call({action});
        back.push(sample(s,action));
        if(back.at(-1).occupied||s.state!=='NOT_FINISHED')break;
      }
      const inverse=back.slice();
      async function alternative(learned){
        // Do not compare the new path at a smaller remaining budget.
        s=await b.call({action:'reset'});b.costs.reset++;
        assert.equal(signature(s),opening);
        for(let j=start;j<=retained;j++)s=await b.advance(j);
        assert.equal(signature(s),trace.at(-1).ref);
        back.length=0;
        const inferred=new ReturnPaths();
        while(!back.at(-1)?.occupied&&s.state==='NOT_FINISHED'){
          const v=seeBoard(m,s.frame),source=signature(s);
          for(const p of m.cells)for(let d=1;d<=4;d++){
            const q=m.neighbors(p)[d];
            if(['walk','supply'].includes(v.tiles[q]?.type))
              inferred.record('view',p,d,q,source);
          }
          const route=(learned??inferred).plan('view',v.pos,[at],v.quantity-(learned?2:1),
            learned?inferred:undefined);
          const action=route?.commands[0];
          if(!action)break;
          s=await b.call({action});
          const q=sample(s,action);
          back.push({...q,basis:route.sources[0],inferred:!!route.assumed?.[0]});
          (learned??inferred).record('view',v.pos,action,q.pos,q.ref);
          if(back.length>2*m.cells.length)break;
        }
      }
      if(!back.at(-1)?.occupied)await alternative();
      const geometry=back.slice();
      if(!back.at(-1)?.occupied){
        for(const path of [inverse,geometry]){
          let origin=trace.at(-1).pos;
          for(const t of path){
            history.record('view',origin,t.action,t.pos,t.ref);
            origin=t.pos;
          }
        }
        await alternative(history);
      }
      // Uncover once more. An object that merely hid the receiver
      // would expose its old demand rather than the empty support.
      if(back.at(-1)?.occupied){
        const action=reverse(back.at(-1).action);
        back.push(sample(await b.call({action}),action));
      }
      s=await b.call({action:'reset'});b.costs.reset++;
      assert.equal(signature(s),opening);
      let j=start;
      const through=[];
      for(;j<row.steps.length&&row.steps[j].level===level;j++){
        s=await b.advance(j);
        if(j>retained&&s.levelsCompleted<level){
          const v=sample(s,row.steps[j].action);
          if(v.occupied||through.at(-1)?.occupied)through.push({i:j,...v});
        }
      }
      assert.equal(s.levelsCompleted,level);
      trials.push({i,level,start,vacated,retained,at,before,trace,back,inverse,geometry,through,
        finish:j-1,credit:signature(s),restored:opening});
    }
    return {code:row.code,audit:row.audit,trials,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredacquisitions');
  const rows=[];
  for(const code of ['LS19','LS20']){
    const raw=read(join(dir,code+'.json.gz')),row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
    const r=await replay(row,raw.receipt.unified.decisions);
    rows.push(r);
    console.log(code,r.costs,r.trials.map(t=>[t.before,t.trace.map(x=>x.site).join(','),
      t.back.map(x=>x.site+(x.changed?'+':'-')).join(',')]));
  }
  save(data+'repairs.json.gz',rows);
}

export function acquisitionEvidence(){
  const paired=read(data+'paired.json.gz'),result=read(data+'paired.json');
  const paid=read(data+'repairs.json.gz');
  assert.equal(result.chain,digest(paired));
  const counters=paired.map(p=>{
    const q=p.decisions.flatMap(d=>plan(d)?.sharing??[]);
    const outcomes=phases(p.decisions);
    assert.equal(p.row.hash,p.proof.hash);
    return {code:p.row.code,view:p.row.view,count:q.length,probe:q.filter(t=>t.probe).length,
      kept:q.filter(t=>t.status==='retained').length,finished:p.row.won===p.row.levels,
      retained:outcomes.filter(t=>t.retained>t.vacated&&t.vacated>t.i).length};
  });
  const rehearsals=paid.map(r=>{
    const p=paired.find(t=>t.row.audit===r.audit);
    const data=r.trials.map(q=>{
      const {i,trace,back,vacated,retained,inverse,geometry,through}=q;
      assert.equal(q.before,'goal');
      assert.equal(trace[0].site,'body');
      assert.equal(trace[vacated-i].site,'walk');
      assert.equal(trace[vacated-i].changed,false);
      assert.equal(trace.at(-1).site,'walk');
      assert.equal(trace.at(-1).changed,true);
      assert.equal(trace.at(-1).ref,p.row.steps[retained].after);
      assert.equal(plan(p.decisions[retained]).sharing[0].probe,true);
      assert.equal(q.credit,p.row.steps[q.finish].after);
      assert.equal(back.at(-2).pos,q.at);
      assert.equal(back.at(-1).site,'walk');
      assert(back.every(t=>t.changed&&!t.credit));
      const independent=through.some((t,j)=>t.occupied&&t.changed&&through[j+1]?.site==='walk');
      return {level:q.level,first:i,retained,finish:q.finish,independent,
        inverse:inverse.some(t=>t.occupied),geometry:inverse.some(t=>t.occupied)?null:geometry.some(t=>t.occupied),
        steps:back.length,assumed:back.filter(t=>t.inferred).length};
    });
    return {code:r.code,costs:r.costs,data};
  });
  return {chain:result.chain,controls:digest(paid),counters,rehearsals};
}
