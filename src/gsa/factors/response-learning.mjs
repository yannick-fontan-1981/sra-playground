// Fixed vocabulary and online invention have the same public inputs.
// An intervention can reveal a new interior state without being useful
// to the ultimate task. This is a probe criterion, never a win label.
import {encode,predict,checkTree} from './induction.mjs';
import {move,unit,taxicab,locus} from './scene.mjs';
import {opKey} from './effects.mjs';
export const learningCounts=()=>Object.fromEntries(
  'observations hypotheses invented split paired progressive local calls alternatives predicted correct fixed fixedRight adapted adaptedRight cold coldRight priorChanged liveChanged proposed selected newStates repeats unsafe terminal interrupted gains losses'.split(' ').map(k=>[k,0]));
export const vocabulary=['point','direction','repeat','turn','back','afterChange','afterRefusal','similar',
  'differentInk','withinReach','aligned','unique','repeated','sameForm','solid','square','central','border',
  'inset','surround','links','inside','compact','thin','big','nearby','counterpart','singleInk','contrast'];
const scale=t=>Math.max(1,t.scale);
const flips=(a,b)=>move(a)&&move(b)&&unit[a].some((v,j)=>v&&unit[b][j]===-v);
const shares=(a,b)=>a[0]===b[0]||a[1]===b[1];
function descriptors(s,c,previous){
  const k=previous?.command,old=k?.d,other=previous?.target;
  const p=c.p,t=p&&locus(s,p);
  const repeated=!!k&&opKey(k)===opKey(c);
  const features={
    point:!!p,direction:move(c.d),repeat:repeated,turn:move(c.d)&&move(old)&&
      unit[c.d][0]!==unit[old][0]&&unit[c.d][1]!==unit[old][1],
    back:flips(c.d,old),afterChange:previous?.positive===true,afterRefusal:previous?.positive===false
  };
  let values=[Number(repeated),Number(!!features.turn),Number(!!features.back),
    previous?.run??0,Number(features.afterChange)];
  if(t){
    const distance=k?.p?taxicab(k.p,p):null,same=other?.shape===t.shape;
    const neighbours=t.neighbors?.size??0;
    Object.assign(features,{
      similar:same,differentInk:!!other&&other.color!==t.color,
      withinReach:other&&distance<=scale(other)+scale(t),aligned:k?.p&&shares(k.p,p),
      unique:t.copies===1,repeated:t.copies>2,sameForm:t.repeats>t.copies,
      solid:t.rectangular,square:t.a===t.b,central:t.margin>=t.scale,border:t.margin===0,
      inset:!!t.container,surround:t.encloses.length>0,links:neighbours>=3,
      inside:s.label(p)===t,compact:t.area*2>=t.a*t.b,thin:Math.min(t.a,t.b)===1,
      big:t.scale*4>Math.min(s.w,s.h),nearby:!!other&&distance<=2*t.scale,
      counterpart:t.repeats===2,singleInk:t.count===1,contrast:t.smallNeighbors.length>0});
    values=values.concat([t.area,t.a,t.b,t.a*t.b-t.area,t.repeats,t.count,t.copies,t.margin,
      neighbours,t.encloses.length,Number(same),Number(other?.color===t.color),
      distance,k?.p?Math.abs(p[0]-k.p[0]):null,k?.p?Math.abs(p[1]-k.p[1]):null,
      t.scale*(t.repeats??0),t.margin/scale(t),t.area/(t.a*t.b)]);
  }
  return {mask:encode(features,vocabulary),values,target:t?{color:t.color,shape:t.shape,scale:t.scale}:undefined};
}
export function features(s,c,previous){
  return {...descriptors(s,c,previous),command:c};
}
export function nextContext(f,positive,previous){
  return {command:f.command,target:f.target,positive,run:previous?.positive===positive?previous.run+1:1};
}
// Deliberately insensitive to border-only animation. The raw state is
// held only in local memory and is never a key in the transferred model.
export function interior(rows){
  const rim=Math.ceil(Math.min(rows.length,rows[0].length)/16);
  return rows.slice(rim,rows.length-rim).map(r=>String.fromCharCode(...r.slice(rim,r.length-rim))).join('|');
}
export function quality(seen,rows,credit,over){
  if(credit)return 2;
  if(over)return -1;
  if(!rows)return;
  return Number(!seen.has(interior(rows)));
}
const entropy=(yes,n)=>n?yes*(n-yes)/n:0;
// Thresholds are *constructed* from observed breakpoints. A new level
// can define a new interval which has no representation in the prior.
export function induceCut(records,exclude=-1){
  if(records.length<4)return {tried:0};
  const width=Math.max(...records.map(r=>r.values.length));
  let tried=0,best;
  for(let j=0;j<width;j++){
    if(j===exclude)continue;
    const z=records.filter(t=>Number.isFinite(t.values[j])).sort((a,b)=>a.values[j]-b.values[j]);
    const n=z.length,total=z.reduce((s,t)=>s+Number(t.positive),0);
    if(total<2||n-total<2)continue;
    let yes=0;
    for(let i=1;i<n-1;i++){
      yes+=Number(z[i-1].positive);
      const a=z[i-1].values[j],b=z[i].values[j];
      if(i<2||a===b)continue;
      tried++;
      const gain=entropy(total,n)-entropy(yes,i)-entropy(total-yes,n-i);
      if(gain<.63||gain<=(best?.gain??0))continue;
      best={j,threshold:(a+b)/2,gain,low:(yes+1)/(i+2),high:(total-yes+1)/(n-i+2),support:n};
    }
  }
  return {tried,best};
}
export function invent(records){
  const root=induceCut(records),base=root.best;
  if(!base)return root;
  let splits=1;
  for(const left of [true,false]){
    const subset=records.filter(({values:v})=>Number.isFinite(v[base.j])&&
      (v[base.j]<=base.threshold)===left);
    const branch=induceCut(subset,base.j);root.tried+=branch.tried;
    if(branch.best){base[left?'below':'above']=branch.best;splits++}
  }
  return {...root,splits};
}
export function applyCut(tree,values,prior=.5){
  if(!tree||!Number.isFinite(values[tree.j]))return prior;
  const left=values[tree.j]<=tree.threshold;
  return applyCut(left?tree.below:tree.above,values,left?tree.low:tree.high);
}
export function assess(prior,tree,feature){
  const fixed=prior?predict(prior,feature.mask,undefined,vocabulary):.5;
  const updated=applyCut(tree,feature.values);
  const weight=tree?Math.min(1,tree.support/8):0;
  const value=.5+(fixed-.5)*(1-.5*weight)+(updated-.5)*weight;
  return {value:Math.max(0,Math.min(1,value)),fixed,updated};
}
export function checkLesson(lesson){
  if(lesson)checkTree(lesson,vocabulary);
  return lesson;
}

const exploratory=p=>p&&!p.route&&['response','responseTo','activation'].includes(p.relation);
export class ResponseLearning{
  constructor(prior,dynamic,counts=learningCounts()){
    this.prior=checkLesson(prior);this.dynamic=dynamic;this.counts=counts;
    this.records=[];this.seen=new Set();this.good=0;
  }
  restore(){
    this.previous=undefined;this.pending=undefined;
    this.seen.clear();this.counts.interrupted++;
  }
  priorScore(s,c){
    return assess(this.prior,undefined,features(s,c,this.previous)).fixed;
  }
  decide(s,plan,options,left,tried,actual){
    const m=this.counts;
    m.calls++;this.seen.add(interior(s.rows));
    const learned=this.dynamic?invent(this.records):{};
    m.hypotheses+=learned.tried??0;
    m.invented+=Number(!!learned.best);m.split+=Number(learned.splits>1);
    if(this.prior&&learned.best)m.paired++;
    const evaluate=p=>{
      const f=features(s,actual(p.command,p),this.previous);
      return {f,p,...assess(this.prior,learned.best,f)};
    };
    const start=evaluate(plan),cold=!this.records.length;
    let best=start,gain=0,comparison;
    const seen=new Set([opKey(start.f.command)]);
    if(left>=2&&options&&exploratory(plan)){
      const stalled=this.previous?.positive===false||tried(plan.command);
      const contenders=this.comparisons?[]:undefined;
      for(const p of options){
        if(!exploratory(p)||p.relation!==plan.relation||tried(p.command))continue;
        const cost=plan.utility-p.utility;
        if(cost<0||cost>.30)continue;
        const k=opKey(actual(p.command,p));
        if(seen.has(k))continue;
        seen.add(k);m.alternatives++;
        const q=evaluate(p);
        contenders?.push(q);
        if(start.value>.46||q.value<.54)continue;
        const net=q.value-start.value-cost;
        if(net<=(stalled ? .16 : .33))continue;
        m.proposed++;
        if(net>gain){gain=net;best=q}
      }
      if(!gain&&contenders?.length){
        comparison=this.comparisons.choose(start,contenders,stalled ? .16 : .33);
        if(comparison){gain=comparison.gain;best=comparison.best}
      }
    }
    m.selected+=Number(!!gain);
    m.priorChanged+=Number(!!gain&&best.fixed>start.fixed);
    m.liveChanged+=Number(!!gain&&best.updated>start.updated);
    this.pending={...best,cold,switched:!!gain,local:!!learned.best,comparison:!!comparison};
    const proof={prior:!!this.prior,dynamic:this.dynamic,samples:this.records.length,
      alternatives:seen.size-1,novel:best.value>.5,score:best.value,gain,switched:!!gain};
    if(comparison)proof.comparison=comparison.proof;
    if(learned.best)proof.hypothesis=learned.best;
    return {choice:best.p,proof};
  }
  observe(s,command,n,credit,over,snapshot){
    const p=this.pending,m=this.counts;
    this.pending=undefined;
    const q=quality(this.seen,n?.rows,credit,over);
    if(q==null)return;
    const positive=q>0,exact=p&&opKey(p.f.command)===opKey(command);
    const f=exact?p.f:features(s,command,this.previous);
    this.comparisons?.observe(f,q,p?.comparison,exact,snapshot,this.previous);
    m.observations++;m.progressive+=Number(positive);
    if(exact){
      const baseline=this.good*2>=this.records.length;
      const correct=(p.value===.5?baseline:p.value>.5)===positive;
      m.predicted++;m.correct+=Number(correct);
      m.gains+=Number(correct&&baseline!==positive);
      m.losses+=Number(!correct&&baseline===positive);
      if(this.prior){m.fixed++;m.fixedRight+=Number((p.fixed>=.5)===positive)}
      if(p.local){m.local++;m.adapted++;m.adaptedRight+=Number((p.updated>=.5)===positive)}
      if(p.cold){m.cold++;m.coldRight+=Number(correct)}
      if(p.switched)m[q===2?'terminal':q===1?'newStates':q===0?'repeats':'unsafe']++;
    }
    this.records.push({values:f.values,positive});this.good+=Number(positive);
    if(this.records.length>32)this.good-=Number(this.records.shift().positive);
    this.previous=nextContext(f,positive,this.previous);
  }
}
