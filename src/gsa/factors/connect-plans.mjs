// Ask whether an earlier action has made another proposal more useful
// than the current choice. Use the identical menu for both readings.
import {PeerPreferences} from './peer-preferences.mjs';
import {recipientReader} from './recipient-effect.mjs';
import {decodeReceiver,factors,linear} from './recipient-model.mjs';
import {recentlyMoved} from './credited-relations.mjs';
import {opKey} from './effects.mjs';
import {sameCommand} from './scene.mjs';

const tags='decisions known offered filtered blocked protected cool pairs groups formerly unique repeated improved tied eligible emerging available selected checked visible silent immediate interrupted later continued laterCredit credit observed reset';
export const linkCounts=()=>Object.fromEntries(tags.split(' ').map(k=>[k,0]));
const eps=1e-9;
export function canReview(t){
  return !!t?.command&&!t.course&&!t.access&&!t.inference&&!t.agreement&&
    !t.continuationTest&&!t.accessChanges&&!t.reconcile?.issue&&
    (!t.route||Array.isArray(t.route)&&t.route.length<=1)&&Number.isFinite(t.utility);
}
export function linkChoice(main,options,{unchanged=false,any=false,previous=false}={}){
  const choices=[];
  for(const q of options){
    if(previous&&!q.was)continue;
    const price=Math.max(0,main.utility-q.utility);
    const after=q.score-main.score-price;
    const before=q.neutral-main.neutral-price;
    const gain=unchanged?before:after;
    if(gain<=eps)continue;
    const reversal=before<=eps&&after>eps;
    if(!unchanged&&!any&&!reversal)continue;
    choices.push({...q,price,gain,after,before,reversal});
  }
  choices.sort((a,b)=>b.gain-a.gain);
  if(!choices.length)return {};
  if(choices.length>1&&choices[0].gain<=choices[1].gain+eps)return {tied:true};
  return {best:choices[0]};
}
export class ConnectPlans{
  constructor({models,stats=linkCounts(),limit=32,apply=false,unchanged=false,any=false,previous=false,
    learn=false,continuous=false,transmit=false,tracking}={}){
    if(!Number.isSafeInteger(limit)||limit<1||limit>64)throw Error('Invalid candidate bound');
    this.model=decodeReceiver(models);
    if(learn)this.peer=new PeerPreferences({base:transmit?this.model:undefined,continuous,stats:tracking});
    this.stats=stats;this.limit=limit;this.apply=apply;this.scope={unchanged,any,previous};
  }
  clear(recovered=false){
    if(recovered)this.stats.reset++;
    this.prior=undefined;this.pending=undefined;this.last=undefined;this.motion=undefined;
    this.cool=false;this.follow=false;
  }
  decide(s,main,menu,actual,tried,protectedChoice=false){
    const m=this.stats;m.decisions++;
    const last=this.last;
    this.last=undefined;
    if(menu?.length){
      m.offered++;
      // Retain only commands in the local frame of this chooser.
      this.last=new Set(menu.filter(t=>t.command).map(t=>opKey(t.command)));
    }
    if(!this.prior)return;
    m.known++;
    if(this.cool){m.cool++;return}
    if(!menu?.length){m.blocked++;return}
    if(protectedChoice||!canReview(main)){m.protected++;return}
    const prior=this.prior;
    const c=actual(main.command,main);
    if(sameCommand(c,prior.a)){m.repeated++;return}
    const distinct=new Set([opKey(c),opKey(prior.a)]);
    const alternatives=[];
    for(const p of menu){
      if(!canReview(p)||tried(p.command))continue;
      const q=actual(p.command,p),key=opKey(q);
      if(distinct.has(key))continue;
      distinct.add(key);
      alternatives.push({p,q,was:last?.has(opKey(p.command))??false});
      if(alternatives.length>=this.limit)break;
    }
    if(!alternatives.length){m.filtered++;return}
    m.groups++;m.pairs+=alternatives.length;
    const read=recipientReader(prior.s,prior.a,s,prior.motion);
    const evaluate=({p,q,was})=>{
      const record=read(q);
      const observed=factors(record,'observed'),base=factors(record,'observed',true);
      const weights=this.peer?.weights()??this.model;
      const score=linear(weights,observed),neutral=linear(weights,base);
      const fixed=this.peer?{score:linear(this.model,observed),neutral:linear(this.model,base)}:undefined;
      return {plan:p,command:q,was,score,neutral,utility:p.utility,change:record.change,fixed};
    };
    const held=evaluate({p:main,q:c});
    const options=alternatives.map(evaluate);
    for(const t of options){
      if(t.was)m.formerly++;
      if(t.score>held.score+eps)m.improved++;
      if(t.change.length)m.available++;
    }
    const {best,tied}=linkChoice(held,options,this.scope);
    if(this.peer){
      const fixed=t=>({...t,...t.fixed});
      const other=linkChoice(fixed(held),options.map(fixed),this.scope);
      this.peer.comparison(other.best,best,!!best&&this.apply);
    }
    if(tied)m.tied++;
    if(!best)return;
    m.unique++;
    if(best.reversal)m.emerging++;
    if(best.was)m.eligible++;
    if(!this.apply)return;
    const proof={question:'did the previous action change which proposed operation can use its effect?',
      first:prior.a,held:c,proposed:best.command,alreadyOffered:best.was,
      ...this.peer&&{pastUpdates:this.peer.continuous?this.peer.stats.revisions:this.peer.committed,
        concurrent:this.peer.continuous},
      score:best.score,price:best.price,gain:best.gain,after:best.after,before:best.before,
      changes:best.change,competingChanges:held.change,compared:options.length};
    m.selected++;this.pending=proof;
    return {choice:best.plan,proof};
  }
  observe(s,c,n,credit,changed,menu){
    const m=this.stats;m.observed++;
    if(credit)m.credit++;
    if(this.follow){
      m.later++;
      if(changed)m.continued++;
      if(credit)m.laterCredit++;
    }
    this.follow=false;this.cool=false;
    const chosen=this.pending;this.pending=undefined;
    this.peer?.feedback(this.prior,s,c,menu,!!chosen&&sameCommand(c,chosen.proposed),credit);
    if(chosen){
      if(!sameCommand(c,chosen.proposed))m.interrupted++;
      else{
        m.checked++;
        if(changed)m.visible++;else m.silent++;
        if(credit)m.immediate++;
        this.cool=true;this.follow=!credit;
      }
    }
    if(!n||credit){this.clear();return}
    this.prior={s,a:c,motion:this.motion,menu};
    this.motion=recentlyMoved(s,c,n,this.motion);
  }
}
