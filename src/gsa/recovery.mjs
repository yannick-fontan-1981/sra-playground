// A physical restoration is an intervention with its own cost and feedback.
// It neither rolls the knowledge clock back nor authorizes replay of a suffix.
// A game action numbered seven has no privileged semantics here.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';

export function publicState(b){
  return JSON.stringify([b.o.frame_hash,b.o.levels_completed,b.o.state,[...b.o.available_action_refs].sort()]);
}
const winner=(a,b)=>a.cost-b.cost||a.loss-b.loss;
export function remedies({depth,back=1,canUndo,canReset,repair,terminal,left}){
  if(!Number.isInteger(back)||back<1||back>depth||!Number.isInteger(left))return [];
  const candidates=[];
  if(repair&&!terminal&&Number.isSafeInteger(repair.cost)&&repair.cost>=0)
    candidates.push({method:'repair',cost:repair.cost,loss:0});
  if(canUndo)candidates.push({method:'undo',cost:back,loss:back});
  if(canReset)candidates.push({method:'reset',cost:1+depth-back,loss:depth});
  // Reserve a decision after reaching the new branch. An in-place plan
  // includes all of its own actions.
  return candidates.filter(x=>x.cost+(x.method==='repair'?0:1)<=left).sort(winner);
}

export class Recovery {
  constructor(knowledge){
    this.k=knowledge;
    this.boundary();
  }
  boundary(){
    this.entry=undefined;
    this.path=[];
    this.bad=new Map();
    this.tried=new Map();
    this.session=undefined;
    this.branch=undefined;
    this.disabled=new Set();
    this.memo=new Set();
    this.paid=new Set();
    this.restored=undefined;
    this.issued=undefined;
  }
  async request(b){
    const task=this.session;
    if(!task)return;
    if(this.issued)throw Error('Missing recovery feedback');
    const {back,reason,ref,repair}=task;
    const candidates=remedies({depth:this.path.length,back,
      canUndo:!!b.canUndo&&!this.disabled.has('undo'),
      canReset:!!b.canReset&&!this.disabled.has('reset'),terminal:b.o.state==='GAME_OVER',
      left:b.left,repair});
    const best=candidates[0];
    if(!best||best.method==='repair'){
      this.session=undefined;
      return;
    }
    const host=best.method;
    const expected=host==='undo'?this.path.at(-1).before:this.entry;
    this.issued={host,expected,actual:publicState(b),source:b.o.observation_ref};
    return {host,cost:1,source:b.o.observation_ref,strategy:'restore-'+host,
      restoration:{reason,ref,expected,alternatives:candidates,retained:this.memo.size}};
  }
  verify(b){
    if(!this.issued||this.issued.source===b.o.observation_ref)throw Error('Unpaired restoration');
    const {host,expected,source,actual}=this.issued;
    const returned=publicState(b),match=returned===expected;
    this.issued=undefined;
    const {ref,reason}=this.session;
    const id=this.k.expect({scope:'universe',subject:host,relation:'restores-public-view',
      object:'prior public state',when:{reason},alternative:'partial restoration or different continuation'});
    this.k.justify(id,match,{ref:b.o.observation_ref,before:source,kind:'checked-restoration',origin:ref});
    if(!match){
      this.restored=undefined;
      this.disabled.add(host);
      // A failed Undo without a change may leave Reset as a remedy.
      if(actual===returned&&host==='undo'&&!this.disabled.has('reset'))return 'restore-mismatch';
      this.path=[];this.entry=undefined;this.session=undefined;this.branch=undefined;
      return 'restore-mismatch';
    }
    if(host==='reset')this.path=[];
    else this.path.pop();
    this.restored={id,host,ref:b.o.observation_ref,from:ref};
    if(host==='reset'||--this.session.back===0){
      this.session=undefined;
      this.branch=returned;
    }
    return 'restored';
  }
  // An explicit blocked continuation includes the witnessed transition and
  // a reason. Decreasing a heuristic or a counter is not such a witness.
  learn(before,command,next,outcome,assessment){
    if(this.issued||this.session)throw Error('Unexpected trial during recovery');
    if(next.o.levels_completed!==before.o.levels_completed)return;
    const state=publicState(before),ref=next.o.observation_ref;
    this.entry??=state;
    const op=key(command);
    const prior=this.tried.get(state)??new Map();
    prior.set(op,ref);this.tried.set(state,prior);
    this.path.push({before:state,op,ref});
    this.branch=undefined;
    const terminal=next.o.state==='GAME_OVER';
    if(!terminal&&(!assessment?.learned||!assessment?.blocked))return;
    // A reversible multi-step experiment can end in failure. Return
    // to its start, but attribute the loss only to the observed last
    // edge. A prefix can also belong to a successful strategy.
    const span=assessment?.learned&&assessment.blocked?assessment.back:undefined;
    const back=span??1;
    if(!Number.isInteger(back)||back<1||back>this.path.length)throw Error('Missing branch point');
    const cut=this.path.at(terminal?-1:-back);
    const reason=terminal?'lost':assessment.reason;
    if(!reason)throw Error('Restoration requires a causal reason');
    const block=this.bad.get(cut.before)??new Set();
    block.add(cut.op);this.bad.set(cut.before,block);
    const id=this.k.expect({scope:'experience/'+before.o.observation_ref,subject:cut.op,
      relation:'led-to-dead-end',object:reason,when:{back},alternative:'other phase or altered context'});
    const proof=this.k.justify(id,true,{ref,before:before.o.observation_ref,kind:'failed-branch',outcome});
    this.memo.add(proof);
    // Do not pay for rediscovering a rejected edge from a restored state.
    const pair=JSON.stringify([cut.before,cut.op]);
    if(this.paid.has(pair))return;
    this.paid.add(pair);
    this.session={ref,back,reason,repair:assessment?.repair};
  }
  avoid(b,command){
    return !!this.bad.get(publicState(b))?.has(key(command));
  }
  alternative(b){
    const here=publicState(b);
    if(here!==this.branch||!this.bad.has(here))return;
    const tried=this.tried.get(here);
    const fresh=b.inputs.filter(c=>!this.avoid(b,c)&&!tried?.has(key(c)));
    const next=fresh[0];
    return next&&{command:next,evidence:this.restored,excluded:this.bad.get(here).size};
  }
}
