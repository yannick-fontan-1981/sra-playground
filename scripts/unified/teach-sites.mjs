// Extract teacher actions and their visible consequences in competing
// coordinate frames. Do not export frames, absolute coordinates, palette,
// paths, predicates about a game, or a choice of action to the learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {evidence,read,save,digest} from './harness.mjs';
import {recordAt,mentors,decode} from './distill-records.mjs';
import {ranking} from './teach-relations.mjs';
import {scan,displacements,inside,contains} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {siteRoles,siteWords,sites,checkSites,alignments} from '../../src/gsa/factors/site-roles.mjs';

const dict=()=>Object.fromEntries(siteRoles.map(role=>[role,[]]));
const store=(dir,m)=>join(dir,'areas',m.code+'.json.gz');
const location=evidence+'U68-sites.json.gz';
function altered(x,s,n){
  const {t}=x;
  for(let v=t.y;v<=t.s;v++)for(let u=t.x;u<=t.r;u++)
    if(s.rows[v][u]!==n.rows[v][u])return true;
  return false;
}
export function pair(s,n,e){
  const areas=sites(s),fields=areas.flatMap(g=>g.cells);
  const hits=e.xy?fields.filter(x=>contains(x.t.bbox,e.xy)):[];
  const offered=hits.some(x=>areas.some(a=>alignments(a).some(r=>r.list.includes(x))));
  const changed=[],source=new Set(),destination=new Set();
  let arrival=false;
  if(n&&fields.length){
    for(const x of fields)if(altered(x,s,n))changed.push(x);
    for(const {old,now} of displacements(s,n).pairs){
      for(const area of areas){
        const a=area.hit(old.p),b=area.hit(now.p);
        if(!a||!b||a===b||old.area>a.t.a*a.t.b)continue;
        if(!inside(old.bbox,a.t.bbox)&&old.i!==a.t.i)continue;
        source.add(a);destination.add(b);
        if(hits.includes(b))arrival=true;
      }
    }
  }
  const examples={};
  for(const [role,yes] of Object.entries({point:new Set(hits),shift:new Set(changed),source,destination})){
    if(!yes.size||yes.size>=fields.length)continue;
    const no=fields.filter(t=>!yes.has(t));
    examples[role]={yes:[...yes].map(t=>t.mask),no:no.map(t=>t.mask)};
  }
  return {examples,has:!!fields.length,hit:!!hits.length,arrival,offered};
}
export function observe(events){
  const image=t=>scan(decode(t.frame,t.w));
  const results=dict(),counts={frames:0,identified:0,points:0,hits:0,arrivals:0,offered:0};
  let s=image(events[0]);
  for(const [i,e] of events.entries()){
    const n=events[i+1]&&image(events[i+1]);
    if(typeof e.d==='number'){
      const item=pair(s,!e.credit?n:undefined,e);
      for(const [k,sample] of Object.entries(item.examples))results[k].push(sample);
      counts.frames++;counts.identified+=+item.has;
      counts.points+=+!!e.xy;counts.hits+=+item.hit;
      counts.arrivals+=+item.arrival;counts.offered+=+item.offered;
    }
    s=n;
  }
  return {counts,results};
}
export function fit(dir){
  const prior=read(evidence+'U28-bank.json.gz');
  const bag=new Map(),counts={},folds=[];
  for(const m of mentors){
    const row=read(store(dir,m));
    assert.equal(row.hash,m.hash);
    counts[m.code]=row.counts;
    bag.set(m.code,Object.fromEntries(siteRoles.map(k=>[k,balanced(row.results[k])])));
  }
  for(const {train,test} of prior.cohorts){
    const donors=train.filter(c=>bag.has(c));
    assert(donors.every(c=>!test.includes(c)));
    const models=checkSites(Object.fromEntries(siteRoles.map(role=>{
      const examples=donors.map(c=>bag.get(c)[role]).filter(t=>t.length);
      return [role,induce(examples,{vocabulary:siteWords})];
    })));
    const scores={};
    for(const c of test.filter(c=>bag.has(c))){
      const {results}=read(store(dir,mentors.find(m=>m.code===c)));
      scores[c]={};
      for(const role of siteRoles){
        const all=results[role].map(t=>ranking(models[role],t,siteWords));
        if(!all.length)continue;
        const mean=j=>all.reduce((s,x)=>s+x[j],0)/all.length;
        scores[c][role]={n:all.length,first:mean(0),chance:mean(1),auc:mean(2)};
      }
    }
    folds.push({test,donors,models,hash:digest(models),scores});
  }
  return {mentors:digest(mentors),partition:digest(prior.identities),counts,folds};
}
let current;
export function sitesFor(code){
  current??=read(location);
  const matches=current.folds.filter(f=>f.test.includes(code));
  assert.equal(matches.length,1);
  const {models,donors,hash}=matches[0];
  assert(!donors.includes(code)&&digest(models)===hash);
  return checkSites(models);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,part='fit',total='1']=process.argv.slice(2);
  if(part==='fit'){
    const data=fit(dir);
    save(location,data);
    const all=data.folds.flatMap(f=>Object.values(f.scores));
    for(const role of siteRoles){
      const rows=all.map(x=>x[role]).filter(Boolean);
      console.log(role,rows.length,rows.reduce((s,x)=>s+x.n,0),
        ['first','chance','auc'].map(k=>(rows.reduce((s,r)=>s+r[k],0)/rows.length).toFixed(4)));
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(part))continue;
    const trace=recordAt(dir,m);
    const data=observe(trace.events);
    save(store(dir,m),{hash:m.hash,...data});
    console.log(m.code,data.counts.frames,data.counts.hits);
  }
}
