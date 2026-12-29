// Victories in these controls predate the experiment. All conditions start
// with a fresh game, the same held-out memory and the same native budgets.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {experiments,assemble} from './variation-control.mjs';
export const designs=[["extrapolations",["redirect","redirectreversals","redirectextrapolations","","extrapolations"]],["copycredits",["redirect","redirectcreditexport","redirectcopycredits","redirectreversals","","copycredits"]],["retainedcredits",["redirect","redirectpriorevidence","redirectdirectionalexit","redirectpriorevidencedirectionalexit","redirectretainedcredits","","retainedcredits"]],
  ["liveconnections",["redirect","redirectliveconnections","redirectpriorevidence","redirectdirectionalexit","redirectdirectionalexitliveconnections","redirectcreditexport","redirectcopycredits","redirectreversals","","liveconnections"]]];
export function policies(design){
  const [name,switches]=design;
  return switches.map(k=>'counted-factored'+name+(k?'without'+k:''));
}
export function collect(groups){
  return groups.flatMap((path,i)=>policies(designs[i]).flatMap(p=>experiments.map(k=>assemble(path,p,k))));
}
const difference=(before,after)=>{
  const a=before.steps,b=after.steps;
  const first=a.findIndex((s,i)=>!b[i]||digest(s)!==digest(b[i]));
  if(first<0)return;
  const level=a[first].level;
  return {level,gesture:first+1-a.findIndex(t=>t.level===level)};
};
export function scope(rows,count=designs.findIndex(([policy])=>rows.at(-1)?.policy.startsWith('counted-factored'+policy))+1){
  assert(count>0&&count<=designs.length);
  const batch=designs.slice(0,count);
  assert.equal(rows.length,2*batch.reduce((k,[,suffixes])=>k+suffixes.length,0));
  const summary=[];
  for(const code of experiments){
    const arm=rows.filter(v=>v.code===code);
    assert.deepEqual(arm.map(t=>t.policy),batch.flatMap(policies));
    for(const t of arm){
      assert.equal(t.memory,arm[0].memory);assert.match(t.memory,/^[0-9a-f]{64}$/);
      assert.equal(t.run.code,t.code);assert.equal(t.run.policy,t.policy);
      assert.equal(t.run.view,'native');assert.equal(t.run.hash,digest(t.steps));
      assert.equal(t.run.count,t.steps.length);assert.equal(t.steps.length,t.decisions.length);
      assert.equal(t.run.won,t.run.reached.length);assert.equal(t.run.state==='WIN',t.run.won===6);
      const used=t.decisions.filter(d=>d.extrapolation?.some(x=>!x.index));
      if(t.extrapolations){
        assert.equal(used.length,t.extrapolations.immediate);
        assert.equal(t.extrapolations.correct+t.extrapolations.wrong,t.extrapolations.checked);
        assert.equal(t.extrapolations.plans,t.decisions.filter(d=>d.extrapolation?.length).length);
      }
      if(t.rechecks){
        const swaps=used.filter(d=>d.extrapolation[0]?.status==='rebound');
        const count=t.rechecks;
        assert.equal(count.issued,swaps.length);
        assert.equal(count.checked,count.verified+count.rejected);
        assert.equal(count.issued,count.checked+count.incomplete);
        assert.equal(count.verified,swaps.filter(d=>d.revision?.explanation?.role==='revisited').length);
        for(const d of swaps){
          const q=d.extrapolation[0],x=d.revision?.explanation;
          if(x?.role!=='revisited')continue;
          assert.deepEqual([q.entry,q.exit,q.landing],[d.result.entry,d.result.carrier,d.result.landing]);
          assert.deepEqual([q.total,q.increment],[x.after,x.units]);
          assert.equal(x.before+x.units,x.after);
        }
      }
      if(t.visitCopies){
        const transfers=used.filter(d=>d.extrapolation[0]?.status==='transferred');
        assert.equal(t.visitCopies.issued,transfers.length);
        assert.equal(t.visitCopies.agreed,transfers.filter(d=>d.revision?.explanation?.transfer).length);
        for(const d of transfers){
          const q=d.extrapolation[0],r=d.revision?.explanation;
          if(!r)continue;
          assert.deepEqual([q.entry.join(','),q.exit.join(',')],r.addresses);
          assert.equal(r.before+r.units,r.after);
        }
      }
    }
    const byStudy=batch.map(design=>policies(design).map(p=>arm.find(t=>t.policy===p)));
    const original=byStudy[0][2],normal=byStudy[0][3];
    for(const trial of byStudy){
      assert.equal(new Set(trial.map(t=>t.source)).size,1);
      for(const r of trial.slice(-2)){
        assert.equal(r.run.won,6);
        assert.deepEqual(r.steps,normal.steps);
      }
    }
    const [a,b,c,d]=byStudy;
    assert.deepEqual(a[0].steps,a[1].steps);
    if(b)assert.deepEqual(b[2].steps,a[0].steps);
    if(c)assert.deepEqual(c[4].steps,b[0].steps);
    if(d){
      assert.deepEqual(d[1].steps,c[0].steps);
      assert.deepEqual(d[4].steps,c[2].steps);
    }
    const cells=arm.map(v=>({policy:v.policy,won:v.run.won,count:v.run.count,
      cost:v.run.reached.map((k,j,z)=>k-(z[j-1]??0)),
      ...difference(original,v)&&{first:difference(original,v)}}));
    const interaction=c?c[0].run.won-c[1].run.won-c[2].run.won+c[3].run.won:undefined;
    const combined=d?d[0].run.won-d[1].run.won-d[3].run.won+d[4].run.won:undefined;
    summary.push({code,cells,...c&&{interaction},...d&&{combined}});
  }
  return {summary,gestures:rows.reduce((n,t)=>n+t.run.count,0)};
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
  const [op,tag,...dirs]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-grounded.json.gz';
  if(op==='--save'){
    const rows=collect(dirs);
    const results=scope(rows,dirs.length);
    save(path,{rows,count:dirs.length,results});
  }else assert.equal(op,'--check');
  const {rows,count,results}=read(path);
  assert.deepEqual(scope(rows,count),results);
  console.log(results.gestures);
  for(const r of results.summary)console.log(r.code,r.cells.map(t=>t.won+'/'+t.count).join(' '),r.interaction,r.combined);
}
