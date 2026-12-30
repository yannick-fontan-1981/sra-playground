// Reopen the argument of an operation when its intended consequence
// is missing. An inferred address is a proposed experiment. The menu
// and the facts about the current scene remain externally controlled.
import {ArgumentMemory} from './argument-memory.mjs';
import {opKey} from './effects.mjs';
import {sameCommand} from './scene.mjs';

export const fields='seen point prior exhausted idle repeated ordinary protected requests history candidates alternatives joint unchanged outside refused selected dormant issued replaced responsive still credited interrupted next follow nextCredit restored';
export const argumentCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
const ordinary=t=>t?.command.p&&!t.route&&!t.course&&!t.agreement&&t.relation==='responseTo';
export class OpenArgument{
  constructor({counts=argumentCounts(),apply=false,early=false,query=false,
    onlyRepresentatives=false,onlyExtensions=false}={}){
    if(onlyRepresentatives&&onlyExtensions)throw Error('Incompatible support classes');
    this.onlyRepresentatives=onlyRepresentatives;this.onlyExtensions=onlyExtensions;
    this.stats=counts;this.apply=apply;this.early=early;this.query=query;
    this.examples=new ArgumentMemory();
    this.boundary();
  }
  boundary(restored=false){
    if(restored)this.stats.restored++;
    if(this.pending)this.stats.interrupted++;
    this.pending=undefined;
    this.examples.clear();this.silent=0;this.failed=new Set();this.following=undefined;
  }
  ask(s,menu,plan,remaining,tried,exhausted=false,guard=false){
    const r=this.stats;
    r.seen++;
    if(!menu.includes(6)||remaining<1)return;
    r.point++;
    if(exhausted)r.exhausted++;
    if(this.silent)r.idle++;
    const previous=ordinary(plan),repeat=previous&&this.failed.has(opKey(plan.command));
    if(previous)r.ordinary++;
    if(repeat)r.repeated++;
    if(guard||!exhausted&&!previous){r.protected++;return}
    if(!exhausted&&(this.early?!(this.silent||repeat):this.silent<2))return;
    r.requests++;
    const records=this.examples.records;
    const mature=records.some(t=>t.c.p&&t.amount===1);
    if(mature)r.prior++;
    else if(!exhausted)return;
    const proof=new Map();
    const anchor=this.query&&previous?[plan.command]:[];
    if(anchor.length)r.joint++;
    const commands=this.examples.offer(s,menu,anchor,{
      explain:(c,t)=>proof.set(opKey(c),t),limit:8
    });
    const options=commands.filter(c=>!!c.p);
    r.candidates+=options.length;
    const available=options.filter(c=>!this.failed.has(opKey(c))&&!tried(c));
    r.alternatives+=available.length;
    if(!available.length){r.refused++;return}
    const choice=available[0];
    if(previous&&sameCommand(choice,plan.command)&&!exhausted){r.unchanged++;return}
    const record=proof.get(opKey(choice));
    if(!exhausted&&!(record.preceding||record.role||record.following)){r.refused++;return}
    const novel=!record.forms.includes('common');
    // Test the address domain without promoting a different runner-up.
    if(novel?this.onlyRepresentatives:this.onlyExtensions){r.refused++;return}
    if(novel)r.outside++;
    r.selected++;
    if(!this.apply){r.dormant++;return}
    const receipt={relation:'rebind',question:'public reaction to another argument',attempt:choice,
      initial:plan?.command,anchor:anchor[0],silence:this.silent,prior:records.length,novel,
      basis:record,abstention:exhausted,alternatives:options.map(opKey),via:[],actions:[],cost:1,
      outstanding:proof.size};
    this.pending=receipt;
    return {...choice,proof:receipt};
  }
  observe(s,c,changed,credit){
    const r=this.stats;
    if(this.following){
      r.next++;
      if(credit)r.nextCredit++;
      if(this.following.anchor&&sameCommand(this.following.anchor,c))r.follow++;
      this.following=undefined;
    }
    if(this.pending){
      if(sameCommand(c,this.pending.attempt)){
        r.issued++;
        if(!this.pending.abstention)r.replaced++;
        if(credit)r.credited++;
        else{
          if(changed)r.responsive++;else r.still++;
          this.following=this.pending;
        }
      }else r.interrupted++;
      this.pending=undefined;
    }
    if(changed||credit){this.failed.clear();this.silent=0}
    else{
      this.silent++;this.failed.add(opKey(c));
    }
    this.examples.observe(s,c,changed,credit);r.history++;
    if(credit)this.boundary();
  }
}
