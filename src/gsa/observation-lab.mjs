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
  constructor(snapshot,{mode='live'}={}){
    if(snapshot?.version!==1||!Array.isArray(snapshot.events)||snapshot.events.length>256||
      !['live','usual','alternative','trial','withdraw'].includes(mode))throw Error('invalid observation journal');
    this.#parent=new CriterionLab(snapshot.criteria);
    if(this.#parent.state().phase!=='adopted')throw Error('unresolved criterion');
    for(const e of snapshot.events)if(!this.record(e).stored)throw Error('duplicate observation');
    this.#mode='live';
    if(snapshot.failure){
      const ticket=this.#ticket(snapshot.failure);
      if(!this.observe(ticket,{outcome:'failed',refs:snapshot.failure.refs}).stored)throw Error('unissued failure');
    }
    this.#mode=mode;
  }
  checkpoint(){
    return structuredClone({version:1,criteria:this.#parent.checkpoint(),events:this.#events,
      ...(this.#blocked?{failure:this.#blocked}:{})});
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
    if(this.#blocked||this.#events.length>=256||this.#events.some(e=>e.source===event.source))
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
  #ticket({source,facts,view}){
    const prior=this.#parent.decide(source,facts);
    if(!applies(prior.rule,facts))return prior;
    const prediction=predicts(this.#rule,view);
    const follow=this.#mode==='alternative'||(this.#mode!=='withdraw'&&this.#mode!=='usual'&&
      !this.#blocked&&prediction&&(this.#mode==='trial'||
        this.#phase==='adopted'&&predicts(this.#confirmed,view)));
    const experiment=follow||this.#mode==='usual'||prior.experiment;
    const strategy=follow?'follow':experiment?'usual':'direct';
    const evidence=this.#rule.map(lens=>({lens:structuredClone(lens),actual:read(lens,view)}));
    return {...prior,experiment,strategy,view,observation:{phase:this.state().phase,evidence,prediction},
      forecast:follow?'joint transport then retained pair':experiment?'independent round trip':'restore',
      plan:follow?['follow-contrast','follow-return']:experiment?[...transversal]:prior.plan};
  }
  inspect(source,facts,context){
    return this.#ticket({source,facts,view:sense(context)});
  }
  observe(ticket,{outcome,refs}){
    if(ticket.strategy!=='follow'||outcome!=='failed'||this.#mode!=='live')
      return {stored:false};
    const {source,facts,view}=ticket;
    if(!ref(source)||!validView(view)||!Array.isArray(refs)||!refs.length||refs.length>2||!refs.every(ref)||
       !same(ticket,this.#ticket(ticket)))throw Error('invalid refutation');
    this.#blocked=structuredClone({source,facts,view,refs});
    return {stored:true,change:'withdraw',state:this.state()};
  }
}
