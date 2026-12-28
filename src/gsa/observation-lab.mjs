import {detail,validDetail,refine,accepts} from './observation-focus.mjs';
import {CriterionLab} from './criterion-lab.mjs';
import {vocabulary,transversal} from './principle-lab.mjs';
import {applies} from './criterion-search.mjs';
import {sense,fields,stencil,read,search,predicts,benefit,verified} from './observation-space.mjs';
import {inverse} from './identity-inquiry.mjs';

const ref=s=>typeof s==='string'&&s.length>0&&s.length<=256;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function validView(view){
  return Array.isArray(view)&&view.length===stencil.length&&view.every(row=>row===null||
    Array.isArray(row)&&row.length===fields.length&&row.every(v=>v===null||typeof v==='boolean'));
}
function leg(steps,kind,source){
  if(!Array.isArray(steps)||![1,2].includes(steps.length)||steps[0].source!==source||
     steps.some(s=>!ref(s.source)||!/^ACTION[1-4]$/.test(s.command))||
     steps.length===2&&(steps[1].command!==inverse(steps[0].command)||steps[1].source===source||
        steps[0].status!==kind+'-testing')||
     ![kind+'-unverified',...(kind==='local'?['origin-changed']:[]),
         ...(steps.length===2?[kind==='local'?'local-response-supported':'follow-supported']:[])].includes(steps.at(-1).status))
    throw Error('incomplete public leg');
  return steps.map(({source,command,status})=>({source,command,status}));
}
const canonical=({source,facts,view,usual,alternative})=>{
  if(!ref(source)||!facts||Object.keys(facts).length!==vocabulary.length||
     vocabulary.some(k=>typeof facts[k]!=='boolean')||!validView(view))throw Error('invalid observation');
  const a=leg(usual,'local',source),b=leg(alternative,'follow',source);
  if([a[0].command,inverse(a[0].command)].includes(b[0].command))throw Error('confounded directions');
  return {source,facts:{...facts},view:structuredClone(view),usual:a,alternative:b};
};
export class ObservationLab {
  #parent;
  #events=[];
  #rule=[];
  #phase='collect';
  #wins=[];
  #checks=[];
  #confirmed=[];
  #blocked=false;
  #mode;
  #focus;
  #readings;
  #tests=[];
  #past=[];
  #measure;
  #mask;
  constructor(snapshot,{mode='live',measure,mask}={}){
    if(snapshot?.version!==1||!Array.isArray(snapshot.events)||snapshot.events.length>256||
      !['live','usual','alternative','trial','withdraw','probe'].includes(mode))throw Error('invalid observation journal');
    this.#parent=new CriterionLab(snapshot.criteria);
    if(this.#parent.state().phase!=='adopted')throw Error('unresolved criterion');
    for(const e of snapshot.events)if(!this.record(e).stored)throw Error('duplicate observation');
    this.#measure=measure;
    if(snapshot.focus){
      this.#install(snapshot.focus.readings);
      for(const batch of snapshot.focus.past??[]){
        for(const t of batch)this.confirm(t);
        if(!this.reconsider())throw Error('unjustified revision');
      }
      for(const t of snapshot.focus.tests)this.confirm(t);
    }
    this.#mode='live';
    if(snapshot.failure){
      const ticket=this.#ticket(snapshot.failure);
      if(!this.observe(ticket,{outcome:'failed',refs:snapshot.failure.refs}).stored)throw Error('unissued failure');
    }
    this.#mode=mode;
    this.#mask=mask;
  }
  checkpoint(){
    return structuredClone({version:1,criteria:this.#parent.checkpoint(),events:this.#events,
      ...(this.#focus?{focus:{readings:this.#readings,tests:this.#tests,...(this.#past.length?{past:this.#past}:{})}}:{}),
      ...(this.#blocked?{failure:this.#blocked}:{})});
  }
  #install(readings){
    this.#focus=refine(this.#events,this.audit().unresolved,readings);
    this.#readings=readings.map(({source,detail})=>({source,detail:structuredClone(detail)}));
  }
  async expand(revisit){
    const {unresolved}=this.audit();
    if(!unresolved.length||this.#focus||this.#blocked)return;
    const readings=[];
    for(const {source,view,facts} of this.#events){
      const row=await revisit(source,detail);
      if(row.source!==source||!same(view,row.view)||!same(facts,row.facts))throw Error('different public fork');
      readings.push({source,detail:row.detail});
    }
    this.#install(readings);
    return this.focus();
  }
  focus(){
    if(!this.#focus)return;
    const gains=this.#tests.filter(benefit).length;
    const losses=this.#tests.filter(e=>verified(e.usual)&&!verified(e.alternative)).length;
    const phase=this.#blocked||losses?'withdrawn':gains?'adopted':'shadow';
    return structuredClone({...this.#focus,phase,gains,losses});
  }
  confirm(input){
    const event=canonical(input);
    if(this.#blocked||!this.#focus||!validDetail(input.detail)||!applies(this.#parent.state().rule,event.facts)||
      !accepts(this.#focus.winner?.rule,event.view,input.detail)||this.#tests.length>=128||
      [...this.#events,...this.#past.flat(),...this.#tests].some(t=>t.source===event.source))throw Error('invalid confirmation');
    this.#tests.push({...event,detail:structuredClone(input.detail)});
    return this.focus().phase;
  }
  reconsider(){
    if(this.#blocked||this.focus()?.phase!=='withdrawn'||this.#past.length>=4)return;
    const tested=[...this.#past.flat(),...this.#tests];
    const revision=refine([...this.#events,...tested],this.audit().unresolved,[...this.#readings,...tested]);
    // The previously harmful activation must have disappeared. Every new
    // candidate must independently earn confirmation after this revision.
    if(!revision.winner)return;
    this.#past.push(this.#tests);
    this.#tests=[];
    this.#focus=revision;
    return this.focus();
  }
  audit(){return structuredClone(search(this.#events));}
  state(){
    return structuredClone({phase:this.#blocked?'withdrawn':this.#phase,rule:this.#rule,
      cases:this.#events.length,confirmed:this.#confirmed,wins:this.#wins,controls:this.#checks});
  }
  choose(menu){
    if(this.#blocked||this.#events.length>=256)return;
    const {candidates}=this.audit();
    const best=candidates[0];
    const ties=candidates.filter(c=>c.covered.length===best.covered.length&&c.rule.length===best.rule.length);
    const choices=[];
    for(const {source,view} of menu){
      if(!ref(source)||!validView(view)||this.#events.some(e=>e.source===source))continue;
      const votes=ties.filter(c=>predicts(c.rule,view)).length;
      const split=Math.min(votes,ties.length-votes);
      choices.push({source,split,votes,expected:predicts(this.#rule,view)});
    }
    return choices.sort((a,b)=>b.split-a.split||Number(b.expected)-Number(a.expected))[0];
  }
  record(input){
    const event=canonical(input);
    if(!applies(this.#parent.state().rule,event.facts))throw Error('outside principle domain');
    if(this.#focus||this.#blocked||this.#events.length>=256||this.#events.some(e=>e.source===event.source))
      return {stored:false};
    const {source,view}=event;
    const before=this.state(),expected=predicts(this.#rule,view);
    const gain=benefit(event),cost=verified(event.usual)&&!verified(event.alternative);
    this.#events.push(event);
    if(cost)this.#checks.push(source);
    const active=this.#rule.filter(lens=>predicts([lens],view));
    // A disjunction cannot confer confidence on an untested neighbour.
    if(gain&&active.length===1){
      this.#wins.push(source);
      if(!this.#confirmed.some(l=>same(l,active[0])))this.#confirmed.push(active[0]);
    }
    const next=search(this.#events).candidates[0]?.rule??[];
    const changed=!same(this.#rule,next);
    if(changed){
      this.#rule=structuredClone(next);
      this.#wins=[];
      this.#confirmed=[];
    }
    // A new lens starts in shadow. Only a prediction on another frame and
    // a demonstrated cost of substituting everywhere allow intervention.
    this.#phase=!next.length?'collect':this.#wins.length&&this.#checks.length?'adopted':'shadow';
    return {stored:true,expected,gain,cost,changed,before,after:this.state()};
  }
  #ticket({source,facts,view,detail:extra}){
    const prior=this.#parent.decide(source,facts);
    if(!applies(prior.rule,facts))return prior;
    const prediction=predicts(this.#rule,view);
    const focus=this.focus();
    const selected=focus?.winner?.rule,guard=selected?.guard;
    const targeted=focus&&validDetail(extra)&&accepts(selected,view,extra);
    const reading=selected&&extra?.[selected.cell]?.[selected.sample];
    const condition=guard&&view[guard.cell]?.[guard.field];
    const refined=targeted&&!this.#blocked&&(this.#mode==='probe'||this.#mode==='live'&&focus.phase==='adopted');
    const follow=refined||this.#mode==='alternative'||(this.#mode!=='withdraw'&&this.#mode!=='usual'&&
      !this.#blocked&&prediction&&(this.#mode==='trial'||
        this.#phase==='adopted'&&predicts(this.#confirmed,view)));
    const experiment=follow||this.#mode==='usual'||prior.experiment;
    const strategy=follow?'follow':experiment?'usual':'direct';
    const evidence=this.#rule.map(lens=>({lens:structuredClone(lens),actual:read(lens,view)}));
    return {...prior,experiment,strategy,view,...(extra?{detail:extra}:{}),
      observation:{phase:this.state().phase,evidence,prediction,
        ...(focus?{refinement:{targeted,reading,condition,phase:focus.phase,observation:focus.observation}}:{})},
      forecast:follow?'joint transport then retained pair':experiment?'independent round trip':'restore',
      plan:follow?['follow-contrast','follow-return']:experiment?[...transversal]:prior.plan};
  }
  inspect(source,facts,context){
    const view=sense(context);
    const extra=this.#focus?detail(context):this.#measure?.(context);
    if(this.#mask&&extra)extra[this.#mask.cell][this.#mask.sample]=null;
    return this.#ticket({source,facts,view,detail:extra});
  }
  observe(ticket,{outcome,refs}){
    if(ticket.strategy!=='follow'||outcome!=='failed'||this.#mode!=='live')
      return {stored:false};
    const {source,facts,view}=ticket;
    if(!ref(source)||!validView(view)||!Array.isArray(refs)||!refs.length||refs.length>2||!refs.every(ref)||
       !same(ticket,this.#ticket(ticket)))throw Error('invalid refutation');
    this.#blocked=structuredClone({source,facts,view,...(ticket.detail?{detail:ticket.detail}:{}),refs});
    return {stored:true,change:'withdraw',state:this.state()};
  }
}
