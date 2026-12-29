// Learn the value of choosing one role rather than another, subject
// to the same visible state. A changing object can be desirable in
// one context, and a distraction in the next.
import {ConditionalPosterior,encodeTests} from './conditional-posterior.mjs';
import {opKey} from './effects.mjs';
import {move,unit} from './scene.mjs';
import {interior,quality} from './response-learning.mjs';

export const orderCounts=()=>Object.fromEntries(
  'evaluated familiar inherited learned rivals unique checked correct comparisons successes reversals joined introduced useful blocked credited responses actions repeated unseen realPairs conflicting'.split(' ').map(k=>[k,0]));
export function contrasts(options,visit){
  if(options.length<2)return;
  const values=options.map(a=>a.value);
  if(values.some(x=>!Number.isFinite(x)))return;
  const hi=Math.max(...values),lo=Math.min(...values);
  if(hi===lo)return;
  const map=new Map();
  for(const {value,claims} of options){
    for(const claim of claims){
      for(let i=5;i<=claim.path.length;i++){
        const path=claim.path.slice(0,i),k=path.join('/');
        if(!map.has(k))map.set(k,{path,marks:new Set()});
        map.get(k).marks.add(value);
      }
    }
  }
  for(const {path,marks} of map.values()){
    if(marks.size!==1)continue;
    const value=[...marks][0];
    if(value===hi||value===lo)visit(path,'preferred',value===hi);
    if(hi===2)visit(path,'ending',value===2);
  }
}
export const predicates=['prior effect','same intent','orientation change','candidate viewed',
  'novel subject','one of many','functional peer','receiver','altered',
  'inferred controller','inside a bounded object'];
export function situation(view,c,claims){
  const old=view.previous,prior=old?.functions?.command;
  const t=claims[0]?.subject,relation=r=>claims.some(t=>t.path[2]===r);
  const perpendicular=move(prior?.d)&&move(c.d)&&Boolean(unit[prior.d][0])!==Boolean(unit[c.d][0]);
  return encodeTests([
    !!old?.positive,!!prior&&opKey(prior)===opKey(c),!!perpendicular,!!t,
    !!old?.focus&&!!t&&old.focus.kind!==t.kind,!!t&&t.copies>1,
    claims.some(t=>t.other.length>0),claims.some(t=>t.path[4]==='contact'),
    relation('replaced')||relation('triggered')||relation('exposure')||relation('release'),
    !!old?.functions?.authority,!!t?.container?.bounded
  ]);
}
function strongest(tree,claims,name){
  let best;
  for(const {path} of claims){
    const f=tree.expect(path,name);
    if(!f)continue;
    const value=(f.probability-.5)*Math.sqrt(f.evidence/(f.evidence+1));
    if(!best||Math.abs(value)>Math.abs(best.value))best={value,f};
  }
  return best;
}
const channel=c=>c.p?'address':move(c.d)?'movement':'activation';
const prior=()=>new ConditionalPosterior();
const targetSignature=t=>t&&t.map(s=>s.path.join('/')).sort().join('|');
export class FunctionalOrder{
  constructor(tree,counts=orderCounts(),{staticOnly=false,make=prior}={}){
    this.tree=tree;this.counts=counts;this.staticOnly=staticOnly;
    this.spaces=new Map();this.make=make;this.boundary();
  }
  boundary(){
    this.trials=new Map();this.seen=new Set();this.marks=new Set();
  }
  space(name){
    if(!this.spaces.has(name))this.spaces.set(name,this.make());
    return this.spaces.get(name);
  }
  evaluate(view,c,claims){
    const r=this.counts;
    const x=situation(view,c,claims),group=channel(c);
    const odds=strongest(this.tree,claims,'preferred'),closing=strongest(this.tree,claims,'ending');
    const space=this.staticOnly?undefined:this.space(group);
    const q=space?.forecast(x);
    const count=space?.history.length??0;
    const seen=!!q?.observed;
    const supported=[odds,closing].filter(Boolean);
    const effect=(odds?.value??0)+.45*(closing?.value??0);
    const trust=count/(count+5);
    const intent=q?trust*(q.probability-.5):0;
    const value=effect+intent;
    r.evaluated++;
    r.familiar+=Number(!!supported.length);
    r.inherited+=Number(supported.some(t=>t.f.inherited));
    r.learned+=Number(supported.some(t=>t.f.acquired));
    r.rivals+=Number(!!odds&&!!closing&&odds.value*closing.value<0);
    r.unseen+=Number(count>0&&!seen);
    r.joined+=Number(!!effect&&!!intent);
    r.introduced+=Number(!!intent&&!effect);
    r.reversals+=Number(effect*value<0);
    const k=group+':'+x;
    if(!this.marks.has(k)){this.marks.add(k);r.unique++}
    return {x,group,q,odds,closing,effect,intent,value,count};
  }
  consider(initial,next,cost){
    const r=this.counts;
    r.comparisons++;
    const net=next.value-initial.value-cost;
    if(net<=.16||next.value<.04||initial.value>-.015)return;
    if(!next.odds&&!next.closing&&next.count<4)return;
    r.successes++;
    return net;
  }
  observe(view,selection,n,credit,over,switched){
    const r=this.counts,{claims,c,order}=selection;
    const stamp=interior(view.scene.rows);this.seen.add(stamp);
    const value=quality(this.seen,n?.rows,credit,over);
    if(value==null||!order)return;
    const {q,x,group}=order;
    if(q){
      if(q.probability!==.5){
        const correct=(q.probability>.5)===(value>0);
        r.checked++;if(correct)r.correct++;
      }
      this.space(group).observe(x,Number(value>0));
    }
    if(switched){
      r.actions++;
      if(value===2)r.credited++;
      else if(value>0)r.useful++;
      else if(value===0)r.repeated++;
      else r.blocked++;
    }
    if(this.staticOnly)return;
    // A real second attempt at the same percept may supply a contrast.
    // Compare its observed result only after it has actually occurred.
    const state=JSON.stringify(view.scene.rows);
    if(!this.trials.has(state))this.trials.set(state,new Map());
    const choices=this.trials.get(state),k=opKey(c);
    if(choices.has(k)){
      const old=choices.get(k);
      if(!old||old.value!==value||targetSignature(old.claims)!==targetSignature(claims)){
        choices.set(k,null);r.conflicting++;
      }
      return;
    }
    const fresh={claims:claims.map(t=>({path:t.path})),value};
    const seen=new Map();
    for(const p of choices.values())if(p&&p.value!==value){
      r.realPairs++;
      contrasts([p,fresh],(path,name,label)=>{
        if(path.length!==10)return;
        const key=path.join('/')+'|'+name;
        if(seen.has(key)&&seen.get(key)?.label!==label)seen.set(key,null);
        else if(!seen.has(key))seen.set(key,{path,name,label});
      });
    }
    for(const t of seen.values())if(t){
      this.tree.learn(t.path,{[t.name]:t.label});r.responses++;
    }
    choices.set(k,fresh);
    if(this.trials.size>48)this.trials.delete(this.trials.keys().next().value);
  }
}
