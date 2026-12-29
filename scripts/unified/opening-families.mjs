// Counterfactuals on the admitted development population. The address
// list is closed before any response. The examiner owns the replay and
// the reference. No scores, identities or action lists go into the pilot.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,matchSet,sum} from './harness.mjs';
import {signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {successes} from './admitted-games.mjs';
import {runPath} from './branch-tests.mjs';
import {decode} from './distill-records.mjs';
import {nominate} from './test-neighbors.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';

export function menu(rows,actions){
  const items=actions.filter(d=>move(d)||d===5).map(d=>({name:'key'+d,cmd:{action:d}}));
  if(!actions.includes(6))return items;
  const s=scan(rows),seen=new Set();
  const add=(name,[x,y])=>{
    if(seen.has(x+','+y))return;
    seen.add(x+','+y);
    items.push({name,cmd:{action:6,point:{x,y}}});
  };
  for(const {p,relation}of nominate(s,0))add(relation,p);
  // Endpoints in a rank are observational proposals. They need not
  // be goal-directed. Break a tie by the public order of extraction.
  for(const [name,measure]of Object.entries({area:t=>t.area,copies:t=>t.copies,degree:t=>t.neighbors.size})){
    const rank=s.objects.slice().sort((a,b)=>measure(a)-measure(b));
    if(rank.length){add('low-'+name,rank[0].point);add('high-'+name,rank.at(-1).point)}
  }
  return items;
}
function openings(article){
  const {source,trace,audit}=article;
  assert(successes.includes(source.code));assert.equal(source.hash,digest(source.steps));
  const result=new Map();
  for(const [i,step]of source.steps.entries()){
    if(i&&step.level===source.steps[i-1].level)continue;
    const a=trace.events[i],before=audit.rows[i].before;
    assert.deepEqual(before.menu,a.menu);
    result.set(i,{from:before.hash,actions:menu(decode(a.frame,a.w),before.menu)});
  }
  return result;
}
export function reading(before,after,credit){
  const status=after.state;
  if(credit)return {change:'credit',status};
  if(status==='GAME_OVER')return {change:'lost',status};
  const a=before.frame,b=after.frame;
  if(a.length!==b.length||a[0].length!==b[0].length)return {change:'resize',status};
  let pixels=0,left=b[0].length,right=-1,top=b.length,bottom=-1;
  const channels=new Map();
  for(let y=0;y<a.length;y++)for(let x=0;x<a[y].length;x++){
    if(a[y][x]===b[y][x])continue;
    pixels++;
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,y);bottom=Math.max(bottom,y);
    for(const [c,n]of [[a[y][x],-1],[b[y][x],1]])channels.set(c,(channels.get(c)??0)+n);
  }
  const change=!pixels?signature(before)===signature(after)?'same':'menu':
    [...channels.values()].every(q=>q===0)?'balanced':'replaced';
  return {change,status,pixels,area:pixels?(right-left+1)*(bottom-top+1):0};
}
export async function examine(article){
  const {source}=article,plans=openings(article);
  const {cases,costs}=await runPath(source,source.steps,async({state,i,branch,opening})=>{
    if(!opening)return;
    const actions=menu(state.frame,state.availableActionIds);
    assert.deepEqual(actions,plans.get(i).actions);
    const tests=[];
    for(const {name,cmd}of actions){
      const trial=await branch([cmd],(s,credit)=>reading(state,s,credit));
      tests.push({name,...trial});
    }
    return {tests};
  });
  return {code:source.code,hash:source.hash,costs,cases,proof:digest(cases)};
}
export function inspectTrials(row,article){
  assert.equal(row.proof,digest(row.cases));
  const {source}=article,plans=openings(article);
  assert.equal(source.hash,row.hash);assert.equal(row.code,source.code);
  assert.deepEqual(row.cases.map(t=>t.i),[...plans.keys()]);
  let tests=0,repeated=0;
  for(const {i,base,tests:trials}of row.cases){
    const {actions,from}=plans.get(i);
    assert.equal(base,from);
    assert.equal(trials.length,actions.length);
    assert.equal(new Set(trials.map(q=>q.name)).size,trials.length);
    for(const [j,{name,history,restored,rollbacks}]of trials.entries()){
      assert.equal(name,actions[j].name);assert.equal(restored,base);
      assert.equal(history.length,1);assert.equal(rollbacks.length,1);
      const [t]=history;
      assert.equal(t.before,base);assert.deepEqual(t.cmd,actions[j].cmd);
      assert.equal(t.effect.change==='same',t.after===base);
      assert.equal(t.credited,t.effect.change==='credit');
      assert(['undo','reset','prefix'].includes(rollbacks[0]));
      if(rollbacks[0]==='prefix')repeated+=i;
      tests++;
    }
  }
  const r=row.costs;
  assert.equal(r.repeated,repeated);
  assert.equal(r.paid,source.steps.length+tests+repeated+r.attempted);
  return tests;
}
const path=(dir,code)=>join(dir,code+'.json.gz');
export function combine(dir){
  const rows=successes.map(code=>read(path(dir,code)));
  matchSet(rows,successes);
  const tests=sum(rows,t=>inspectTrials(t,reference(t.code)));
  const summary={games:rows.length,openings:sum(rows,t=>t.cases.length),tests,
    ...Object.fromEntries(Object.keys(rows[0].costs).map(k=>[k,sum(rows,t=>t.costs[k])]))};
  return {summary,rows,proof:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,dir,arg='0',lanes='1']=process.argv.slice(2);
  if(op==='--collect'){
    for(const [i,code]of successes.entries())if(i%Number(lanes)===Number(arg)){
      const file=path(dir,code),a=reference(code);
      const r=existsSync(file)?read(file):await examine(a);
      const tests=inspectTrials(r,a);
      if(!existsSync(file))save(file,r);
      console.log(i,r.cases.length,tests,r.costs.paid);
    }
  }else{
    assert.equal(op,'--combine');const packet=combine(dir);
    save(arg,packet);console.log(packet.summary);
  }
}
