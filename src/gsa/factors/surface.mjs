import {encode,predict} from './induction.mjs';
export const predicates=[
  'recalled','nearby','prevalent','isolated','alternatives','persistence','replicated',
  'immediate','long','distant','trusted','changing','localRegularity','remoteRegularity',
  'rememberedTwice','uncommon','exceptional','dominant','rareMemory','rareEdge','conflict','stableRegion'
];
// All scores are frozen on the preceding view. A recovery has two
// questions: whether a location will be seen again (not evaluated here)
// and what would be seen if it were revealed.
export function choices(x,ctx){
  const {guess,near,prior,supported,restored,age}=x;
  const list=[...new Set([guess,near,prior])];
  const {active,trust,contiguous,distribution,n,stability}=ctx;
  return list.map(color=>{
    const neighbors=Number(guess===color)+Number(color===near)+Number(color===prior);
    const count=distribution.get(color)??0;
    const mask=encode({
      recalled:color===guess,nearby:color===near,prevalent:color===prior,
      isolated:neighbors===1,alternatives:list.length===3,
      persistence:supported,replicated:restored,immediate:age===1,
      long:age>2,distant:age>8,trusted:trust,changing:active,
      localRegularity:contiguous,remoteRegularity:ctx.opposite,
      rememberedTwice:x.prolonged,uncommon:count*8<n,exceptional:count*32<n,
      dominant:count*2>=n,rareMemory:distribution.get(guess)*8<n,
      rareEdge:(distribution.get(near)??0)*8<n,conflict:guess!==near,stableRegion:stability
    },predicates);
    return {color,mask};
  });
}
export function choose(values,model){
  let chosen,score=-1;
  for(const v of values){
    const p=predict(model,v.mask,undefined,predicates);
    if(p>score){score=p;chosen=v}
  }
  return chosen;
}
// Competing explanation: the region behind the screen is a continuation
// of the nearest material we can see now. Keep ties distinct until the
// whole distance layer has propagated to avoid a preferred direction.
export function nearest(rows,shade){
  const w=rows[0].length,h=rows.length,n=w*h;
  const dist=new Uint32Array(n),tone=new Array(n),open=new Uint32Array(n);
  let head=0,tail=0;
  for(let i=0;i<n;i++){
    const color=rows[Math.floor(i/w)][i%w];
    if(color===shade)continue;
    tone[i]=color;
    open[tail++]=i;
    dist[i]=1;
  }
  function add(a,b){
    if(!dist[b]){
      dist[b]=dist[a]+1;
      tone[b]=tone[a];
      open[tail++]=b;
    }else if(dist[b]===dist[a]+1&&tone[b]!==tone[a])tone[b]=undefined;
  }
  while(head<tail){
    const i=open[head++];
    if(i>=w)add(i,i-w);
    if(i+w<n)add(i,i+w);
    if(i%w)add(i,i-1);
    if((i+1)%w)add(i,i+1);
  }
  return tone;
}
// A uniform region can hide earlier observations. Never substitute
// these predictions for evidence of what is currently on the screen.
function dominant(counts){
  let n=0,best;
  for(const [k,c] of counts){
    if(c>n){best=k;n=c}
    else if(c===n)best=undefined;
  }
  return best;
}
const count=(map,k,d=1)=>map.set(k,(map.get(k)??0)+d);
export class SurfaceMemory{
  toward=0;
  away=0;
  events=0;
  wide=0;
  positive=0;
  negative=0;
  confirmations=0;
  contested=0;
  distribution=new Map();
  constructor(rows,ref){
    this.w=rows[0].length;
    this.h=rows.length;
    const freq=new Map();
    for(const row of rows)for(const k of row)count(freq,k);
    const shade=dominant(freq);
    this.size=this.h*this.w;
    if(shade==null||3*freq.get(shade)<this.size)return;
    this.shade=shade;
    this.hidden=new Set();
    this.last=new Array(this.size);
    this.ref=ref;
    this.time=0;
    this.previous=rows;
    this.remember(rows);
  }
  remember(rows){
    for(let y=0,i=0;y<this.h;y++){
      for(const color of rows[y]){
        const x=this.last[i];
        if(color!==this.shade){
          if(!x||x.color!==color){
            if(x)count(this.distribution,x.color,-1);
            count(this.distribution,color);
            this.last[i]={color,ref:this.ref,time:this.time,support:1,returns:0};
          }else{
            if(this.hidden.has(i))x.returns++;
            x.ref=this.ref;
            x.time=this.time;
            x.support++;
          }
          this.hidden.delete(i);
        }else if(x)this.hidden.add(i);
        i++;
      }
    }
  }
  get active(){
    return this.shade!=null&&this.wide>=2&&this.positive>=this.negative;
  }
  get trusted(){return this.active&&this.positive>=this.negative+2}
  // The caller can ask what would be seen if a location were revealed.
  // Identical forecasts from multiple cells do not count as independent
  // confirmations of an explanation.
  expect(){
    const prior=dominant(this.distribution);
    const trust=this.trusted,active=this.active;
    const shade=this.shade;
    const forecasts=[];
    const near=this.hidden?.size&&prior!=null?nearest(this.previous,shade):null;
    if(shade!=null)for(const i of this.hidden){
      const t=this.last[i];
      if(prior!=null)forecasts.push({i,prior,near:near[i]??prior,guess:t.color,ref:t.ref,age:this.time-t.time,
        supported:t.support>1,restored:t.returns>0,prolonged:t.support>3});
    }
    const distribution=new Map(this.distribution);
    const n=[...distribution.values()].reduce((a,b)=>a+b,0);
    return {shade,forecasts,active,trust,contiguous:this.away>this.toward,distribution,n,
      opposite:this.toward>this.away,stability:this.confirmations>this.contested*2};
  }
  verify(before,rows,record=false){
    const {shade,forecasts,active,trust}=before;
    const result={adjacent:0,offered:forecasts.length,seen:0,same:0,usual:0,restored:0,recovered:0,
      stable:0,kept:0,fresh:0,expired:0,active,trust};
    const bins=new Map();
    for(const x of forecasts){
      const color=rows[Math.floor(x.i/this.w)][x.i%this.w];
      if(color===shade)continue;
      if(record){
        const candidates=choices(x,before),truth=candidates.findIndex(t=>t.color===color);
        const masks=candidates.map(t=>t.mask),key=truth+'/'+masks.join('.');
        if(!bins.has(key))bins.set(key,{masks,truth,n:0});
        bins.get(key).n++;
      }
      const ok=color===x.guess;
      result.seen++;
      result.same+=Number(ok);
      result.usual+=Number(color===x.prior);
      result.adjacent+=Number(color===x.near);
      if(x.restored){result.restored++;result.recovered+=Number(ok)}
      if(x.supported){result.stable++;result.kept+=Number(ok)}
      if(x.age===1){result.fresh++;result.expired+=Number(!ok)}
    }
    if(record)result.counts=[...bins.values()].sort((a,b)=>a.truth-b.truth||a.masks[0]-b.masks[0]||
      (a.masks[1]??0)-(b.masks[1]??0)||(a.masks[2]??0)-(b.masks[2]??0));
    result.local=trust?result.same:result.usual;
    result.preferred=before.contiguous?result.adjacent:result.same;
    return result;
  }
  observe(rows,ref,before=this.expect(),record=false){
    const shade=this.shade;
    if(shade==null)return;
    const result=this.verify(before,rows,record);
    let revealed=0,covered=0,edits=0;
    const scene=new Set(),old=new Set();
    for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){
      const a=this.previous[y][x],b=rows[y][x];
      if(a===b)continue;
      edits++;
      if(a===shade){revealed++;scene.add(b)}
      if(b===shade){covered++;old.add(a)}
    }
    const broad=covered>0&&revealed>0&&Math.max(covered,revealed)*64>=this.size&&
      (covered+revealed)*2>=edits&&Math.max(scene.size,old.size)>=2;
    this.events++;
    if(broad)this.wide++;
    const {same,usual,seen}=result;
    if(same>result.adjacent)this.toward++;
    if(same<result.adjacent)this.away++;
    if(same>usual)this.positive++;
    if(same<usual)this.negative++;
    this.confirmations+=same;
    this.contested+=seen-same;
    this.time++;
    this.ref=ref;
    this.remember(rows);
    this.previous=rows;
    return {...result,covered,revealed,edits,broad};
  }
}
