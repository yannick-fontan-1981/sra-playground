// Coverage of the decision point on complete positive controls. An
// entry in the receipt is not necessarily an alternative available to
// the exploratory order. Count actual changes of command separately.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,sum} from './harness.mjs';
import {cohort} from './teacher-views.mjs';
const row=()=>({actions:0,credit:0,still:0,negative:0,registered:0,compared:0,
  options:0,multi:0,candidates:0,switched:0,alternativeWin:0,changed:0,again:0});
export function coverage(decisions,steps,won){
  const byRelation={},total=row(),seen=new Map();
  assert.equal(decisions.length,steps.length);
  for(const [i,t]of decisions.entries()){
    const info=t?.modeling?.question,q=info?.responseChoice;
    const rel=typeof info?.relation==='string'?info.relation:'other';
    const step=steps[i],k=typeof t?.source==='string'?t.source.split(':frame:')[1]:undefined;
    const id=k&&step.level+'/'+k;
    const cmd=JSON.stringify([step.action,step.point]);
    const again=!!(id&&seen.has(id)&&!seen.get(id).has(cmd));
    const credit=step.level<=won&&(steps[i+1]?.level!==step.level);
    for(const m of [total,byRelation[rel]??=row()]){
      m.actions++;m.credit+=+credit;m.still+=+(step.changed===false);
      m.negative+=+(t?.outcome==='refuted');
      m.registered+=+(info?.alternatives>1);
      m.compared+=+(q?.alternatives>0);
      m.options+=q?.alternatives??0;
      m.multi+=+(info?.steps?.length>1);
      m.candidates+=+!!q;
      m.switched+=+!!q?.switched;
      m.alternativeWin+=+(credit&&q?.alternatives>0);
      m.changed+=+(step.changed===true);
      m.again+=+again;
    }
    if(id){
      if(!seen.has(id))seen.set(id,new Set());
      seen.get(id).add(cmd);
    }
  }
  assert.equal(total.credit,won);
  return {total,byRelation};
}
function add(t,s){for(const k of Object.keys(t))t[k]+=s[k]}
export function audit(root,view,policy){
  const {manifest,summary,receipt,rows,decisions}=cohort(root,view,policy);
  const total=row(),byRelation={},games=[];
  for(const r of rows){
    const g=coverage(decisions(r),r.steps,r.won);
    add(total,g.total);
    for(const [k,v]of Object.entries(g.byRelation))add(byRelation[k]??=row(),v);
    games.push({code:r.code,...g.total});
  }
  assert.equal(total.actions,summary.gestures);
  assert.equal(total.credit,summary.won);
  return {manifest,summary,receipt,scope:'Replayed admitted positive controls. A contrary prediction only concerns the stated model. Repeated images do not establish identity of underlying state.',total,byRelation,games,
    available:sum(games,t=>Number(t.compared>0)),selected:sum(games,t=>Number(t.switched>0))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target,view='native',policy='counted-factoredchoiceprior']=process.argv.slice(2);
  const r=audit(root,view,policy);save(target,r);
  console.log(r.available,r.selected,JSON.stringify(r.total));
  for(const [k,v]of Object.entries(r.byRelation).sort((a,b)=>b[1].actions-a[1].actions).slice(0,12))
    console.log(k,v.actions,v.credit,v.compared,v.negative,v.still,v.again);
}
