// Compare the same offered command B at both ends of an actual A.
// This evaluator can see both replies. It never supplies a prediction.
// Ambiguous roles and losses of correspondence stay separate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {eventId,requests,otherActions} from './sample-motion-contrasts.mjs';
import {scan,vector,at,move,gcd} from '../../src/gsa/factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((n,j)=>n===b[j]);
const unique=(s,t)=>s.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const nonzero=v=>v.some(x=>x!==0);
export function sameGround(x,y,t,motions){
  const fixed=([i,j])=>x.rows[j]?.[i]===y.rows[j]?.[i];
  let center=true,front=true,swept=true;
  for(const v of motions){
    const n=gcd(Math.abs(v[0]),Math.abs(v[1]));
    if(!n)continue;
    if(!fixed(at(t.p,v)))center=false;
    const step=v.map(c=>c/n);
    for(const [u,w]of t.mask){
      const p=[t.x+u,t.y+w];
      if(!fixed(at(p,v)))front=false;
      for(let k=1;k<=n&&swept;k++)if(!fixed(at(p,step,k)))swept=false;
    }
  }
  return {center,front,swept};
}
function effect(x,y){
  const pixels=[];
  for(let j=0;j<x.h;j++)for(let i=0;i<x.w;i++){
    const v=x.rows[j][i],z=y.rows[j][i];
    if(v!==z)pixels.push([i,j,v,z]);
  }
  return pixels;
}
export function components(x,y,xb,yb){
  const roles=[],ambiguous=[];
  let matched=0,fixed=0;
  for(const old of x.objects){
    if(old.copies!==1)continue;
    const now=unique(y,old);
    if(!now)continue;
    const earlier=unique(xb,old),later=unique(yb,old);
    if(!earlier||!later){ambiguous.push(old.i);continue}
    matched++;
    const before=vector(old.p,earlier.p),after=vector(now.p,later.p);
    const moved=!same(old.p,now.p);
    if(!nonzero(before)&&!nonzero(after)){fixed++;continue}
    const change=!nonzero(before)?'started':!nonzero(after)?'stopped':same(before,after)?'same':'changed';
    const stable=!moved&&change!=='same'?sameGround(x,y,old,[before,after]):undefined;
    roles.push({id:old.i,moved,before,after,change,stable});
  }
  return {matched,ambiguous:ambiguous.length,fixed,roles};
}
export function observe(x,y,xb,yb){
  const exact=effect(x,xb),final=effect(y,yb);
  const first=exact.length>0,last=final.length>0;
  const category=first===last?(first?'both':'neither'):first?'stopped':'started';
  const sameEffect=JSON.stringify(exact)===JSON.stringify(final);
  return {category,sameEffect,...components(x,y,xb,yb)};
}
const fate=(t,current)=>t.seen.levelsCompleted>=current?'credit':
  t.seen.state!=='NOT_FINISHED'?'terminal':'ordinary';
export function* inspect(root,phase){
  const summary=read(evidence+phase+'b-motions.json');
  const set=read(evidence+'U550b-alternatives.json.gz');
  assert.equal(summary.summary.proof,digest(summary.records));
  assert.equal(set.summary.proof,digest(set.records));
  for(const row of summary.records){
    const file=row.code+'.json.gz';
    const data=read(join(root,phase+'-probes',file)),cache=read(join(root,'U435-events',file));
    assert.equal(cache.hash,row.reference);assert.equal(cache.digest,digest(cache.examples));
    assert.equal(data.hash,digest(data.entries));assert.equal(row.hash,data.hash);
    const other=phase==='U554';
    const items=other?otherActions(cache.examples):set.records.find(w=>w.code===row.code).items;
    const tasks=requests(cache.examples,items,other);
    assert.equal(digest(tasks),row.request);
    const index=new Map(data.entries.map(t=>[eventId(t.i,t.d),t]));
    const groups=Map.groupBy(tasks.pairs,t=>t.i);
    let level=1;
    const entries=cache.examples.map((step,i)=>{
      const atLevel=level;
      if(step.credit)level++;
      const menu=groups.get(i)?.map(({d})=>d);
      const lookup=(k,d)=>index.get(eventId(k,d));
      const result=(k,d)=>fate(lookup(k,d),atLevel);
      const view=(k,d)=>scan(lookup(k,d).seen.frame);
      return {i,step,menu,result,view};
    });
    yield {code:row.code,entries};
  }
}
export function record({entries,code}){
  const tasks=[];
  for(const {i,step,menu,result,view}of entries){
    if(!menu)continue;
    const next=entries[i+1].step;
    const x=scan(step.view),y=scan(next.view);
    for(const d of menu){
      const a=result(i,d),b=result(i+1,d);
      const conditions={i,d,kind:move(step.action)?'move':step.action===6?'point':'press',
        repeated:step.action===d,visible:effect(x,y).length>0,sameMenu:same(step.menu,next.menu),a,b};
      if(a!=='ordinary'||b!=='ordinary'){tasks.push(conditions);continue}
      const xb=view(i,d),yb=view(i+1,d);
      if(![y,xb,yb].every(t=>t.w===x.w&&t.h===x.h)){tasks.push({...conditions,resized:true});continue}
      tasks.push({...conditions,...observe(x,y,xb,yb)});
    }
  }
  return {code,tasks};
}
const group=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));
const counts=a=>group(a,t=>t.change);
export function report(rows,filter=()=>true){
  const entries=rows.flatMap(({code,tasks})=>tasks.filter(filter).map(t=>({...t,code})));
  const pairs=entries.filter(t=>t.roles);
  const changed=t=>t.roles.filter(x=>x.change!=='same');
  const variations=pairs.filter(t=>changed(t).length);
  const source=a=>new Set(a.map(t=>t.code)).size;
  const actions=a=>new Set(a.map(t=>t.code+'/'+t.i)).size;
  const describe=a=>({n:a.length,worlds:source(a),actions:actions(a)});
  const stable=variations.filter(t=>changed(t).some(c=>c.stable));
  const identical=k=>describe(stable.filter(t=>changed(t).some(c=>c.stable?.[k])));
  const moving=pairs.flatMap(t=>t.roles.filter(x=>x.moved));
  const stationary=pairs.flatMap(t=>t.roles.filter(x=>!x.moved));
  return {selected:describe(entries),outcomes:group(entries,t=>t.a+'/'+t.b),ordinary:describe(pairs),
    visible:describe(pairs.filter(t=>!t.sameEffect)),binary:group(pairs,t=>t.category),
    matched:sum(pairs,t=>t.matched),ambiguous:sum(pairs,t=>t.ambiguous),
    motion:describe(pairs.filter(t=>t.roles.length)),moving:counts(moving),stationary:counts(stationary),
    variations:describe(variations),unchangedPosition:describe(stable),center:identical('center'),
    front:identical('front'),swept:identical('swept'),sameInput:describe(variations.filter(t=>!t.visible&&t.sameMenu)),
    new:describe(pairs.filter(t=>t.roles.some(c=>c.change==='started'))),
    lost:describe(pairs.filter(t=>t.roles.some(c=>c.change==='stopped'))),
    changed:describe(pairs.filter(t=>t.roles.some(c=>c.change==='changed')))};
}
export function main(root,phase){
  assert(['U553','U554'].includes(phase));
  const records=[...function*(){for(const t of inspect(root,phase))yield record(t)}()];
  const parent=read(evidence+phase+'b-motions.json').summary;
  const all=report(records),first=report(records,t=>phase==='U553'?t.repeated:t.kind==='point'),
    other=report(records,t=>phase==='U553'?!t.repeated:t.kind==='press');
  assert.equal(all.selected.n,parent.pairs);
  const summary={parent:parent.proof,proof:digest(records),all,first,other};
  if(process.argv.includes('--save')){
    save(evidence+phase+'c-contrasts.json',summary);
    save(evidence+phase+'c-contrasts.json.gz',{summary,records});
  }
  console.log(JSON.stringify(all));
}
if(import.meta.main)main(process.argv[2],process.argv[3]);
