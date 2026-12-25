import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {readProbes} from './precedence-probes.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {scope,exposure} from '../../src/gsa/factors/reaction.mjs';
import {induce,balanced,checkTree} from '../../src/gsa/factors/induction.mjs';
import {evaluate} from './teach-analogy.mjs';

// From the same public X, compare commands a and b without substituting
// the response of one for that of the other. A stationary tracked body
// is not a claim about the rest of the scene.

export function diff(frame,width,result,controls){
  if(!Number.isInteger(width)||width<1||frame.length%width||[result,...controls].some(t=>t.length!==frame.length))
    throw Error('Incomparable observations');
  const h=frame.length/width,margin=Math.ceil(Math.min(h,width)/16);
  let interior=0,unique=0,shared=0;
  for(let y=margin;y<h-margin;y++)for(let x=margin;x<width-margin;x++){
    const k=y*width+x;
    if(result[k]===frame[k])continue;
    interior++;
    if(controls.every(t=>t[k]!==result[k]))unique++;
    if(controls.every(t=>t[k]===result[k]))shared++;
  }
  return {interior,...controls.length&&{unique,shared}};
}
export function observe(record,dir,m){
  const one=readProbes(dir,m),two=readProbes(dir,m,'repeat');
  assert.deepEqual(record.controls,[one.proof,two.proof]);
  const {events}=one.source;
  const convert=x=>new Map(x.rows.map(t=>[t.index,t.frame]));
  const before=convert(one),repeat=convert(two);
  const rows=[];
  for(const {i,episode,predictions}of record.records){
    const x=events[i];
    const proposals=predictions[0].actions;
    const targets=proposals.map(t=>t.from==='teacher'?events[i+1].frame:
      t.from==='precedence'?before.get(i):repeat.get(i));
    for(const [j,t] of proposals.entries()){
      const control=targets.filter((_,k)=>k!==j);
      assert(targets[j]&&targets.every(v=>v.length===x.frame.length));
      const effect=diff(x.frame,x.w,targets[j],control);
      const subjects=predictions.map(({actions})=>actions.find(a=>a.d===t.d));
      const stayed=subjects.filter(k=>k.outcome==='stay').length;
      const moved=subjects.filter(k=>k.outcome==='projected'||k.outcome==='other').length;
      rows.push({i,episode,j,d:t.d,teacher:t.from==='teacher',controllers:subjects.length,stayed,moved,
        alternatives:control.length,...effect});
    }
  }
  return {hash:record.hash,proof:digest(rows),rows};
}
function report(rows){
  const controlled=rows.filter(t=>t.alternatives);
  return {count:rows.length,moved:rows.filter(t=>t.moved).length,
    active:rows.filter(t=>t.interior).length,paired:controlled.length,
    distinctive:controlled.filter(t=>t.unique).length,same:controlled.filter(t=>t.shared===t.interior).length,
    sharedPart:controlled.filter(t=>t.shared>0).length};
}
export function summary(result){
  const games=Object.values(result),rows=games.flatMap(t=>t.rows);
  const data={worlds:games.filter(t=>t.rows.length).length};
  for(const [name,test]of Object.entries({any:t=>true,stay:t=>t.stayed,still:t=>t.stayed===t.controllers})){
    const selected=rows.filter(test);
    const some=games.filter(t=>t.rows.some(x=>test(x)&&x.teacher&&x.unique)).length;
    data[name]={some,all:report(selected),teacher:report(selected.filter(t=>t.teacher))};
  }
  return data;
}
const directive=['explicit','selected','different','beyond','stationary','movement'];
function classify(r,k){
  if(k==='selected')return r.teacher;
  if(k==='explicit')return r.interior>0;
  if(k==='movement')return r.moved>0;
  if(k==='different')return r.unique>0;
  if(k==='stationary')return r.unique>0&&r.stayed===r.controllers;
  if(k==='beyond')return r.unique>0&&r.stayed>0;
}
export function pairs(deltas,witness){
  const bySource=new Map();
  for(const x of deltas.rows){
    if(!x.alternatives)continue;
    if(!bySource.has(x.i))bySource.set(x.i,[]);
    bySource.get(x.i).push(x);
  }
  const matches=Object.fromEntries(directive.map(k=>[k,[]]));
  for(const {i,predictions} of witness.records){
    const rows=bySource.get(i);
    if(!rows?.length)continue;
    if(!predictions.every(p=>rows.every(t=>p.actions.some(x=>x.d===t.d))))continue;
    const masks=rows.map(t=>{
      const observed=predictions.map(p=>p.actions.find(x=>x.d===t.d));
      return exposure(observed);
    });
    for(const k of directive){
      if(k==='selected'&&!rows.some(t=>t.teacher))continue;
      const tested={yes:[],no:[]};
      for(const [j,r] of rows.entries())tested[classify(r,k)?'yes':'no'].push(masks[j]);
      if(tested.yes.length&&tested.no.length)matches[k].push(tested);
    }
  }
  return matches;
}
export function fit(reactions,archive,folds){
  const samples={},donations={};
  for(const [c,r] of Object.entries(reactions)){
    samples[c]=pairs(r,archive[c]);
    donations[c]=Object.fromEntries(directive.map(k=>[k,balanced(samples[c][k])]));
  }
  const simple=k=>({test:k,then:{belief:1},else:{belief:0}});
  return folds.map(({test,donors})=>{
    assert(!donors.some(c=>test.includes(c)));
    const models={},scores={};
    for(const k of directive){
      const given=donors.map(c=>donations[c][k]).filter(t=>t.length);
      models[k]=checkTree(induce(given,{vocabulary:scope}),scope);
    }
    for(const c of test.filter(c=>samples[c])){
      const report=scores[c]={};
      for(const k of directive){
        const s=samples[c][k];
        if(!s.length)continue;
        const measure=m=>evaluate([s],m,scope);
        report[k]=Object.fromEntries(Object.entries({...models,permit:simple('permitted'),
          all:simple('unopposed')}).map(([k,t])=>[k,measure(t)]));
      }
    }
    return {test,donors,models,scores,hash:digest(models)};
  });
}
export function rankings(folds){
  const report={};
  for(const key of directive){
    const groups=folds.flatMap(f=>Object.values(f.scores)).map(t=>t[key]).filter(Boolean);
    const r=report[key]={worlds:groups.length,cases:sum(groups,s=>s.different.tests)};
    const rank=(name,metric)=>+((sum(groups,t=>t[name][metric])/groups.length).toFixed(5));
    if(!groups.length)continue;
    for(const name of Object.keys(groups[0]))r[name]=rank(name,'auc');
    r.top=rank(key,'top');
    r.chance=rank(key,'chance');
    r.improved=groups.filter(t=>t[key].auc>t.permit.auc).length;
    r.impaired=groups.filter(t=>t[key].auc<t.permit.auc).length;
  }
  return report;
}

const path=evidence+'U90-contrasts.json.gz';
const parent=()=>read(evidence+'U89-passages.json.gz');
export function compile(rows,archive){
  const cohorts=archive.folds;
  const folds=fit(rows,archive.images[0],cohorts);
  const facts=summary(rows);
  return {parent:digest(archive),rows,folds,facts,rank:rankings(folds)};
}
export function verify(result,archive=parent()){
  assert.equal(result.parent,digest(archive));
  assert.equal(Object.keys(result.rows).length,mentors.length);
  for(const m of mentors){
    const {rows,hash,proof}=result.rows[m.code];
    assert.equal(m.hash,hash);
    assert.equal(proof,digest(rows));
    let n=0;
    for(const {i,episode,predictions} of archive.images[0][m.code].records){
      const choices=predictions[0].actions;
      for(const [j,t] of choices.entries()){
        const r=rows[n++],controls=choices.length-1;
        assert.equal(r.i,i);
        assert.equal(r.j,j);
        assert.equal(r.episode,episode);
        assert.equal(r.d,t.d);
        assert.equal(r.teacher,t.from==='teacher');
        assert.equal(r.controllers,predictions.length);
        assert.equal(r.alternatives,controls);
        const outcomes=predictions.map(p=>p.actions.find(x=>x.d===r.d).outcome);
        assert.equal(r.stayed,outcomes.filter(x=>x==='stay').length);
        assert.equal(r.moved,outcomes.filter(x=>x==='projected'||x==='other').length);
        assert(Number.isInteger(r.interior)&&r.interior>=0);
        if(controls){
          assert([r.unique,r.shared].every(x=>Number.isInteger(x)&&x>=0));
          assert(r.unique+r.shared<=r.interior);
        }else assert(r.unique==null&&r.shared==null);
      }
    }
    assert.equal(n,rows.length);
  }
  assert.deepEqual(result,compile(result.rows,archive));
}
let models;
export function prioritiesFor(code,measure='different'){
  models??=read(path).folds;
  const one=models.filter(t=>t.test.includes(code));
  assert.equal(one.length,1);
  const [f]=one;
  assert(!f.donors.includes(code));
  assert.equal(f.hash,digest(f.models));
  return checkTree(f.models[measure],scope);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,source]=process.argv.slice(2);
  const archive=parent();
  const result=dir==='--show'?read(source??path):compile(Object.fromEntries(
    mentors.map(m=>[m.code,observe(archive.images[0][m.code],dir,m)])),archive);
  verify(result,archive);
  if(dir!=='--show')save(source??path,result);
  console.dir(result.facts,{depth:5});
  console.table(result.rank);
}
