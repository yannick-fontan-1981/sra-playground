// Exposed synthetic controls. A clock may mitigate a failed measurement,
// a hypothetical substitution may change what is measured in the first place.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {policies as shared} from './deficit-study.mjs';
import {read} from './harness.mjs';
import {asset as previous} from './response-revisit.mjs';
import {checked,comparisons,execute,decisions} from './correspondence-revisit.mjs';

const {memory,...native}=shared;
export const policies={...native,rebuild:{...shared.model,terms:{deficits:true,rebuildQuestion:true}}};
export const asset='docs/unified/evidence/U821b-deficits.json.gz';

export function examine(r,options){
  const usage={open:0,hypotheses:0,sites:0,possible:0,reused:0,suggestions:0,
    compatible:0,asked:0,focus:0,revisions:0,credit:0};
  let previous;
  for(const t of r.detail){
    const h=t.hypothesis;
    if(!h)continue;
    assert(options.deficits);
    assert.equal(t.installed,false);
    assert(t.possible.length);
    usage.open++;
    usage.suggestions+=h.provisional;
    usage.compatible+=h.consistent;
    if(h.reused){assert(!options.rebuildQuestion);usage.reused++}
    const q=h.question;
    if(!q)continue;
    assert(h.consistent>0&&h.provisional>0&&q.sites.length);
    assert.deepEqual(q.sites,q.support.map(t=>t.site));
    assert(q.sites.every(i=>t.possible.includes(i)));
    assert.deepEqual(t.need,options.observeDeficit?t.possible:q.sites);
    const key=JSON.stringify(q.support);
    if(previous&&key!==previous)usage.revisions++;
    previous=key;
    usage.hypotheses++;
    usage.possible+=t.possible.length;
    usage.sites+=q.sites.length;
    if(!t.d)continue;
    if(t.pre==='move-focus')usage.focus++;
    else{
      assert(t.need.includes(t.at));
      assert.notEqual(t.pre,'credit');
      if(t.partial)assert.equal(t.charge.probes,1);
      usage.asked++;
    }
  }
  if(r.credit&&r.detail.at(-1).hypothesis?.question)usage.credit++;
  return usage;
}
export const count=t=>t.reduce((a,row)=>{
  for(const [k,v]of Object.entries(row))a[k]=(a[k]??0)+v;
  return a;
},{});
const full=(t,a)=>t.pair.every(x=>x[a].credit);
export function interaction(groups){
  const cells=[];
  for(const t of groups)if(t.family!=='rival'&&t.control!=='frozen'){
    const pattern=['prior','timing','imagined','model'].map(a=>Number(full(t,a)));
    const [b,l,r,m]=pattern;
    cells.push({i:t.i,control:t.control,pattern:pattern.join(''),interaction:m-l-r+b,
      exclusive:!!m&&!b&&!l&&!r});
  }
  return {cells,net:cells.reduce((n,t)=>n+t.interaction,0),
    exclusive:cells.filter(t=>t.exclusive).length};
}
export function judge(original,collection){
  const groups=checked(original,collection,policies,{prior:'prior'});
  const prior=read(previous);
  assert.equal(prior.rows.length,collection.rows.length);
  for(const [i,row]of collection.rows.entries())
    assert.equal(decisions(row.results.timing),decisions(prior.rows[i].results.contrast));
  const arms=comparisons(groups,policies,'model');
  const usage=Object.fromEntries(Object.entries(policies).map(([a,p])=>[a,
    count(collection.rows.map(t=>examine(t.results[a],p.terms)))]));
  return {arms,usage,interaction:interaction(groups)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await execute({policies,judge,asset},process.argv.slice(2));