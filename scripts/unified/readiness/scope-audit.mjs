// Restricted development examiner. No new commands and no transient images.
import './closed.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,openCode,evidence} from './admissions.mjs';
import {scan} from '../../../src/gsa/factors/scene.mjs';
import {collections,locate} from '../../../src/gsa/knowledge/common/scoped-references.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
const {replay}=await import('../replay.mjs');
const code=openCode('DICO').code;
const archive=n=>JSON.parse(gunzipSync(readFileSync(evidence+n+'.json.gz')));
const dest=evidence+'U933a-scope.json.gz';
const measure=fn=>session().call(c=>fn(generation(c,'post-test')));
const changed=(a,b)=>a.flatMap((row,y)=>Array.from(row).flatMap((v,x)=>b[y][x]===v?[]:[[x,y,v,b[y][x]]]));
const sorted=s=>[...new Set(s)].sort((x,y)=>x-y);
const within=([x,y],[u,v,r,s])=>x>=u&&x<=r&&y>=v&&y<=s;
const row=(a,k)=>a.items.find(x=>x.arm===k&&x.result.code===code).result;
const cardinality=xs=>new Set(xs.map(t=>digest(t))).size;
// Stable differences alone can be identical for two contrary updates.
// A lower bound here concerns a named statistic, not the full history.
export function contradictions(items,key){
  const groups=Object.groupBy(items,x=>digest(key(x)));
  const conflicts=[],sizes=[];
  for(const [id,t]of Object.entries(groups)){
    const positive=t.filter(z=>z.inside).length,negative=t.length-positive;
    sizes.push(t.length);
    if(positive&&negative)conflicts.push({id,positive,negative});
  }
  return {distinct:sizes.length,repeated:sizes.filter(n=>n>1).length,
    conflicts,errors:conflicts.reduce((n,t)=>n+Math.min(t.positive,t.negative),0)};
}
async function trace(r,teacher){
  const cases=[];
  let l,ref;
  const proof=await replay(r,(a,b,i,s)=>{
    const before=scan(a.frame),credit=b.levelsCompleted>a.levelsCompleted;
    if(l!==s.level){
      l=s.level;ref=measure(g=>collections(before,a.availableActionIds,g));
    }
    assert(ref);
    const groups=measure(g=>locate(before,ref,g));
    const scope=sorted(groups.flat()),p=[s.point.x,s.point.y];
    const q=teacher?.[i]?.inference;
    if(q)assert.deepEqual(groups,q.partition);
    const command=q?{action:q.phase,subset:q.query}:r.events[i].proof.project.basis[0].expected;
    const ask=command.subset;
    const item={at:i+1,l,pre:digest(a.frame),n:ref.points.length,choices:scope.length,
      selected:ask.length,operation:command.action,credit};
    cases.push(item);
    if(credit)return;
    const other=measure(g=>locate(scan(b.frame),ref,g));
    assert(other);
    const next=sorted(other.flat()),delta=changed(a.frame,b.frame);
    const changedPoints=ref.points.filter(([x,y])=>a.frame[y][x]!==b.frame[y][x]).length;
    const shapes=delta.map(([x,y,u,v])=>[x-p[0],y-p[1],u,v]);
    const colors=delta.map(t=>t.slice(2));
    const point=ask.length===1&&digest(ref.points[ask[0]])===digest(p);
    const touching=point?delta.filter(([x,y])=>Math.max(Math.abs(x-p[0]),Math.abs(y-p[1]))<=3).length:0;
    Object.assign(item,{post:digest(b.frame),changed:delta.length,changedPoints,point,touching,
      stableScope:digest(scope)===digest(next),matching:digest(next)===digest(sorted(ask)),
      next:next.length,delta:digest(delta),relative:digest(shapes),colors:digest(colors),
      click:digest(p),witnesses:cardinality(scope.map(j=>{
        const [x,y]=ref.points[j];
        return [a.frame[y][x],b.frame[y][x]];
      }))});
    if(q?.phase==='intervene'){
      const retained=teacher[i+1].inference.candidates;
      const inside=retained.every(n=>ask.includes(n));
      assert(inside||retained.every(n=>!ask.includes(n)));
      item.inside=inside;
    }
    if(!q){
      const e=r.events[i],read=e.review.reads.find(t=>t.relation==='registration');
      item.revision=read?.revision??null;
      item.prior=e.proof.cost.left.probes;
      item.remaining=e.review.cost.left.probes;
      if(point){
        const [x,y]=p;
        // Count complete uniform rectangular edges at the receiving
        // point. The one-shape sensor can miss an edge if it touches ink.
        const candidates=[];
        for(let radius=1;radius<=6;radius++){
          for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
            const box=[x+dx-radius,y+dy-radius,x+dx+radius,y+dy+radius];
            if(Math.max(Math.abs(dx),Math.abs(dy))>=radius||box[0]<0||box[1]<0||
              box[2]>=b.frame[0].length||box[3]>=b.frame.length)continue;
            if(ref.points.filter(pt=>within(pt,box)).length!==1)continue;
            let ink=b.frame[box[1]][box[0]],constant=true,fresh=0;
            for(let u=box[0];u<=box[2];u++)for(let v=box[1];v<=box[3];v++){
              if(u!==box[0]&&u!==box[2]&&v!==box[1]&&v!==box[3])continue;
              constant&&=b.frame[v][u]===ink;
              fresh+=Number(a.frame[v][u]!==b.frame[v][u]);
            }
            if(constant&&fresh)candidates.push({radius,dx,dy,fresh});
          }
        }
        item.local=candidates;
      }
    }
  });
  assert.equal(proof.hash,r.hash);assert.equal(proof.won,r.won);
  return {hash:r.hash,won:r.won,cost:r.cost,cases};
}
export async function examine(){
  const previous=archive('U891a-addresses'),batch=archive('U891b-cases');
  const main=row(archive('U926c-comparison'),'history');
  const active=row(archive('U924b-general'),'active');
  assert.equal(previous.result.reference.hash,main.hash);
  assert.equal(active.hash,row(batch,'combined').hash);
  const h=await trace(main,previous.sources[0].questions);
  const k=await trace(active);
  const other={};
  for(const key of ['inverse','directpoint','invertedpoint'])other[key]=await trace(row(batch,key));
  const pairs=h.cases.filter(v=>v.inside!=null);
  const table=Object.fromEntries(Object.entries({positions:x=>x.delta,colors:x=>x.colors,relative:x=>x.relative,
    click:x=>[x.click,x.delta],cardinality:x=>[x.selected,x.choices,x.delta],pre:x=>x.pre})
      .map(([k,f])=>[k,contradictions(pairs,f)]));
  return {h,k,other,table};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=await examine();
  if(process.argv[2]==='--write')writeFileSync(dest,gzipSync(JSON.stringify(report)+'\n'),{flag:'wx'});
  assert.deepEqual(archive('U933a-scope'),report);
  console.log('checked',report.h.cases.length,report.k.cases.length,
    ...Object.values(report.other).map(s=>s.cases.length));
  for(const [k,v]of Object.entries(report.table))console.log(k,v.distinct,v.repeated,v.errors);
}
