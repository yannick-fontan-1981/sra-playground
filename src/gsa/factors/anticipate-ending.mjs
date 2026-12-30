// Bind a complete previous ending before the agent has been told
// whether a new ending is near. Intermediate uses are independent
// counterexamples to its timing, not negative judgments on the action.
import {PairedPurpose,circumstance,similarity,support} from './paired-purpose.mjs';
import {operand,succession} from './argument-memory.mjs';
import {context} from './response-context.mjs';
import {sameCommand} from './scene.mjs';
const eps=1e-8;
const equal=(a,b)=>Math.abs(a-b)<=eps;
const recipient=(s,c)=>({c,role:operand(s,c),channel:c.p?'point':c.d});

function relate(r,first,other,parent){
  const right=r.next;
  if(right.channel!==other.channel||right.same!==other.same)return 0;
  const left=similarity(r.left,first.facts),identity=similarity(r.body,first.facts);
  const prior=r.left.length?(identity+left)/2:identity;
  const follower=(similarity(right.role,other.role)+similarity(right.relation,other.relation))/2;
  return Math.sqrt(prior*follower)*(1+parent)/2;
}

export function resolution(orders){
  const ranking=orders.filter(t=>t.positive>eps).sort((a,b)=>b.positive-a.positive);
  const best=ranking[0];
  if(!best)return;
  const highest=ranking.filter(t=>equal(t.positive,best.positive));
  const novel=highest.filter(t=>t.positive>t.negative+eps);
  const target=novel.length===1?novel[0]:best;
  return {target,first:best,top:highest.length,
    unique:highest.length===1,specific:best.positive>best.negative+eps,
    resolved:novel.length===1,remaining:novel.length};
}

export class AnticipateEnding extends PairedPurpose{
  constructor(limits){
    super(limits);this.endings=[];
  }
  observe(s,c,changed,credit){
    super.observe(s,c,changed,credit);
    const t=this.past.at(-1);
    if(credit&&c.d>0&&c.d<=6&&t?.index===this.index-1){
      this.endings.push(t);
      if(this.endings.length>this.window)this.endings.shift();
    }
  }
  predict(s,menu,{given,details=false}={}){
    if(!this.endings.length||!menu.some(t=>t.p)||given&&!given.p)return;
    const p=this.previous,input=circumstance(p,s);
    const right=support(s,menu,this.representatives).map(t=>recipient(s,t));
    if(given&&!right.some(t=>sameCommand(t.c,given)))right.push(recipient(s,given));
    const left=given?[given]:menu.filter(c=>c.p);
    const compare=this.past.filter(t=>!this.endings.includes(t));
    const cond=new Map([...this.endings,...compare].map(r=>[r,similarity(r.input,input)]));
    const scored=[];
    for(const b of left){
      const first={facts:context(s,b,p?.c)};
      for(const r of right){
        const a=r.c;
        const other={...r,same:sameCommand(b,a),relation:succession(s,b,a)};
        let positive=0,witness;
        for(const t of this.endings){
          const v=relate(t,first,other,cond.get(t));
          if(v>positive+eps){positive=v;witness=t.index}
        }
        if(positive<=eps)continue;
        scored.push({b,a,positive,witness,first,other});
      }
    }
    // A negative can remove a tie among top hypotheses but must
    // not silently promote a new action with less positive evidence.
    const top=Math.max(0,...scored.map(t=>t.positive));
    const choices=scored.filter(t=>equal(t.positive,top)).map(({first,other,...candidate})=>{
      let negative=0,competitor;
      for(const t of compare){
        const v=relate(t,first,other,cond.get(t));
        if(v>negative+eps){negative=v;competitor=t.index}
      }
      return {...candidate,negative,competitor};
    });
    const result=resolution(choices);
    if(!result)return;
    return {...result,positiveCount:this.endings.length,negativeCount:compare.length,
      evaluated:scored.length,...details&&{choices}};
  }
}
