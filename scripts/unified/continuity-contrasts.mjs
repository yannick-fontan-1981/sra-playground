// Post-hoc diagnosis, on C after the frozen series. The predicates
// available to the model are distinct from the examiner's truth table.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import {predicates,profile} from '../../src/gsa/knowledge/common/service-interval.mjs';
import {compile,testWindow} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {permit,chamber,circuit} from './continuity-chamber.mjs';
import {open,checksum} from './continuity-seals.mjs';
import {matrices,rootPath,divergence} from './continuity-verdict.mjs';

export const destination='docs/unified/evidence/U800b-contrasts.json.gz';
const bits=x=>predicates.map(k=>+x[k]).join('');
const mark=x=>['ring','bar','dot'].map(k=>+x[k]).join('');
const unique=items=>[...new Set(items)];
const plus=(x,k)=>{x[k]=(x[k]??0)+1};
const nextSets=Array.from({length:8},(_,n)=>[0,1,2].filter(i=>n&1<<i));

export function catalog(){
  // In the controlled circuits there is exactly one initial identity.
  // The present set and these predicates determine every extension:
  // permanent identity can only be that initial one.
  const seen=new Set(),table=new Map(),queue=[[[0]]];
  for(let j=0;j<queue.length;j++){
    const h=queue[j],features=profile(h);
    const id=bits(features),key=JSON.stringify([id,h.at(-1)]);
    if(seen.has(key))continue;
    seen.add(key);
    if(features.available&&!table.has(id))table.set(id,{features,series:h});
    for(const t of nextSets)queue.push([...h,t]);
  }
  return [...table.values()];
}
const domain=catalog();
export const semantics=terms=>domain.map(t=>+testWindow(terms,t.features)).join('');
export const truth=law=>domain.map(t=>+permit(t.series,law)).join('');
const columns=predicates.slice(1);
const simple=columns.flatMap(x=>[x,'!'+x]);
const candidates=[[],...simple.map(t=>[t]),...simple.flatMap((a,i)=>simple.slice(i+1)
  .filter(b=>a.replace('!','')!==b.replace('!','')).map(b=>[a,b]))].map(t=>['available',...t]);
export function compatible(measurements){
  const rules=candidates.filter(terms=>measurements.every(t=>testWindow(terms,t.features)===t.success));
  return {size:rules.length,signatures:unique(rules.map(semantics))};
}
function interval(view,law,ops){
  const game=chamber(view,law),visible=circuit(view);
  const rename=new Map();
  const labels=state=>visible(state).map(k=>{
    if(!rename.has(k))rename.set(k,String.fromCharCode(65+rename.size));
    return rename.get(k);
  }).sort().join('')||'-';
  const start=labels(view.initial);
  return [start,...ops.map(op=>{
    const z=game.apply(op);
    if(z.status==='ready')return op==='reset'?'reset':labels(z.active);
    return z.status;
  })];
}
const won=v=>v.report.stop==='credit';
export function detail(w,i,variant='kept',other='withdraw'){
  const v=w.runs[variant][i],b=w.runs[other][i];
  const compact=t=>({ops:t.actions,interval:interval(w.views[i],w.law,t.actions),
    cost:t.report.cost,stop:t.report.stop});
  return {world:w.name,law:w.law,family:w.family,mode:w.mode,context:w.context,view:i,
    limit:w.horizon,divergence:divergence(v,b),active:compact(v),other:compact(b)};
}
function classify(t,entry){
  if(won(t))return 'credited';
  const item=t.report.proposals[0];
  if(!entry.possible)return entry.possible===false?'unreachable':'unknown';
  if(t.report.cost.limits)return 'cut';
  if(!item)return 'no-obligation';
  if(!item.learned)return 'no-restriction';
  if(!item.applied)return 'cold-fallback';
  return 'false-permission';
}
function measured(w,snapshot){
  const {log,parent}=snapshot;
  const data=log.batches.flat(2),store=compile(parent);
  const a=w.runs.kept[0].report.proposals[0];
  const {terms,alternatives,learned}=store.seek(a.scope,a.keys);
  assert.deepEqual(terms,a.terms);
  const all=data.filter(t=>mark(t.keys)===mark(a.keys));
  const {size,signatures}=compatible(all);
  const real=truth(w.law),chosen=semantics(terms);
  return {terms,learned,evidence:all.length,contrasts:unique(all.map(t=>bits(t.features))).length,
    exact:real===chosen,amongRivals:alternatives.some(t=>semantics(t)===real),
    fits:all.every(t=>testWindow(terms,t.features)===t.success),
    stillPossible:signatures.includes(real),hypotheses:size,semantics:signatures.length};
}
function inspect(worlds,snapshots){
  const records={},counts={},gaps={},losses={},gains={},examples={};
  const add=(k,a)=>{examples[k]??=a()};
  for(const w of worlds){
    const data=measured(w,snapshots[w.name.split('/')[0]]);
    const err=!data.stillPossible?'source-conflict':data.exact?'right':data.amongRivals?'rival':!data.fits?'contradicts':
      !data.learned?'unspecialized':data.semantics===1?'identified':'ambiguous';
    const flags=[];
    for(const [j,v]of w.runs.kept.entries()){
      const status=classify(v,w.bound),b=w.runs.withdraw[j];
      plus(counts,status);
      if(!won(v)&&w.bound.possible){
        plus(gaps,err);
        add('gap-'+status,()=>detail(w,j));
      }
      if(won(v)&&!won(b)){
        plus(gains,err);
        add('gain-'+w.family,()=>detail(w,j));
      }
      if(!won(v)&&won(b)){
        plus(losses,err);
        add('loss-'+w.family,()=>detail(w,j));
      }
      flags.push(status);
    }
    records[w.name]={...data,err,flags};
  }
  return {counts,gaps,losses,gains,records,examples};
}

export function contrasts(root){
  const result={observationalProfiles:domain.length,grammar:candidates.length,
    distinctPredictions:unique(candidates.map(semantics)).length};
  for(const [i,k]of ['forward','reverse'].entries()){
    const {worlds,twins,blocks}=matrices(root,i,false);
    const states=Object.fromEntries(blocks.map(t=>[t.id,open(t.record.records.lessons.at(-1))]));
    result[k]={primary:inspect(worlds,states),twins:inspect(twins,states)};
  }
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir=rootPath,path=destination,mode]=process.argv.slice(2);
  const result=contrasts(dir),s=JSON.stringify(result);
  if(mode==='--write')writeFileSync(path,gzipSync(s,{level:9}),{flag:'wx'});
  assert.equal(checksum(s),checksum(gunzipSync(readFileSync(path)).toString()));
  const {counts,gaps,gains,losses}=result.forward.primary;
  console.log(result.observationalProfiles,result.grammar,result.distinctPredictions);
  console.log({counts,gaps,gains,losses});
}
