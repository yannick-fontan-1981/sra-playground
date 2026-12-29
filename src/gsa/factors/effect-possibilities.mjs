// Consequences of an incomplete factorial experiment. The response is
// measured on an image, so the units of an intervention need not be those
// of a past observation. Never infer an objective from the size of a delta.
export const possibilityCounts=()=>Object.fromEntries(
  'issued measured former generated distinct included newIncluded inherited novel newFormer newHit hit topThree topTen retained improved impaired reorders missing ungraded learned priorCases priorExact'.split(' ').map(k=>[k,0]));

const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const count=(a,f)=>sum(a,x=>Number(f(x)));
const measures=(q,s,c)=>{
  const marks=new Map();
  const mark=(name,x)=>{
    if(Number.isSafeInteger(x)&&x>0&&!marks.has(x))marks.set(x,name);
  };
  const mass=['changed','central','perimeter'].includes(q);
  const distance=q==='distances';
  const focus=c.p&&s.label?.(c.p);
  const layers=[
    ['focus',focus?[focus]:[]],['interior',s.objects.filter(t=>t.margin>0)],
    ['boundary',s.objects.filter(t=>!t.margin)],['objects',s.objects],
    ...[...s.inks.values()].map(a=>['ink',a]),...[...s.shapes.values()].map(a=>['shape',a])
  ];
  for(const [name,items] of layers){
    if(!items.length)continue;
    const n=items.length;
    if(!mass)mark(name+'-count',n);
    if(mass||distance){
      const lengths=t=>[t.a,t.b,t.a+t.b,Math.abs(t.a-t.b)];
      if(mass){
        mark(name+'-mass',sum(items,t=>t.area));
        mark(name+'-envelope',sum(items,t=>t.a*t.b));
        mark(name+'-gaps',sum(items,t=>t.a*t.b-t.area));
        mark(name+'-outline',sum(items,t=>t.a*t.b-Math.max(0,t.a-2)*Math.max(0,t.b-2)));
      }
      for(const t of items){
        if(mass)mark(name+'-footprint',t.area);
        for(const x of lengths(t))mark(name+'-extent',x);
        if(distance)mark(name+'-clearance',t.margin);
      }
    }
    if(!mass){
      mark(name+'-isolated',count(items,t=>t.neighbors.size===1));
      mark(name+'-contacts',sum(items,t=>t.neighbors.size));
      mark(name+'-groups',new Set(items.map(t=>t.shape)).size);
    }
  }
  return marks;
};

// Each family denotes a change of mechanism: an independent intervention,
// a common cause, partial overlap, repetition, saturation, or a change of
// measuring unit. Exact divisibility is required when undoing a repeat.
export function alternatives(s,command,proof,prior=[]){
  const {values,cell,quantity,projections}=proof;
  const a=values[cell^1],b=values[cell^2],base=values[cell^3];
  const top=projections[0].value;
  const bound=s.w*s.h*(quantity==='distances'?s.w+s.h-2:1);
  const predictions=new Map();
  let generated=0;
  function add(value,rule,weight){
    if(!Number.isSafeInteger(value)||value<0||value>bound)return;
    generated++;
    let t=predictions.get(value);
    if(!t)predictions.set(value,t={value,rule,weight,mechanisms:new Set()});
    t.mechanisms.add(rule.split('/')[0]);
    if(weight>t.weight)Object.assign(t,{rule,weight});
  }
  for(const [i,p] of projections.entries())add(p.value,'projection',i===0?1:.67/(i+1));
  add(0,'inactive',.4);add(a,'first',.52);add(b,'second',.5);add(base,'baseline',.36);
  add(a+b-base,'independent',.64);add(a*b/base,'proportional',.48);
  add(a+b,'union',.31);add(Math.abs(a-b),'exclusive',.29);
  const units=measures(quantity,s,command);
  for(const [name,u] of [['first',a],['second',b],['contrast',Math.abs(a-b)],
    ['change',Math.abs(a-base)],['shift',Math.abs(b-base)],['reference',base],
    ...prior.map(t=>['previous',t.value])]){
    if(u>0)units.set(u,name);
  }
  const anchors=new Set([a,b,base,a+b-base,top,...prior.map(t=>t.value)]);
  for(const [unit,name] of units){
    add(unit,'unit/'+name,.25);
    add(2*unit,'relocation/'+name,.18);
    for(const v of anchors){
      if(v<=0)continue;
      add(v+unit,'extra/'+name,.16);
      add(v-unit,'loss/'+name,.16);
      add(Math.abs(v-2*unit),'overlap/'+name,.12);
      add(v*unit,'replication/'+name,.1);
      add(v/unit,'partition/'+name,.1);
      add(Math.floor(v/unit)*unit,'truncate/'+name,.1);
      add(Math.ceil(v/unit)*unit,'roundUp/'+name,.1);
    }
    for(const x of [a,b]){
      add(x+(x-base)*unit,'repeatChange/'+name,.11);
      add(x+(x-base)/unit,'partialChange/'+name,.11);
    }
  }
  // Compare with independent public transitions. Multiple synonymous
  // descriptions of the same past transition get at most one vote.
  for(const t of prior)add(t.value,'recurrence',.36);
  const list=[...predictions.values()];
  for(const t of list){
    const vote=sum(prior,p=>p.value===t.value?p.weight:0);
    t.score=t.weight+.035*Math.log2(t.mechanisms.size)+vote;
    t.support=vote;
  }
  list.sort((x,y)=>y.score-x.score||x.value-y.value);
  return {generated,list};
}

const cues=(s,c)=>{const t=c.p&&s.label?.(c.p);return t?
  [c.d,t.color,t.shape,t.copies>1,!!t.margin,t.neighbors.size]:[c.d]};
export class EffectPossibilities{
  constructor(counts=possibilityCounts()){
    this.counts=counts;this.pending=new WeakMap();this.memory=[];
  }
  propose(s,c,proof,previous){
    const key=cues(s,c),quantity=proof.quantity;
    const prior=[];
    for(const row of this.memory){
      const value=row.result[quantity];
      if(!Number.isSafeInteger(value)||key[0]!==row.key[0])continue;
      let same=0;
      for(let i=1;i<key.length;i++)same+=Number(key[i]===row.key[i]);
      const context=row.before&&previous?.readings;
      const sameState=context&&row.before[quantity]===previous.readings[quantity];
      if(key.length>1&&same<key.length-2)continue;
      const weight=(sameState ? .34 : .14)*(1+same/Math.max(1,key.length-1));
      prior.push({weight,value});
    }
    const {list,generated}=alternatives(s,c,proof,prior);
    if(!list.length)return;
    this.counts.issued++;
    const previousSet=new Set(proof.projections.map(t=>t.value));
    this.pending.set(proof,{list,generated,previousSet,prior});
    const {value,rule,support}=list[0];
    return {value,rule,support,n:list.length};
  }
  assess(proof,value){
    const r=this.pending.get(proof);
    if(!r)return;
    this.pending.delete(proof);
    const c=this.counts;
    if(!Number.isSafeInteger(value)){c.ungraded++;return}
    const {list,generated,previousSet,prior}=r;
    const place=list.findIndex(t=>t.value===value);
    const novel=!proof.values.includes(value),first=proof.projections[0].value;
    c.measured++;c.generated+=generated;c.distinct+=list.length;c.former+=previousSet.size;
    c.included+=Number(place>=0);c.inherited+=Number(previousSet.has(value));c.missing+=Number(place<0);
    c.novel+=Number(novel);c.newIncluded+=Number(novel&&place>=0);
    c.hit+=Number(place===0);c.newHit+=Number(novel&&place===0);c.newFormer+=Number(novel&&first===value);
    c.retained+=Number(first===value);
    c.topThree+=Number(place>=0&&place<3);c.topTen+=Number(place>=0&&place<10);
    c.reorders+=Number(first!==list[0].value);
    c.learned+=Number(list[0].support>0);
    c.improved+=Number(place===0&&first!==value);c.impaired+=Number(place!==0&&first===value);
    c.priorCases+=Number(!!prior.length);c.priorExact+=Number(prior.some(t=>t.value===value));
  }
  record(s,c,readings,previous){
    this.memory.unshift({key:cues(s,c),result:readings,before:previous?.readings});
    if(this.memory.length>16)this.memory.pop();
  }
}
