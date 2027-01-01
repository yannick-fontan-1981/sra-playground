// A short-lived synthetic examination. Only a public relational problem
// reaches project(). No native runner, prior trial result or identifier.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {families,variants,sample,transpose} from './column-worlds.mjs';
import {domain,project,caps,methods} from './column-projection.mjs';
import {breadth,validate} from './column-judge.mjs';

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const keys=Object.keys(methods);
export const protocol={per:24,caps,methods,families,variants};
export const path='docs/unified/evidence/U809b-column.json.gz';
function git(...args){return execFileSync('git',args,{encoding:'utf8'}).trim()}
function identity(){
  const revision=git('rev-parse','HEAD');
  assert.match(revision,/^[0-9a-f]{40}$/);
  assert.equal(git('status','--porcelain'),'');
  return revision;
}

function worldSeed(sha){return Number.parseInt(sha.slice(-8),16)||1}
function* situations(sha){
  const seen=new Set();
  for(const {family,i,key,span,variant,world}of sample(worldSeed(sha),protocol.per)){
    for(const [rotation,w]of [world,transpose(world)].entries()){
      const id=digest(w);
      assert(!seen.has(id));seen.add(id);
      yield {origin:{family,i,key,span,variant,rotation,id},w};
    }
  }
}
function timed(f){
  const cpu=process.cpuUsage(),start=performance.now();
  const data=f();
  const elapsed=performance.now()-start,used=process.cpuUsage(cpu);
  return {data,elapsed,cpuUs:used.user+used.system};
}
function run(){
  const source=identity(),items=[],when=performance.now();
  console.log(source,protocol.per,digest(protocol));
  for(const {origin,w}of situations(source)){
    const point=domain(w),trials={};
    for(let i=0;i<keys.length;i++){
      const arm=keys[(i+items.length)%keys.length];
      const x=structuredClone(point);
      const job=timed(()=>project(x,methods[arm]));
      const won=validate(w,job.data.trace);
      trials[arm]={...job,won};
    }
    const reference=timed(()=>breadth(w,caps.search,caps.remaining));
    items.push({origin,trials,reference});
    if(items.length%24===0)console.log(items.length,origin.family,Math.round(performance.now()-when));
  }
  assert.equal(identity(),source);
  return {source,node:process.version,items,protocol:digest(protocol),elapsed:performance.now()-when,
    peakKiB:process.resourceUsage().maxRSS};
}

function totals(rows,arm){
  const jobs=rows.map(t=>t.trials[arm]);
  const wall=jobs.map(t=>t.elapsed).sort((a,b)=>a-b);
  const add=f=>jobs.reduce((n,j)=>n+Number(f(j.data,j)),0);
  return {solved:add((d,j)=>j.won),length:add(d=>d.trace.length),proposed:add(d=>!!d.verified),
    invoked:add(d=>!!d.examined),operative:add(d=>!!d.uses),partial:add(d=>d.selected==='test-activation'),
    expanded:add(d=>d.spent.search),transitions:add(d=>d.arcs),edges:add(d=>d.spent.edges),
    cpuUs:add((d,j)=>j.cpuUs),median:wall[Math.ceil(wall.length/2)-1],
    p95:wall[Math.ceil(wall.length*.95)-1],peak:wall.at(-1),
    branches:Math.max(...jobs.map(t=>t.data.branches))};
}
function paired(rows){
  const groups=new Map();
  for(const {origin:o,trials,reference}of rows){
    const k=o.family+'/'+o.i+'/'+o.variant;
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push({...Object.fromEntries(keys.map(a=>[a,trials[a].won])),
      breadth:reference.data.status==='won'});
  }
  const contrasts={};
  for(const name of keys.concat('breadth')){
    const s={both:0,either:0,gains:0,losses:0,disagree:0};
    for(const v of groups.values()){
      assert.equal(v.length,2);
      const x=v.every(t=>t[name]),m=v.every(t=>t.model);
      if(x)s.both++;
      if(v.some(t=>t[name]))s.either++;
      if(m&&!x)s.gains++;
      if(x&&!m)s.losses++;
      if(v[0][name]!==v[1][name])s.disagree++;
    }
    contrasts[name]=s;
  }
  return contrasts;
}
function table(rows){
  const ref={};
  for(const {reference:r}of rows)ref[r.data.status]=(ref[r.data.status]??0)+1;
  return {size:rows.length,ref,paired:paired(rows),
    metrics:Object.fromEntries(keys.map(k=>[k,totals(rows,k)]))};
}
export function verdict(packet,again=false){
  assert.match(packet.source,/^[0-9a-f]{40}$/);
  assert.equal(packet.protocol,digest(protocol));
  let i=0,controlled=0;
  for(const {origin,w}of situations(packet.source)){
    const t=packet.items[i++];
    assert.deepEqual(t.origin,origin);
    const ref=t.reference.data;
    assert(ref.expanded<=caps.search&&ref.arcs<=caps.edges);
    for(const arm of keys){
      const j=t.trials[arm],d=j.data;
      assert.equal(j.won,validate(w,d.trace));
      assert(j.cpuUs>=0&&j.elapsed>=0&&d.branches<=32&&d.trace.length<=caps.remaining);
      assert(d.arcs<=d.spent.edges&&d.spent.edges<=caps.edges&&d.spent.search<=caps.search&&
        d.attempts<=d.spent.search&&d.spent.walks<=caps.walks);
      if(j.won){
        assert(!['impossible','insufficient-horizon'].includes(ref.status));
        if(ref.status==='won')assert(d.trace.length>=ref.steps);
      }
      controlled+=d.trace.length;
      if(again)assert.equal(digest(d),digest(project(domain(w),methods[arm])));
    }
    if(again)assert.deepEqual(ref,breadth(w,caps.search,caps.remaining));
  }
  assert.equal(i,packet.items.length);
  const groups={};
  for(const f of families){
    const part=packet.items.filter(t=>t.origin.family===f);
    groups[f]=Object.fromEntries(variants.map(v=>[v,table(part.filter(t=>t.origin.variant===v))]));
  }
  // Modes and views are paired within a base. Never count three
  // different laws on the same physical layout as three novel bases.
  return {groups,controlled,pairedBases:i/(variants.length*2),all:table(packet.items)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode='verify',out=path,expected]=process.argv.slice(2);
  assert(['run','verify','repeat'].includes(mode));
  if(mode==='run'){
    const packet=run();
    packet.report=verdict(packet);
    writeFileSync(out,gzipSync(JSON.stringify(packet)),{flag:'wx'});
  }
  const p=JSON.parse(gunzipSync(readFileSync(out)));
  if(expected)assert.equal(expected,p.source);
  const r=verdict(p,mode==='repeat');
  assert.deepEqual(r,p.report);
  console.log(p.source,r.pairedBases,p.items.length,r.controlled,p.elapsed);
  for(const f of families)for(const v of variants){
    const t=r.groups[f][v];
    console.log(f,v,t.paired.model.both,t.paired.prior.both,t.paired.prior.gains,t.paired.prior.losses,
      t.metrics.model.invoked,t.metrics.model.operative,t.paired.breadth.both);
  }
}