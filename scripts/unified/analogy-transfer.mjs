// Move the conditioning observation to an earlier layout. The two
// scenes need not share labels, positions, contact or object numbers.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {compare,links} from '../../src/gsa/factors/similarity.mjs';
import {induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {distribution,evaluate,summary} from './teach-analogy.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {read,save,digest,evidence} from './harness.mjs';

const file=evidence+'U83-transfer.json.gz';
const conditions=['live','idle'];
export function between(a,b){
  const groups={live:[],idle:[]};
  if(!a||!b||!b.active.includes('1')||!b.active.includes('0'))return groups;
  for(const t of [a,b])assert.equal(t.active.length,t.s.objects.length);
  for(const [i,t] of a.s.objects.entries()){
    const yes=[],no=[];
    for(const [j,u] of b.s.objects.entries())(b.active[j]==='1'?yes:no).push(compare(t,u,false));
    groups[a.active[i]==='1'?'live':'idle'].push({yes,no});
  }
  return groups;
}
export function fit(dir){
  const original=read(evidence+'U83-analogy.json.gz');
  assert.equal(original.mentors,digest(mentors));
  const examples=new Map(),records={},folds=[];
  for(const m of mentors){
    const {events}=recordAt(dir,m);
    const samples={live:[],idle:[]},pairs=[];
    const stored=original.records[m.code];
    assert.equal(stored.hash,m.hash);
    let last;
    for(const {i,active,from} of stored.scenes){
      assert.equal(from,i?events[i-1].ref:m.opening);
      const current=active?{i,s:scan(decode(events[i].frame,events[i].w)),active}:undefined;
      const groups=between(last,current);
      if(last&&current){
        pairs.push({from:last.i,to:i,live:groups.live.length,idle:groups.idle.length,proof:digest(groups)});
        for(const k of conditions)if(groups[k].length)samples[k].push(groups[k]);
      }
      last=current;
    }
    records[m.code]={hash:m.hash,pairs};
    const training=Object.fromEntries(conditions.map(k=>[k,distribution(samples[k])]));
    examples.set(m.code,{samples,training});
  }
  for(const {models:prior,test,donors} of original.folds){
    const models={},scores={};
    assert(donors.every(c=>!test.includes(c)));
    for(const k of conditions){
      const data=donors.map(c=>examples.get(c).training[k]).filter(t=>t.length);
      const trained=induce(data,{vocabulary:links});
      models[k]=checkTree(trained,links);
      for(const c of test.filter(c=>examples.has(c))){
        const tests=examples.get(c).samples[k],r=scores[c]??={};
        const exact={test:'sameKind',then:{belief:+(k==='live')},else:{belief:+(k==='idle')}};
        r[k]=evaluate(tests,trained);
        r[k+'_within']=evaluate(tests,prior[k]);
        r[k+'_identity']=evaluate(tests,exact);
      }
    }
    folds.push({test,donors,models,hash:digest(models),scores});
  }
  return {parent:digest(original),records,folds};
}
let cache;
export function layoutFor(code){
  cache??=read(file);
  const selected=cache.folds.filter(f=>f.test.includes(code));
  assert.equal(selected.length,1);
  const [f]=selected;
  assert(!f.donors.includes(code)&&f.hash===digest(f.models));
  // Only the positive branch qualifies for further decision experiments.
  return checkTree(f.models.live,links);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const dir=process.argv[2];
  const data=dir==='--show'?read(file):fit(dir);
  if(dir!=='--show')save(file,data);
  for(const [k,s] of Object.entries(summary(data)))console.log(k,s.worlds,s.n,s.tests,
    s.top.toFixed(4),s.chance.toFixed(4),s.auc.toFixed(4));
}
