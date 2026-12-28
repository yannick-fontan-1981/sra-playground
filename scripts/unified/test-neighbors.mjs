// Physical tests around an anchor nominated before consulting any outcome.
// The four strata measure co-occurrence of properties, not a randomized
// recolouring or re-rendering of the same object.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {save,read,matchSet,digest,evidence,sum} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {runPath} from './branch-tests.mjs';
import {successes} from './success-contrasts.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {relation,relations} from '../../src/gsa/factors/peer-effects.mjs';

export const archive=evidence+'U220c-neighbors.json.gz';
const pick=(list,k)=>list[Math.floor(((k+1)*0.6180339887498949%1)*list.length)];
export function nominate(s,k){
  // Favor the widest within-image comparison. Do not back-fill a missing
  // stratum with a different relation or the teacher's proposed point.
  if(s.objects.length<2)return [];
  let max=0;
  const anchors=[],colors=new Map();
  for(const t of s.objects)colors.set(t.color,(colors.get(t.color)??0)+1);
  for(const a of s.objects){
    const copies=a.copies,like=a.repeats,material=colors.get(a.color);
    const n=Number(copies>1)+Number(like>copies)+Number(material>copies)+
      Number(s.objects.length>like+material-copies);
    if(n<max)continue;
    if(n>max){anchors.length=0;max=n}
    anchors.push(a);
  }
  const anchor=pick(anchors,k);
  const available=relations.map(()=>[]);
  for(const t of s.objects)if(t!==anchor)available[relations.indexOf(relation(anchor,t))].push(t);
  return [{p:anchor.point,relation:'anchor'},...available.flatMap((list,j)=>list.length?
    [{p:pick(list,k+j+1).point,relation:relations[j],population:list.length}]:[])];
}

export function schedule(article){
  const {trace,audit,source}=article;
  const plans=new Map();
  let level,seen;
  for(const [i,t]of trace.events.entries()){
    const before=audit.rows[i].before;
    if(!before.menu.includes(6)||before.state==='GAME_OVER')continue;
    if(level!==source.steps[i].level){level=source.steps[i].level;seen=new Set()}
    if(seen.has(before.hash))continue;
    seen.add(before.hash);
    // A denser sample at the start, then a doubling period. No use of
    // the remaining trajectory length or whether the next gesture wins.
    if((seen.size&(seen.size-1))!==0)continue;
    const items=nominate(scan(decode(t.frame,t.w)),i);
    if(items.length)plans.set(i,items);
  }
  return plans;
}

export async function probe(article,report=()=>{}){
  const {source}=article;
  assert(successes.includes(source.code));assert.equal(source.hash,digest(source.steps));
  const plans=schedule(article);
  if(!plans.size)return;
  let completed=0;
  const {cases,costs}=await runPath(source,source.steps,async({state,i,branch})=>{
    const controls=plans.get(i);
    if(!controls)return;
    assert(state.availableActionIds.includes(6));
    const trials=[];
    for(const {p:[x,y]}of controls){
      const cmd={action:6,point:{x,y}};
      trials.push(await branch([cmd],s=>s.levelsCompleted));
    }
    if(++completed%12===0)report(completed,plans.size);
    return {controls,trials};
  });
  return {code:source.code,source:source.hash,cases,costs,proof:digest(cases)};
}
export function verify(row,article){
  const {source,audit}=article;
  const plans=schedule(article);
  if(!plans.size){assert(!row);return}
  assert.equal(row.code,source.code);assert.equal(row.source,source.hash);
  assert.equal(row.proof,digest(row.cases));assert.deepEqual(row.cases.map(t=>t.i),[...plans.keys()]);
  let count=0;
  for(const {i,base,controls,trials}of row.cases){
    assert.equal(base,audit.rows[i].before.hash);
    assert.deepEqual(controls,plans.get(i));assert.equal(trials.length,controls.length);
    for(const [j,{history,rollbacks,restored}]of trials.entries()){
      assert.equal(history.length,1);assert(rollbacks.length);
      const [t]=history,[x,y]=controls[j].p;
      assert.deepEqual(t.cmd,{action:6,point:{x,y}});
      assert.equal(t.before,base);assert.equal(restored,base);
      assert.equal(t.credited,t.effect>=source.steps[i].level);
      const a=source.steps[i];
      if(a.action===6&&a.point.x===x&&a.point.y===y)assert.equal(t.after,a.after);
      count++;
    }
  }
  const {paid,attempted,repeated}=row.costs;
  assert.equal(paid,source.steps.length+count+attempted+repeated);
}
export function validate(data,material=reference){
  assert(data.length>0);
  matchSet(data,data.map(t=>t.code).filter(c=>successes.includes(c)));
  for(const c of successes)verify(data.find(t=>t.code===c),material(c));
  const costs=Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,r=>r.costs[k])]));
  const cases=data.flatMap(t=>t.cases);
  return {games:data.length,scenes:cases.length,tests:sum(cases,t=>t.trials.length),costs};
}
if(import.meta.main){
  const [mode,folder,cache,offset,stride]=process.argv.slice(2);
  const file=(root,c)=>join(root,c+'.json.gz');
  const material=c=>cache?read(file(cache,c)):reference(c);
  if(mode==='--run'){
    for(const [j,c]of successes.entries()){
      if(j%Number(stride)!==Number(offset))continue;
      const path=file(folder,c);
      const item=material(c);
      const row=existsSync(path)?read(path):await probe(item,(n,total)=>console.log(c,n,total));
      verify(row,item);
      if(!row)continue;
      if(!existsSync(path))save(path,row);
      console.log(c,'verified',row.cases.length,row.costs.paid);
    }
  }else{
    const data=mode==='--pack'?successes.filter(c=>existsSync(file(folder,c))).map(c=>read(file(folder,c))):read(archive);
    const result=validate(data,material);
    if(mode==='--pack')save(archive,data);
    console.log(result);
  }
}
