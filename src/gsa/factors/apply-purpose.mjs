// A previous achievement can suggest a preparation and a consumer.
// Compare its global timing with the local role of the expected recipient.
// The second command remains a proposal until the first effect is seen.
import {ViewConditions} from './world-readiness.mjs';
import {AnticipateEnding} from './anticipate-ending.mjs';
import {ArgumentMemory,operand} from './argument-memory.mjs';
import {similarity} from './paired-purpose.mjs';
import {opKey} from './effects.mjs';
import {sameCommand,move} from './scene.mjs';
import {binding} from './operation-binding.mjs';

export const names='seen cold warm admitted protected requests computed generated active before opportunity alternative matched refused silence withheld offered projected issued different same interrupted asserted contradicted succeeded prepared second followed delivered unknown lost restored verified credited';
export const purposeCounts=()=>Object.fromEntries(names.split(' ').map(k=>[k,0]));
const ordinary=plan=>plan&&!plan.route&&!plan.course&&!plan.agreement&&
  ['responseTo','response','activation'].includes(plan.relation);
const input=c=>({d:c.d,...c.p&&{p:c.p}});
const observed=(s,c)=>Object.entries(operand(s,c)).filter(([k,v])=>k!=='place'&&v!=null);
const matches=(s,c,values)=>values?.length?similarity(values,operand(s,c)):0;

export class ApplyPurpose{
  constructor({counts=purposeCounts(),apply=false,bootstrap=false,unrestricted=false,extended=false,project=false,marker=false}={}){
    this.stats=counts;this.apply=apply;this.bootstrap=bootstrap;this.unrestricted=unrestricted;
    this.history=new ArgumentMemory();
    this.extended=extended;
    if(extended){
      this.reading=binding({contact:true});
      this.pairs=new AnticipateEnding({reading:this.reading,
        binding:binding({contact:true,project:project||marker,imagine:project})});
    }else this.pairs=new AnticipateEnding();
    this.moments=new ViewConditions({localOnly:true});
    this.after=new Map();
    this.boundary();
  }
  boundary(restored=false){
    if(restored)this.stats.restored++;
    if(this.pending||this.follow)this.stats.interrupted++;
    this.history.clear();this.pairs.cut();this.moments.cut();
    this.pending=undefined;this.follow=undefined;this.signals=undefined;this.idle=0;
    this.asked=false;
  }
  read(s){return this.signals??=this.moments.before(s)}
  proposal(s,menu,warm){
    const queue=this.history.offer(s,menu);
    if(warm&&!this.extended){
      const reading=this.pairs.predict(s,queue);
      if(!reading)return;
      return {...reading.first,unique:reading.unique,specific:reading.specific,count:reading.evaluated};
    }
    const table=this.pairs.prepare(s,queue),r=this.pairs.rank(table,{following:true,purpose:warm});
    const v=r.choices[r.best];
    if(!v?.predicted.length)return;
    const a=v.predicted[0];
    const witness=v.votes.find(t=>t.next.best.some(i=>sameCommand(a,table.destinations[i])))?.index;
    if(witness==null)return;
    return {a,b:v.c,witness,positive:v.score,unique:v.predicted.length===1,count:r.support};
  }
  role(s,c){
    if(!this.extended||!move(c.d))return observed(s,c);
    const facts=this.reading(s,this.pairs.previous).facts(c);
    if(!facts.stride||!Object.keys(facts).some(k=>k.startsWith('contact:')))return;
    // The actual recipient after the first gesture can be different
    // from the free-translation prediction used to select that gesture.
    return Object.entries(facts).filter(([k,v])=>v!=null&&k!=='type'&&!k.startsWith('previous/'));
  }
  agreement(s,c,expected){
    if(!this.extended||!move(c.d))return matches(s,c,expected);
    const evidence=this.role(s,c);
    if(!evidence?.length||!expected?.length)return 0;
    // A new contact is evidence too. Compare in both directions.
    return Math.min(similarity(expected,Object.fromEntries(evidence)),similarity(evidence,Object.fromEntries(expected)));
  }
  request(c,t,score,phase,main){
    const m=this.stats;
    m.offered++;
    if(sameCommand(c,main.command))m.matched++;
    else m.alternative++;
    if(!this.apply)return;
    this.pending={...t,phase,c,original:input(main.command)};
    const proof={relation:'anticipated purpose',question:'does this scene support the earlier effect?',
      via:[],actions:[],alternatives:[opKey(c),opKey(main.command)],cost:1,phase,
      expected:t.warm?'level credit':'intermediate operation',earlier:t.witness,score,
      proposal:[input(t.b),input(t.a)],basis:t.positive,opposition:t.negative,
      consumer:t.recipient,unique:t.unique,specific:t.specific};
    if(sameCommand(c,main.command))return;
    m.projected++;
    return {...input(c),proof};
  }
  ask(s,menu,main,left,tried,guard=false){
    const r=this.stats;
    r.seen++;
    const score=this.read(s);
    const next=this.follow;this.follow=undefined;
    if(guard||!ordinary(main)||left<1){
      r.protected++;
      if(next)r.interrupted++;
      return;
    }
    if(next){
      r.second++;
      const a=next.a;
      if(!menu.includes(a.d)||tried(a)){r.unknown++;return}
      const agreement=this.agreement(s,a,next.expectedRole);
      if(agreement<.5||next.warm&&!this.unrestricted&&score[1].local<.5){
        r.contradicted++;return;
      }
      r.asserted++;
      next.recipient=agreement;
      return this.request(a,next,score[1].local,'consumer',main);
    }
    if(this.asked||left<2||!this.extended&&!menu.includes(6))return;
    const warm=!!(this.extended?this.pairs.completed.length:this.pairs.endings.length);
    r[warm?'warm':'cold']++;
    if(warm){
      if(score[2].local<.5)return;
      r.admitted++;
    }else{
      if(!this.bootstrap||this.idle<2||!this.pairs.past.length)return;
      r.silence++;
    }
    r.requests++;
    const q=this.proposal(s,menu,warm);
    r.computed++;
    if(!q)return;
    r.generated++;
    const expectedRole=this.after.get(q.witness);
    if(!expectedRole?.length||!menu.includes(q.b.d)||tried(q.b)){r.refused++;return}
    r.opportunity++;
    if(!warm)r.active++;
    this.asked=true;
    return this.request(q.b,{...q,warm,expectedRole},score[2].local,'preparation',main);
  }
  observe(s,c,changed,credit){
    const r=this.stats;
    const t=this.pending;this.pending=undefined;
    this.read(s);
    if(t){
      if(!sameCommand(c,t.c))r.interrupted++;
      else{
        r.issued++;
        if(sameCommand(c,t.original))r.same++;else r.different++;
        if(t.phase==='preparation'){
          r.before++;
          if(credit)r.succeeded++;
          else if(changed){r.prepared++;this.follow=t}
          else r.withheld++;
        }else{
          r.followed++;
          if(credit)r.delivered++;
          else r.lost++;
        }
      }
    }
    this.idle=changed||credit?0:this.idle+1;
    const index=this.pairs.index;
    const candidate=this.pairs.previous?.changed&&(this.extended||this.pairs.previous.c.p);
    if(candidate)this.after.set(index,this.role(s,c));
    this.history.observe(s,c,changed,credit);
    this.pairs.observe(s,c,changed,credit);
    if(this.after.size>this.pairs.window*2){
      const keep=new Set([...this.pairs.past,...this.pairs.endings,...this.pairs.completed].map(t=>t.index));
      for(const i of this.after.keys())if(!keep.has(i))this.after.delete(i);
    }
    this.moments.after(true,credit);
    this.signals=undefined;
    r.verified++;
    if(credit){r.credited++;this.boundary()}
  }
}
