// One library of previously paid public trials on the frozen paths.
// A result may only be looked up AFTER the full list of candidates has
// been chosen without it. Unseen points require an actual native branch.
import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {runPath} from './branch-tests.mjs';
import {successes} from './success-contrasts.mjs';
import {key} from '../../src/gsa/factors/scene.mjs';

const shelves=['U216d-physical','U216e-physical','U218b-conditions','U220c-neighbors','U221a-points']
  .map(name=>read(evidence+name+'.json.gz'));
const asPoint=t=>[t.point.x,t.point.y];
function previous({source:r,audit}){
  const memory=new Map();
  const accept=(i,p,hash,won,base)=>{
    const start=audit.rows[i].before;
    assert.equal(base,start.hash);assert([start.won,start.won+1].includes(won));
    const id=i+'/'+key(p),result={hash,won};
    if(memory.has(id))assert.deepEqual(result,memory.get(id));
    memory.set(id,result);
  };
  for(const [i,t]of r.steps.entries()){
    const {before,after,forks}=audit.rows[i];
    if(t.action===6)accept(i,asPoint(t),t.after,after.won,before.hash);
    for(const q of forks)if(q.command.action===6)
      accept(i,asPoint(q.command),q.result.hash,q.result.won,q.restored);
  }
  for(const shelf of shelves){
    const data=shelf.find(t=>t.code===r.code);
    if(!data)continue;
    assert.equal(data.source,r.hash);
    for(const row of data.events??[])for(const q of row.controls)
      accept(row.i,q.p,q.result.hash,q.result.won,row.base);
    for(const q of data.tests??[])accept(q.i,q.p,q.hash,q.won,audit.rows[q.i].before.hash);
    for(const t of data.cases??[])for(const q of t.trials??[t.proof]){
      const [s]=q.history;
      accept(t.i,asPoint(s.cmd),s.after,s.effect,q.restored);
    }
  }
  return memory;
}
function missing(article,rows){
  const known=previous(article),todo=new Map();
  for(const {i,choices}of rows){
    for(const q of choices){
      if(known.has(i+'/'+key(q.p)))continue;
      if(!todo.has(i))todo.set(i,new Map());
      todo.get(i).set(key(q.p),q.p);
    }
  }
  return {known,todo};
}
export async function measure(article,rows,log=()=>{}){
  const {source}=article;
  assert(successes.includes(source.code));assert.equal(digest(source.steps),source.hash);
  const {todo}=missing(article,rows);
  let n=0;
  const proof=todo.size?await runPath(source,source.steps,async({i,state,branch})=>{
    if(!todo.has(i))return;
    assert(state.availableActionIds.includes(6));
    const trials=[];
    for(const [x,y]of todo.get(i).values()){
      const q=await branch([{action:6,point:{x,y}}],s=>s.levelsCompleted);
      trials.push(q);
    }
    if(++n%20===0)log(n,todo.size);
    return {trials};
  }):{cases:[],costs:{paid:0}};
  return {code:source.code,source:source.hash,proposals:digest(rows),cases:proof.cases,costs:proof.costs};
}
export function results(article,rows,data){
  const {known,todo}=missing(article,rows);
  const {source,audit}=article;
  assert.equal(data.code,source.code);assert.equal(data.source,source.hash);
  assert.equal(digest(rows),data.proposals);
  assert.deepEqual(data.cases.map(t=>t.i),[...todo.keys()]);
  let paid=0;
  for(const {i,base,trials}of data.cases){
    const origin=audit.rows[i].before;
    assert.equal(base,origin.hash);
    assert.deepEqual(trials.map(q=>key(asPoint(q.history[0].cmd))),[...todo.get(i).keys()]);
    for(const {history,restored,rollbacks}of trials){
      assert.equal(history.length,1);assert(rollbacks.length);
      const [s]=history;
      assert.equal(s.cmd.action,6);assert.equal(s.before,base);assert.equal(restored,base);
      assert.equal(s.credited,s.effect>origin.won);
      const id=i+'/'+key(asPoint(s.cmd));
      assert(!known.has(id));known.set(id,{hash:s.after,won:s.effect,probe:true});paid++;
    }
  }
  assert.equal(data.costs.paid,!paid?0:source.steps.length+paid+data.costs.attempted+data.costs.repeated);
  return rows.flatMap(({i,choices})=>{
    const {before,after}=audit.rows[i];
    return choices.map(({p,name})=>{
      const t=known.get(i+'/'+key(p));
      const credit=t.won>before.won;
      return {code:data.code,i,name,p,active:t.hash!==before.hash,exact:t.hash===after.hash,
        useful:t.hash===after.hash||credit,credit,terminal:after.won>before.won};
    });
  });
}
