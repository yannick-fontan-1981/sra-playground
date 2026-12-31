// Continuous public researcher. Its first question is which body
// responds. Subsequent needs are derived from its own displacements.
// Neither the discovery of an object nor that of a feasible arrangement
// is a credit. Only the public outcome can settle that claim.
import {at,unit,key,move,scan} from './scene.mjs';
import {MotionView,trackedOccupant} from './motion-view.mjs';
import {landmarks,roleMap,readDisplacement} from './role-bearer.mjs';
import {tiles} from './tiling.mjs';
import {ContactHistory} from './contact-history.mjs';
import {requestRestoration,keepTicket,reinstate} from './recover-arrangement.mjs';
import {MotionAccounts} from './motion-accounts.mjs';
import {rememberArrangement,rebindArrangement,inspectAnalogy} from './contact-analogy.mjs';
import {ContactIntentions} from './inferred-arrangements.mjs';
import {chooseExperiment,chooseProbe,discoveryBounds,trialKey} from './contact-opportunity.mjs';

const directions=menu=>menu.filter(move);
function locate(s,n,c,detector){
  return detector.recover(s,n,c,undefined,undefined,view=>{
    const occupant=trackedOccupant(tiles(n,view.d,view.phase),view.tracked.tag);
    if(!occupant||key(occupant.p)!==key(at(view.active.p,unit[c.d])))return;
    return {...landmarks(view,detector),ground:view.floor};
  });
}
function planEvidence(plan){
  const {contract,route,explore,meter}=plan;
  const {h,k,copies,id}=contract.group;
  return {need:'realize inferred arrangement',subject:id,h,k,count:copies,
    target:contract.target,steps:route.length,relay:contract.relay,
    assumptions:explore,decisive:contract.decisive,continued:!!plan.continued,
    projected:route[0].edge.state,meter};
}
export class ContactWorld{
  constructor(options={}){
    this.options=options;
    this.boundary();
  }
  boundary({host}={}){
    this.resume=host&&keepTicket(this,host);
    this.lesson=host?undefined:this.nextLesson;
    this.nextLesson=undefined;
    if(!this.resume)this.loan=undefined;
    this.returns=0;this.restored=new Set();this.opening=this.ticket=undefined;
    this.detector=new MotionView();this.history=new ContactHistory();
    this.accounts=new MotionAccounts();this.aims=new ContactIntentions(this.options);
    this.grounds=this.history.known;
    this.knownAt=new Set();this.denied=new Set();this.unavailable=new Set();this.tested=new Set();
    this.trials=new Map();this.seen=new Set();this.tests=0;this.samples=[];
    this.frame=this.pending=this.marks=this.previous=this.inquiry=undefined;
    this.taken=new Map();this.last=undefined;
  }
  consider(input){
    if(!this.options.inherit)return this.propose(input);
    this.recall=undefined;
    const proposal=this.propose(input);
    if(proposal&&this.recall)proposal.proof.recall=this.recall;
    return proposal;
  }
  propose({frame,menu,remaining}){
    if(!this.detector.menu)this.detector.eligible(menu);
    this.frame={frame,menu};this.inquiry=undefined;
    if(!this.detector.menu||!menu.some(move))return;
    const scene=scan(frame);this.frame.scene=scene;
    const resumed=reinstate(this,scene);
    if(resumed&&!resumed.match)this.loan=undefined;
    if(this.lesson){
      this.recall=rebindArrangement(this,scene,this.lesson);
      if(this.recall.accepted)this.loan=this.recall;
      this.lesson=undefined;
    }
    this.opening??=scene;
    this.ticket=undefined;
    const marks=this.marks;
    if(!marks){
      if(this.tests>=discoveryBounds.probes)return;
      return chooseProbe(menu,this.seen,this.last,this.trials);
    }
    const m=this.frame.map=roleMap(scene,marks);
    if(!m)return;
    const first=this.history.anticipate(m,marks,directions(menu)[0]);
    if(!first)return;
    const actor=m.at(first.trial.p);
    const read=this.accounts.anticipate(m,first.trial);
    const groups=read.map(x=>({group:this.accounts.subjects.find(u=>u.id===x.id),active:x.active}));
    const cycle=this.currentKey(m,actor);
    const avoid=this.taken.get(cycle);
    const intent=this.aims.consider(m,actor,groups,this.grounds,this.denied,menu,remaining,avoid);
    if(intent){
      this.inquiry=intent;
      return {command:{d:intent.route[0].command},proof:{...planEvidence(intent),...resumed&&{resumed}}};
    }
    const restore=requestRestoration(this,scene,menu,remaining,groups);
    if(restore)return restore;
    return chooseExperiment(m,actor,marks,menu,remaining,this);
  }
  currentKey(m,actor){
    const occupied=m.cells.filter(t=>!this.grounds.has(t.code));
    return key(actor.p)+'|'+occupied.map(t=>key(t.p)+'='+t.code).join('|');
  }
  commit({command}){
    const {d}=command;
    const {scene,map}=this.frame;
    this.previous=scene;this.ticket=undefined;
    const pending=this.pending={command,scene};
    if(!move(d)||!scene||!map)return;
    const {trial}=this.history.question(map,this.marks,d)??{};
    if(!trial)return;
    const questions=this.accounts.anticipate(map,trial);
    const intent=this.inquiry?.route[0].command===d?this.inquiry:undefined;
    const actor=map.at(trial.p);
    if(this.taken.size<128){
      const id=this.currentKey(map,actor);
      if(!this.taken.has(id))this.taken.set(id,new Set());
      this.taken.get(id).add(String(d));
    }
    Object.assign(pending,{trial,map,questions,intent});
    return {origin:trial.p,expect:trial.to,questions,arrangement:intent?.contract.id};
  }
  measure(m,q,trial,questions){
    const read=readDisplacement(trial,q);
    const r=this.history.receive(q);
    if(!r||!read)return;
    const report=this.accounts.receive(m,q,trial,questions);
    const target=m.at(trial.to),actor=m.at(trial.p);
    if(read.step){
      this.knownAt.add(key(trial.p));this.knownAt.add(key(trial.to));
      if(target&&!this.grounds.has(target.code))this.tested.add(key(trial.to));
      for(const b of report.born){
        const group=this.accounts.subjects.find(t=>t.id===b.id);
        const alternatives=this.aims.register(m,actor,group,this.grounds);
        if(alternatives)Object.assign(b,alternatives);
      }
      this.denied.delete(target?.code);
    }else if(read.still&&target){
      this.unavailable.add(trialKey(actor,trial.d));
      if(target.fragments.length===1&&!this.grounds.has(target.code))this.denied.add(target.code);
    }
    return {status:read.step?'moved':read.still?'stationary':'reassigned',report};
  }
  receive(packet){
    if(!this.options.inherit)return this.observe(packet);
    const prior=this.pending;
    if(packet.credit)this.nextLesson=rememberArrangement(this.marks,prior.intent,this.grounds);
    const reply=this.observe(packet);
    if(packet.credit){
      if(this.nextLesson)reply.stored=true;
      return reply;
    }
    const check=inspectAnalogy(this.loan,prior,reply);
    if(!check)return reply;
    const answered=check==='verified bearer'||check==='consistent displacement';
    const revoked=!answered&&!this.options.keepMismatch;
    if(revoked)this.dropLoan(prior,packet);
    if(revoked||answered)this.loan=undefined;
    return {...reply,analogy:{check,revoked}};
  }
  // Drop provisional bindings only. Keep the paid budget, opening,
  // prior returns and search consumed by the proposal. The last sample
  // can be read again by the ordinary discovery process.
  dropLoan(prior,packet){
    const remaining=this.aims.remaining;
    this.aims=new ContactIntentions(this.options);this.aims.remaining=remaining;
    this.history=new ContactHistory();this.grounds=this.history.known;
    this.accounts=new MotionAccounts();this.marks=this.ticket=undefined;
    this.knownAt.clear();this.tested.clear();this.unavailable.clear();this.denied.clear();
    this.taken.clear();
    const d=prior.command.d;
    if(move(d)&&prior.scene){
      this.tests++;this.trials.set(d,(this.trials.get(d)??0)+1);
      const n=scan(packet.frame);
      this.last=d;this.samples=[{s:prior.scene,n,d}];
      this.marks=locate(prior.scene,n,prior.command,this.detector);
    }
  }
  observe({credit,frame}){
    const {scene,command:c,map,trial,questions,intent}=this.pending;
    this.pending=this.frame=this.inquiry=undefined;
    if(credit)return {status:'credit',...intent&&{outcome:this.aims.close(undefined,undefined,intent,true)}};
    if(!scene||!move(c.d)){
      this.history.interrupt();this.aims.active=undefined;
      this.samples=[];
      return;
    }
    const n=scan(frame);
    if(!this.marks){
      this.tests++;
      this.trials.set(c.d,(this.trials.get(c.d)??0)+1);
      if(!scene.rows.some((r,i)=>r.some((v,j)=>v!==n.rows[i]?.[j])))this.seen.add(c.d);
      else this.seen.clear();
      this.last=c.d;
      this.samples.push({s:scene,n,d:c.d});
      if(this.samples.length>discoveryBounds.probes)this.samples.shift();
      const marks=locate(scene,n,c,this.detector);
      if(!marks)return {status:'unresolved'};
      this.marks=marks;
      const reports=[];
      // Re-read only the past, with the newly formed spatial frame.
      // These are retrospective discoveries, never advance forecasts.
      for(const a of this.samples){
        const m=roleMap(a.s,marks),q=roleMap(a.n,marks);
        if(!m||!q){this.history.interrupt();continue}
        const trial=this.history.question(m,marks,a.d)?.trial;
        if(trial){
          const reply=this.measure(m,q,trial,this.accounts.anticipate(m,trial));
          if(reply)reports.push(reply);
        }
      }
      this.samples=[];
      return {status:'grounded',stride:marks.d,reviews:reports};
    }
    const q=roleMap(n,this.marks);
    if(!q||!trial){this.history.interrupt();this.aims.active=undefined;return}
    const result=this.measure(map,q,trial,questions);
    const actor=this.history.previous&&q.at(this.history.previous);
    const outcome=this.aims.close(q,actor,intent,false);
    if(!intent)this.aims.active=undefined;
    return {result,outcome};
  }
}
export const createContactReader=options=>new ContactWorld(options);
