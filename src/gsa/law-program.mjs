// Public predictions are made at issue time, including for a colleague's
// command. A prediction must specify a reader. No part of the next frame is
// accessible to the proposal or its guard. Missing data never count as proof.
import {observedCommandKey as key} from '../sic/observed-command-frontier.ts';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const act=(id,x,y)=>({action_ref:'ACTION'+id,data:id===6?{x,y}:{}});
export const numberOf=c=>Number(c.action_ref.slice(6));
export const click=([x,y])=>act(6,x,y);
export const directions=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
export const licensed=(b,id)=>b.o.available_action_refs.includes('ACTION'+id);
export const range=n=>Array.from({length:n},(_,i)=>i);

export class Investigation {
  constructor(knowledge,name){
    this.k=knowledge;
    this.name=name;
    this.experience=new Map();
    this.stats={scenes:0,actions:0,peer:0,reused:0,credits:0,signals:{}};
  }
  boundary(){
    this.world=undefined;
    this.bound=undefined;
    this.pending=undefined;
    this.attempted=false;
    this.proposal=undefined;
  }
  enter(b){
    if(!this.attempted){
      this.attempted=true;
      this.world=this.recognize(b);
      if(this.world){
        this.bound=b.o.observation_ref;
        this.stats.scenes++;
      }
    }
    return this.world;
  }
  resume(b,exact,control){
    // Retain acquired laws. A plan or an implicit clock can only be
    // continued after a fresh association of roles.
    if(this.world&&exact&&this.restore?.(this.world,b,control))return;
    this.boundary();
  }
  propose(b,field){
    const m=this.enter(b);
    if(!m)return;
    const plan=this.decide(m,b,field);
    if(!plan)return;
    const {command,strength,law,cost}=plan;
    if(!law||!Number.isFinite(strength)||!Number.isSafeInteger(cost)||cost<1||!command)
      throw Error('An ungrounded world plan cannot bid');
    return {strategy:this.name,...plan};
  }
  issue(b,vote,own,graph){
    const m=this.enter(b);
    if(!m)return;
    if(this.pending)throw Error('Undischarged world question');
    const facts=this.foresee(m,b,vote.action,own)??[];
    const ref=b.o.observation_ref;
    const questions=[];
    for(const f of facts){
      if(!f.laws?.length||!f.coherences?.length||!f.read||!f.rival||f.expect===undefined)
        throw Error('A test needs a projection, a rival and its grounds');
      f.claim=this.k.expect({scope:f.scope??this.name+'/'+this.bound,subject:f.subject??this.name,
        relation:f.relation,object:f.expect,when:f.when??{ref,op:key(vote.action)},alternative:f.rival});
      if(graph){
        const node='test/'+this.name+'/'+f.claim;
        if(!graph.nodes.has(node))graph.node(node,'site',{name:this.name,ref,role:f.subject??this.name});
        this.k.bind(graph,node,f.claim);
      }
      questions.push({claim:f.claim,relation:f.relation,expected:f.expect,
        laws:f.laws,coherences:f.coherences,rival:f.rival,...(f.prior?{prior:f.prior}:{})});
    }
    this.pending={facts,ref};
    if(own)this.stats.actions++;else this.stats.peer++;
    return {program:this.name,own:!!own,questions};
  }
  observe(b,vote,next,credit,own){
    const m=this.world;
    if(!m||!this.pending)return;
    const {facts,ref}=this.pending;
    if(ref!==b.o.observation_ref||ref===next.o.observation_ref)throw Error('Unpaired public observation');
    const seen=this.perceive?.(m,b,vote.action,next,credit,own);
    const results=[];
    for(const f of facts){
      // The new scene generally cannot tell us what was on the last tile.
      const actual=credit&&!f.onCredit?undefined:f.read(seen,next,credit);
      const matched=actual==null?null:(f.compare??eq)(actual,f.expect);
      const proof=matched==null?null:this.k.justify(f.claim,matched,{
        ref:next.o.observation_ref,before:ref,kind:'public-prediction',
        action:key(vote.action),actual},f.because??[]);
      const event={claim:f.claim,relation:f.relation,matched,proof,actual:actual??null};
      if(f.prior)this.stats.reused++;
      const s=this.stats.signals[f.relation]??={yes:0,no:0,unknown:0};
      s[matched===null?'unknown':matched?'yes':'no']++;
      results.push(event);
    }
    this.pending=undefined;
    if(credit&&own)this.stats.credits++;
    const effects=this.revise?.(m,b,vote.action,next,credit,own,seen,results);
    const valid=results.filter(t=>t.matched!==null);
    const matched=valid.length?valid.every(t=>t.matched):undefined;
    return {program:this.name,participated:!!own,results,matched,...effects};
  }
  summary(){if(this.stats.scenes)return {program:this.name,...this.stats}}
}
