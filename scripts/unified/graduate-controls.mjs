// Test whether the symbol or the click side selects a response.
// Registration and all pre-action forecasts come from the shared library.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {save,evidence,read,digest} from './harness.mjs';
import {sources} from './graduate-bench.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {scan,midpoint} from '../../src/gsa/factors/scene.mjs';
import {combine} from '../../src/gsa/factors/inventory.mjs';
import {increment} from '../../src/gsa/factors/interventions.mjs';

const subjects=['RLAI','RSRV'];
const at=([x,y])=>({action:6,point:{x,y}});
const key=h=>[h.channel,h.law,h.single?'sign':'count'].join('/');
const same=(a,b)=>a?.join()===b?.join();
const forecast=(q,v,i)=>Object.fromEntries(q.hypotheses.map(h=>[key(h),increment(v,h.amounts[i],q.capacity,h.law)]));
const summary=ob=>({active:ob.active,values:ob.values});
const initial=s=>{
  const e={};
  combine(e,s,[],{consensus:true,reinterpret:true});
  assert.equal(e.inventories.length,1);
  return e.inventories[0];
};
function trial(q,l){
  const rows=[],wins=[];
  const compare=(kind,u,i,seen,command,extra={})=>{
    const forecasts=forecast(q,u.values,i);
    const fits=Object.keys(forecasts).filter(k=>same(forecasts[k],seen.values));
    const sample={kind,i,command,...extra,before:u.values,forecasts,observed:seen.values,active:seen.active,fits};
    rows.push(sample);
    return sample;
  };
  const result=()=>{
    const first=rows.filter(v=>v.kind==='half'),second=rows.filter(v=>v.kind==='next');
    const controls=second.filter(t=>t.restored||!t.observed);
    const both=first.concat(second.filter(t=>!controls.includes(t)));
    const accepted=tests=>Object.keys(first[0].forecasts).filter(k=>tests.every(t=>t.fits.includes(k)));
    const pairs=first.filter(t=>t.channel===0).map(t=>{
      const other=first.find(z=>z.i===t.i&&z.channel===1);
      return {i:t.i,same:other?.to===t.to};
    });
    const scores=Object.fromEntries(Object.keys(first[0].forecasts).map(k=>[k,both.filter(t=>t.fits.includes(k)).length]));
    return {level:l,first:q.first,capacity:q.capacity,rows,pairs,wins,restorations:controls.length,scorable:both.length,opening:accepted(first),all:accepted(both),scores};
  };
  return {compare,result,wins};
}
// An additional intervention can discriminate policies that all
// one- and two-command histories have left tied. Plan it without
// looking at the held-out third or later state.
function series(q,lab){
  const bank=q.hypotheses.filter(h=>lab.all.includes(key(h)));
  const lower=Object.fromEntries(lab.all.map(k=>[k,null]));
  let challenge;
  for(let mask=1;mask<2**q.controls.length;mask++){
    const path=q.first.active.filter(j=>mask&(1<<j));
    const predictions={};
    for(const h of bank){
      const v=path.reduce((u,j)=>increment(u,h.amounts[j],q.capacity,h.law),q.first.values);
      const k=key(h);
      predictions[k]=v;
      if(same(v,q.capacity)&&(lower[k]==null||path.length<lower[k]))lower[k]=path.length;
    }
    if(new Set(Object.values(predictions).map(v=>v.join())).size>1&&
      (!challenge||challenge.path.length>path.length))challenge={path,predictions};
  }
  return {lower,challenge};
}
async function study(r,entry){
  reviewCase(r,entry.trace,entry.audit);
  const h=dispatcher(r.seed),{prefix,advance,restore,costs,call}=bench(h,r);
  const levels=[],decisions=[];
  let round,q;
  try{
    let current=await prefix(0),opening=true;
    for(const [index,step] of r.steps.entries()){
      const before=signature(current),s=scan(current.frame);
      if(opening){
        q=initial(s);
        round=trial(q,step.level);
        for(const [i,v] of q.controls.entries()){
          for(const [channel,side] of v.channels.entries()){
            const command=at(midpoint(side[0].box));
            const guesses=forecast(q,q.first.values,i);
            const n=await call(command);
            assert.equal(n.levelsCompleted,current.levelsCompleted);
            const after=q.state(scan(n.frame));
            const t=round.compare('half',q.first,i,after,command,{channel,from:before,to:signature(n)});
            assert.deepEqual(t.forecasts,guesses);
            assert.deepEqual(after.active,q.first.active.filter(x=>x!==i));
            // A second click on another control probes overflow and
            // repetition. Return to the opening without hidden snapshots.
            let terminal=n;
            if(channel===0){
              const again=await call(command);
              const replay=q.state(scan(again.frame));
              t.repeat={same:signature(again)===signature(n),sameValues:same(after.values,replay.values)};
              terminal=again;
              if(t.repeat.same&&again.state==='NOT_FINISHED'){
                for(const j of after.active){
                  const press=at(midpoint(q.controls[j].box));
                  const predicted=forecast(q,after.values,j);
                  const z=await call(press),credit=z.levelsCompleted>n.levelsCompleted;
                  if(credit)round.wins.push({i,j,from:signature(n),to:signature(z),
                    fit:Object.keys(predicted).filter(k=>same(predicted[k],q.capacity))});
                  if(!credit){
                    const v=round.compare('next',after,j,q.state(scan(z.frame)),press,{preceded:i,from:signature(n),to:signature(z),restored:signature(z)===before,status:z.state});
                    assert.deepEqual(predicted,v.forecasts);
                  }
                  if(!credit&&z.canUndo){
                    const u=await call({action:'undo'});
                    if(signature(u)===signature(n)){costs.undo++;terminal=u;continue}
                  }
                  terminal=await prefix(index);
                  terminal=await call(command);
                  assert.equal(signature(terminal),signature(n));
                }
              }
            }
            current=(await restore(index,terminal,false,true,true)).state;
            assert.equal(signature(current),before);
          }
        }
        const lab=round.result();
        const {lower,challenge}=series(q,lab);
        lab.lower=lower;
        if(challenge){
          for(const i of challenge.path){
            current=await call(at(midpoint(q.controls[i].box)));
            if(current.levelsCompleted>=step.level||current.state!=='NOT_FINISHED')break;
          }
          const credit=current.levelsCompleted>=step.level;
          const seen=credit?q.capacity:q.state(scan(current.frame)).values;
          const fits=lab.all.filter(k=>same(challenge.predictions[k],seen));
          lab.challenge={...challenge,observed:seen,hash:signature(current),credit,fits};
          current=await prefix(index);
          assert.equal(signature(current),before);
        }
        const both=lab.rows.filter(t=>t.kind==='next').map(t=>[t.preceded,t.i,t.to])
          .concat(lab.wins.map(t=>[t.i,t.j,t.to]));
        lab.orderPairs=both.filter(([a,b])=>a<b).map(([a,b,to])=>({
          a,b,same:both.some(([i,j,v])=>i===b&&j===a&&to===v)}));
        levels.push(lab);
      }
      const u=q.state(s);
      const pos=step.point&&u.active.find(i=>{
        const [l,b,x,y]=q.controls[i].box;
        return step.point.x>=l&&step.point.x<=x&&step.point.y>=b&&step.point.y<=y;
      });
      const guesses=pos!=null?forecast(q,u.values,pos):{};
      const next=await advance(index),credit=next.levelsCompleted>current.levelsCompleted;
      const seen=credit?undefined:q.state(scan(next.frame));
      decisions.push({index,level:step.level,action:step.action,pos,before:summary(u),credit,
        forecasts:guesses,after:seen&&summary(seen),outcome:next.state,
        fits:seen?Object.keys(guesses).filter(k=>same(guesses[k],seen.values)):[]});
      current=next;opening=credit;
    }
    assert.equal(current.state,'WIN');
  }finally{h.close()}
  return {code:r.code,source:r.hash,levels,decisions,costs};
}
export async function investigate(){
  const {cases}=read(archive),results=[];
  for(const k of subjects){
    const result=await study(sources.find(t=>t.code===k),cases.find(t=>t.code===k));
    results.push(result);
    for(const l of result.levels)console.log(k,l.level,l.pairs.filter(p=>p.same).length,l.rows.length,l.opening,l.all,l.lower,l.challenge?.fits);
  }
  return {results,proof:digest(results)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  save(process.argv[2]??evidence+'U148g-controls.json.gz',await investigate());
}
