// Reconstruct every prefix on public inputs. Ask if a probe can be
// undone, if two preparations commute, and if a temporary withdrawal
// can be omitted. No intervention is fed to the evaluated agent.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {markedOrbits,opposite,seeArrangement} from '../../src/gsa/marked-orbits.mjs';
import {read,save,digest,evidence,game} from './harness.mjs';
const path=evidence+'U212h-exchange.json.gz';
export async function captureChanges({source:r,decisions}){
  const host=dispatcher(r.seed),b=bench(host,r),rows=[];
  try{
    for(const indexes of Object.values(Object.groupBy(r.steps.map((_,i)=>i),i=>r.steps[i].level))){
      const first=indexes[0],end=indexes.at(-1)+1,level=r.steps[first].level;
      const opening=await b.prefix(first),m=markedOrbits(opening.frame);
      const allowed=game.get(r.code).budgets[level-1];
      const nominal=r.steps.slice(first,end),list=[];
      const record=async(label,index,steps,extra={})=>{
        let screen=await b.prefix(index);
        const root=signature(screen),track=[];
        let paid=index-first;
        for(const k of steps){
          if(k.action==='undo'&&!screen.canUndo)break;
          if(k.action==='reset'&&screen.canReset===false)break;
          screen=await b.call(k);paid++;
          const credit=screen.levelsCompleted>=level;
          const distribution=credit?undefined:seeArrangement(m,screen.frame)?.values;
          const after=signature(screen);
          track.push({after,...distribution&&{distribution},credit,
            command:typeof k.action==='string'?k.action:[k.point.x,k.point.y]});
          if(credit||screen.state==='GAME_OVER')break;
        }
        list.push({label,index,root,track,paid,within:paid<=allowed,credit:!!track.at(-1)?.credit,...extra});
      };
      await record('original',first,nominal);
      const selected=decisions[first].choice.evidence.selected;
      const alternative=opposite(m.controls.find(t=>t.id===selected),m.controls);
      if(alternative){
        const [x,y]=alternative.point;
        const inverse={action:6,point:{x,y}};
        for(const mode of ['ignore','compensate','undo','reset']){
          const repair=mode==='ignore'?[]:mode==='compensate'?[nominal[0]]:[{action:mode}];
          await record(mode,first,[inverse,...repair,...nominal]);
        }
      }
      const start=indexes.find(i=>decisions[i].choice.evidence.preimages);
      const {chain,reserves}=decisions[start].choice.evidence.preimages;
      const word=r.steps.slice(start,end);
      for(const v of reserves){
        const remove=[v.start-1,v.end];
        await record('withoutStorage',start,word.filter((_,j)=>!remove.includes(j)),{remove,v});
      }
      for(let i=1;i<word.length;i++){
        const a=word[i-1],c=word[i];
        if(a.point.x===c.point.x&&a.point.y===c.point.y)continue;
        const other=word.slice();
        [other[i-1],other[i]]=[other[i],other[i-1]];
        await record('swap',start,other,{at:i-1});
      }
      rows.push({level,first,end,start,chain,allowed,list});
      console.log(level,list.map(t=>t.label[0]+Number(t.credit)).join(' '));
    }
    return {source:r.hash,rows,costs:b.costs};
  }finally{host.close()}
}

if(import.meta.main){
  const t=reference('LP85');
  if(process.argv[2]==='--capture')save(path,await captureChanges(t));
  const q=read(path);
  assert.equal(q.source,t.source.hash);
  console.log(q.costs);
}

export function interventionEvidence(data=read(path)){
  const modes=new Map(),groups=[];
  for(const row of data.rows){
    const {first,end,allowed,list}=row;
    const baseline=list.find(t=>t.label==='original');
    assert(baseline.credit&&baseline.track.length===end-first);
    for(const t of list){
      assert.equal(t.paid,t.index-first+t.track.length);
      assert.equal(t.within,t.paid<=allowed);
      assert.equal(t.credit,t.track.at(-1).credit);
      assert(!t.track.slice(0,-1).some(k=>k.credit));
      const cut=t.index-first;
      assert.equal(t.root,cut?baseline.track[cut-1].after:baseline.root);
      if(t.label==='swap'||t.label==='withoutStorage'){
        let wanted=baseline.track.slice(cut).map(w=>w.command);
        if(t.label==='swap')
          [wanted[t.at],wanted[t.at+1]]=[wanted[t.at+1],wanted[t.at]];
        else{
          assert.deepEqual(t.remove,[t.v.start-1,t.v.end]);
          wanted=wanted.filter((_,k)=>!t.remove.includes(k));
        }
        assert.deepEqual(t.track.map(k=>k.command),wanted.slice(0,t.track.length));
      }
      if(t.label==='undo'||t.label==='reset'){
        assert.equal(t.track[1].command,t.label);
        assert.equal(t.track[1].after,t.root);
      }
      const score=modes.get(t.label)??{count:0,won:0,inBudget:0};
      score.count++;score.won+=+t.credit;score.inBudget+=+t.within;
      modes.set(t.label,score);
    }
    groups.push({level:row.level,tests:list.length});
  }
  return {source:data.source,witness:digest(data),groups,statistics:Object.fromEntries(modes)};
}

export function jointEvidence(tag='U212h'){
  const file=evidence+tag+'-paired.json',summary=read(file),data=read(file+'.gz');
  assert.equal(digest(data),summary.chain);
  const scores=data.filter(t=>t.row.code==='LP85').map(({decisions,row})=>{
    assert.equal(row.audit,digest(decisions));
    const projections=decisions.flatMap(d=>d?.modeling?.question?.distribution??[]);
    const tests=projections.flatMap(q=>q.contract?[q]:[]);
    for(const t of tests){
      const {contract:c,arrivals:a}=t;
      assert.deepEqual(c.requests,[t.stock,...a]);
      assert.deepEqual(c.requests.at(-1),t.target);
      if(c.estimate)assert(c.estimate.bound<=a.length);
    }
    const values=tests.map(t=>t.contract);
    const checks=projections.flatMap(t=>t.recovery??[]);
    const intervals=values.flatMap(v=>v.intervals);
    return {cut:row.policy.includes('without'),view:row.view,won:row.won,
      price:checks.length,compared:checks.filter(t=>Number.isFinite(t.continue)).length,
      required:values.flatMap(v=>v.separations).length,
      storage:intervals.filter(t=>t.restored&&!t.sufficientWithout).length,
      independent:values.flatMap(t=>t.exchanges).filter(t=>t.local).length,
      dependent:values.flatMap(t=>t.exchanges).filter(t=>!t.local).length,
      procedures:tests.length,expansions:tests.reduce((n,t)=>n+t.expanded,0),
      decisive:values.filter(t=>t.estimate?.dual>t.estimate?.solo).length,
      reused:values.filter(t=>t.estimate?.reused).length,
      charged:values.reduce((n,t)=>n+(t.estimate?.reused?0:t.estimate?.edges??0),0)};
  });
  return {source:summary.source,proof:summary.chain,scores};
}
