// Let a preceding effect, or the command that caused it, specify where
// to explore next. Never replace a plan, active test or pending return.
import {EffectArguments} from './effect-arguments.mjs';
import {opKey} from './effects.mjs';
import {sameCommand} from './scene.mjs';

export const measures='decisions available guarded ordinary exhausted immediate failures signal consulted offered unsupported tied consensus incompatible duplicate accepted stepped silent visible earned later laterCredit interrupted restored observed credit';
export const responseArgumentCounts=()=>Object.fromEntries(measures.split(' ').map(k=>[k,0]));
const ordinary=p=>p?.command?.p&&!p.route&&!p.course&&!p.agreement&&p.relation==='responseTo';
export class ReadEffect{
  constructor({counts=responseArgumentCounts(),apply=false,command=false,consensus=false,early=false}={}){
    this.memory=new EffectArguments();this.stats=counts;
    this.apply=apply;this.command=command;this.consensus=consensus;this.early=early;
    this.boundary();
  }
  boundary(restored=false){
    if(this.pending)this.stats.interrupted++;
    if(restored)this.stats.restored++;
    this.memory.cut();this.clear();
    this.pending=undefined;this.following=false;
  }
  clear(){
    this.anchor=undefined;this.failed=new Set();this.idle=0;this.paid=false;
  }
  ask(s,menu,plan,left,tried,exhausted=false,guard=false){
    const r=this.stats;r.decisions++;
    if(!menu.includes(6)||left<1)return;
    r.available++;
    const open=ordinary(plan);
    if(guard||!exhausted&&!open||this.pending){r.guarded++;return}
    if(open)r.ordinary++;
    if(exhausted)r.exhausted++;
    if(this.idle>=2)r.failures++;
    if(!this.anchor?.regions.length||this.paid)return;
    r.signal++;
    const immediate=!exhausted&&this.idle<2;
    if(immediate&&!this.early)return;
    if(immediate)r.immediate++;
    const a=this.memory.offer(s,menu,{context:this.anchor});
    r.consulted++;
    const valid=c=>!tried(c)&&!this.failed.has(opKey(c));
    const first=a.positive.find(valid),other=a.commands.find(valid);
    if(!first&&!other){r.unsupported++;return}
    const agreement=!!(first&&other&&sameCommand(first,other));
    if(first&&other)r.tied++;
    if(agreement)r.consensus++;
    if((this.consensus||immediate)&&!agreement){r.incompatible++;return}
    const proposed=this.command?other:first;
    if(!proposed)return;
    r.offered++;
    if(!exhausted&&sameCommand(proposed,plan.command)){r.duplicate++;return}
    r.accepted++;
    if(!this.apply)return;
    const proof={relation:'argument of a subsequent operation',question:'does this recipient still respond here?',
      earlier:this.anchor.c,regions:this.anchor.regions.length,first,other,agreement,immediate,
      silent:this.idle,anchor:this.command?'control':'changed part',proposed,initial:plan?.command,
      cost:1,actions:[],via:[],alternatives:[...new Set([first,other,plan?.command].filter(Boolean).map(opKey))]};
    this.pending=proof;
    return {...proposed,proof};
  }
  observe(s,c,n,credit,changed){
    const r=this.stats;r.observed++;
    if(credit)r.credit++;
    const q=this.pending;
    this.pending=undefined;
    if(this.following){r.later++;if(credit)r.laterCredit++;this.following=false}
    if(changed||credit)this.clear();
    else{this.idle++;this.failed.add(opKey(c))}
    if(q){
      if(!sameCommand(c,q.proposed))r.interrupted++;
      else{
        r.stepped++;
        if(credit)r.earned++;
        else{
          if(changed)r.visible++;
          else{r.silent++;this.paid=true}
          this.following=true;
        }
      }
    }
    this.memory.observe(s,c,n,credit);
    if(credit)this.boundary();
    else if(changed)this.anchor=this.memory.previous;
  }
}
