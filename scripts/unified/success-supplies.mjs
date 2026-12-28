// Historical training interventions only. Align the teacher's order
// with the observed values and frames, never the live policy.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {assignments} from '../../src/gsa/factors/populations.mjs';
import {imprint,previews} from '../../src/gsa/factors/references.mjs';
import {exchange,stockSignature,matchesStock,simplify,restoreLayout} from '../../src/gsa/factors/residual-stock.mjs';
import {read,save,digest,evidence} from './harness.mjs';
export const path=evidence+'U212k-supplies.json.gz';
const select=([x,y])=>({action:6,point:{x,y}});
export function initial(frame,c){
  const old=scan(frame);
  const spec=assignments({old,mark:old.label(c)})[0];
  return {old,spec,template:imprint(old,spec)};
}
export async function altered({source:r}){
  const h=dispatcher(r.seed),b=bench(h,r);
  try{
    const opening=await b.prefix(0),first=r.steps[0].point;
    const {template}=initial(opening.frame,[first.x,first.y]);
    const at=r.steps.findIndex(t=>t.level===6);
    const start=await b.prefix(at),s=scan(start.frame);
    const spec=previews(s,template)[0],stock=stockSignature(spec,s);
    const {goals}=stock;
    const move=i=>({from:i,to:goals[i]});
    const a=goals[5];
    const wrong=[7,0,3,8,2].map(move).concat([{from:1,to:a},{from:6,to:a},
      {from:a,to:goals[6]},move(5),{from:6,to:goals[1]},move(4)]);
    const proof=simplify(stock.initial,wrong,goals);
    const attempts=[];
    for(const mode of ['exchange','direct','erased','stale','undo']){
      let root=await b.prefix(at),layout=stock.initial;
      const commands=mode==='direct'?proof.rebuilt:
        mode==='erased'?wrong.filter((_,i)=>!proof.removed.includes(i)):
        mode==='stale'?wrong.map((t,i)=>i===9?move(1):t):wrong;
      const frames=[],results=[];
      const act=async step=>{
        root=await b.call(step);
        frames.push(root.frame);
        results.push({step,hash:signature(root),credit:root.levelsCompleted>=6});
      };
      for(const [j,{from,to}]of commands.entries()){
        await act(select(spec.sites[from].p));
        await act(select(spec.sites[to].p));
        if(mode==='undo'&&j===5){
          if(root.canUndo)await act({action:'undo'});
          break;
        }
        if(mode==='exchange'||mode==='direct'){
          layout=exchange(layout,from,to);
          assert(matchesStock(scan(root.frame),stock,layout),mode+' '+j);
        }
      }
      if(mode!=='undo')await act({action:5});
      attempts.push({mode,frames,results});
    }
    return {source:r.hash,at,frame:start.frame,stock,goals,wrong,proof,attempts,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main){
  const test=reference('SB26');
  if(process.argv[2]==='--capture')save(path,await altered(test));
  const q=read(path);
  console.log(q.proof.removed,q.proof.stale);
  for(const t of q.attempts)console.log(t.mode,t.results.length,t.results.at(-1).credit,t.results.at(-1).step);
}
import {Stock} from '../../src/gsa/factors/residual-stock.mjs';
export const resumePath=evidence+'U212k-resume.json.gz';
export async function resume({source:r},data=read(path)){
  const h=dispatcher(r.seed),b=bench(h,r);
  const {stock,wrong,at}=data;
  try{
    const runs=[];
    for(const prefix of [6,7,8]){
      let current=await b.prefix(at);
      assert.deepEqual(current.frame,data.frame);
      const ledger=new Stock(stock),events=[];
      const act=async step=>{
        current=await b.call(step);
        events.push({step,hash:signature(current),credit:current.levelsCompleted>=6,frame:current.frame});
      };
      const place=async(from,to)=>{
        for(const j of [from,to])await act(select(stock.points[j].split(',').map(Number)));
        return !!ledger.record(from,to,scan(current.frame));
      };
      for(const {from,to}of wrong.slice(0,prefix))assert(await place(from,to));
      const projections=[];
      for(let n=0;n<=stock.goals.length;n++){
        const agenda=ledger.residual();
        if(!agenda)break;
        projections.push(agenda);
        if(!agenda.remaining){await act({action:5});break}
        if(!await place(...agenda.moves[0]))break;
      }
      runs.push({prefix,events,projections});
    }
    const omissions=[];
    for(const [level,offset]of [[3,1],[5,7],[7,6],[8,6]]){
      const k=r.steps.findIndex(t=>t.level===level);
      let t=await b.prefix(k);
      const frames=[];
      const calls=r.steps.slice(k).filter(a=>a.level===level);
      for(const [n,cmd] of calls.entries()){
        if(level!==3&&Math.floor(n/2)===offset)continue;
        const j=level===3&&[1,13].includes(n)?14-n:n;
        t=await b.call(calls[j]);
        frames.push({command:j,credit:t.levelsCompleted>=level,hash:signature(t)});
      }
      omissions.push({level,offset,frames});
    }
    return {source:r.hash,runs,omissions,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--resume'){
  const q=await resume(reference('SB26'));save(resumePath,q);
  for(const v of q.runs)console.log(v.prefix,v.events.length,v.events.at(-1).credit,v.projections[0].remaining);
  for(const v of q.omissions)console.log('omit',v.level,v.frames.at(-1).credit);
}
export function supplies(data=read(path),rerun=read(resumePath)){
  const {source,frame,stock,goals,wrong,proof,attempts}=data;
  assert.equal(source,rerun.source);
  assert.deepEqual(proof,simplify(stock.initial,wrong,goals));
  assert.deepEqual(goals,stock.goals);
  assert(matchesStock(scan(frame),stock,stock.initial));
  const by=Object.fromEntries(attempts.map(t=>[t.mode,t]));
  const costs={};
  for(const [key,v]of Object.entries(by)){
    assert.equal(v.results.length,v.frames.length);
    assert(!v.results.slice(0,-1).some(t=>t.credit));
    assert.equal(v.results.at(-1).credit,['exchange','direct'].includes(key));
    costs[key]=v.results.length;
  }
  for(const [name,steps]of [['exchange',wrong],['direct',proof.rebuilt]]){
    const h=new Stock(stock);
    for(const [j,t]of steps.entries()){
      const {frames,results}=by[name];
      for(const [i,k]of [t.from,t.to].entries())
        assert.deepEqual(results[2*j+i].step,select(stock.points[k].split(',').map(Number)));
      assert(matchesStock(scan(frames[2*j]),stock,h.state));
      assert(h.record(t.from,t.to,scan(frames[2*j+1])));
    }
    assert.equal(h.residual().remaining,0);
    if(name==='exchange')assert.deepEqual(h.residual().projection,proof);
  }
  const undo=by.undo.results;
  assert.equal(undo.at(-1).step.action,'undo');
  assert.equal(undo.at(-1).hash,undo.at(-3).hash);
  const recoveries=[];
  for(const {prefix,events,projections}of rerun.runs){
    const h=new Stock(stock);
    for(let i=0;2*i<events.length;i++){
      if(i>=prefix)assert.deepEqual(h.residual(),projections[i-prefix]);
      if(i*2===events.length-1){
        assert.equal(h.residual().remaining,0);
        assert.deepEqual(events[i*2].step,{action:5});
        assert(events[i*2].credit);
        break;
      }
      const pair=i<prefix?[wrong[i].from,wrong[i].to]:h.residual().moves[0];
      for(const [offset,k]of pair.entries()){
        const e=events[2*i+offset];
        assert.deepEqual(e.step,select(stock.points[k].split(',').map(Number)));
        if(i<prefix)assert.equal(e.hash,by.exchange.results[2*i+offset].hash);
      }
      assert(h.record(...pair,scan(events[i*2+1].frame)));
    }
    recoveries.push([prefix,events.length,events.at(-1).credit]);
  }
  const records=read(evidence+'U212k-paired.json.gz');
  const uses=records.map(t=>t.decisions.filter(d=>d.modeling?.question?.allocation?.residual).length);
  const omissions=rerun.omissions.map(t=>[t.level,t.frames.some(x=>x.credit)]);
  return {source,proof:digest([data,rerun]),uses,costs,omissions,recoveries,
    removed:proof.removed,stale:proof.stale,identicalUndo:true};
}
