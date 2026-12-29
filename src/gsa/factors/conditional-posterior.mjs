// Marginalise a space of Boolean conditions on observed predicates.
// Every function is charged once at its *minimal* support. In particular,
// a rule independent of a third test cannot gain weight just because
// that test can be bound in many ways.
const bases=new Map();
const essential=[2,2,10,218];
const pop=(x,m=0)=>x===0?m:pop(x&(x-1),m+1);
export function basis(width=11,degree=3){
  if(!Number.isInteger(width)||width<1||width>12||!Number.isInteger(degree)||
    degree<0||degree>3||degree>width)throw RangeError('Conditional basis');
  const k=width+':'+degree;
  if(bases.has(k))return bases.get(k);
  const size=1<<width,sets=[],sizes=[];
  let count=0;
  for(let n=0;n<=degree;n++){
    sizes[n]=0;
    for(let mask=0;mask<size;mask++){
      if(pop(mask)!==n)continue;
      const axes=[];
      for(let i=0;i<width;i++)if(mask&(1<<i))axes.push(i);
      const subsets=[];
      for(const [i,s] of sets.entries())if((mask&s.mask)===s.mask)subsets.push(i);
      const cells=new Uint8Array(size);
      for(let x=0;x<size;x++)for(let b=0;b<n;b++)cells[x]|=((x>>axes[b])&1)<<b;
      sets.push({axes,mask,subsets,cells,degree:n});
      count+=essential[n];sizes[n]+=essential[n];
    }
  }
  const b={size,width,degree,count,sizes,sets};
  bases.set(k,b);
  return b;
}
export function encodeTests(tests){
  if(!tests.length||tests.length>12||tests.some(v=>typeof v!=='boolean'))return;
  return tests.reduce((x,test,i)=>x+(Number(test)<<i),0);
}
// For a single support S the unconstrained table consists of independent
// cells. Only the labels seen in each cell matter. The sum of likelihoods
// of its two possible outputs is their partition function. This allows an
// exact posterior over all tables without materialising each table.
export class ConditionalPosterior{
  constructor({width=11,degree=3,noise=.15,balanced=true,capacity=96}={}){
    if(!Number.isFinite(noise)||noise<0||noise>=.5||!Number.isSafeInteger(capacity)||capacity<=0||
      capacity>192||noise&&noise<.05)throw RangeError('Conditional evidence');
    const b=this.basis=basis(width,degree);
    this.noise=noise;this.capacity=capacity;this.history=[];
    this.powers=Float64Array.from({length:capacity+1},(_,i)=>(noise/(1-noise))**i);
    this.variables=b.sets.map(t=>({
      ...t,weight:balanced?1/b.sizes[t.degree]:1,
      yes:new Uint16Array(1<<t.degree),no:new Uint16Array(1<<t.degree),
      posterior:new Float64Array(1<<t.degree),total:0,mass:0
    }));
    this.bins=new Uint16Array(b.size);
    this.partial=new Float64Array(b.sets.length);
    this.cache=new Map();this.dirty=true;
  }
  accepts(x){return Number.isInteger(x)&&x>=0&&x<this.basis.size}
  adjust(x,y,d){
    for(const t of this.variables)(y?t.yes:t.no)[t.cells[x]]+=d;
    this.bins[x]+=d;
  }
  observe(x,y){
    if(!this.accepts(x)||y!==0&&y!==1)return false;
    if(this.history.length===this.capacity){
      const t=this.history.shift();
      this.adjust(t.x,t.y,-1);
    }
    this.history.push({x,y});this.adjust(x,y,1);
    this.cache.clear();this.dirty=true;
    return true;
  }
  refresh(){
    if(!this.dirty)return;
    this.mass=0;this.weight=0;
    const byDegree=new Float64Array(this.basis.degree+1);
    for(const t of this.variables){
      let total=1;
      for(let j=0;j<t.yes.length;j++){
        const a=this.powers[t.no[j]],b=this.powers[t.yes[j]];
        total*=a+b;t.posterior[j]=a+b===0?0:a/(a+b);
      }
      t.total=total;
      for(const i of t.subsets)total-=this.variables[i].mass;
      t.mass=Math.max(0,total);
      this.mass+=t.mass;this.weight+=t.mass*t.weight;
      byDegree[t.degree]+=t.mass*t.weight;
    }
    this.byDegree=Array.from(byDegree,t=>this.weight?t/this.weight:0);
    this.dirty=false;
  }
  forecast(x){
    if(!this.accepts(x))return;
    if(this.cache.has(x))return this.cache.get(x);
    this.refresh();
    if(this.weight===0)return;
    let yes=0;
    const parts=this.partial;
    for(let i=0;i<this.variables.length;i++){
      const t=this.variables[i];
      let n=t.total*t.posterior[t.cells[x]];
      for(const j of t.subsets)n-=parts[j];
      parts[i]=Math.min(t.mass,Math.max(0,n));yes+=parts[i]*t.weight;
    }
    const probability=Math.max(0,Math.min(1,yes/this.weight));
    const value={probability,split:2*probability*(1-probability),
      observed:this.bins[x],byDegree:this.byDegree,
      remaining:this.noise?undefined:this.mass};
    this.cache.set(x,value);return value;
  }
  question(choices,remaining){
    let best;
    for(const c of choices){
      if(!Number.isFinite(c.cost)||c.cost<=0||!Number.isFinite(remaining)||c.cost>remaining)continue;
      const q=this.forecast(c.context);
      if(!q||q.split<=0)continue;
      const value=q.split/(c.cost*(1+q.observed));
      if(!best||value>best.value)best={choice:c,value,forecast:q};
    }
    return best;
  }
}
