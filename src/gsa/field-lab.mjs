import { readField } from './compass.mjs';
import { mechanics, fieldKey, filled } from './coupling.mjs';
import { schedule } from './field-plan.mjs';
import { explainField, forecastField, evaluateField, updateField } from './field-study.mjs';

function location({g,axes,buttons}){
  return JSON.stringify([g.w,g.h,[...g.walls],g.goals,axes,buttons]);
}
function project(view,t){
  if(t>=5)return {action_ref:'ACTION6',data:view.buttons[t-5]};
  return {action_ref:'ACTION'+(t===4?5:view.axes[t])};
}
function same(a,b) {
  return a.action_ref===b.action_ref&&a.data?.x===b.data?.x&&a.data?.y===b.data?.y;
}
function receive(view,after){
  const next=readField(after.rows);
  if(!next)return {};
  const rearranged=location(view)!==location(next);
  return {actual:next.s,end:rearranged};
}

function informative(view,model,plan,left,controls){
  const {g,s}=view;
  const {law,proposed}=model;
  const effects=proposed.filter(x=>x.key==='effect'||x.key==='repel');
  if(!effects.length)return;
  // Seek a separating observation before the result is censored by a
  // possible credit. Accept a detour of at most one extra input and only
  // after simulating a way to recover the objective from the altered state.
  const info=f=>f.filled?0:f.contrasts.filter(q=>effects.some(e=>e.c===q.c&&e.key===q.key)).length;
  const original=info(forecastField(g,s,law,plan.actions[0]));
  const m=mechanics(g,law);
  let best;
  for(const t of controls){
    if(t===plan.actions[0]||t<5)continue;
    const f=forecastField(g,s,law,t);
    const gain=info(f)-original;
    if(gain<=0||best?.gain>=gain)continue;
    const follow=schedule(m,f.expected,Math.min(left-1,plan.actions.length),{limit:2500,controls});
    if(!follow?.actions?.length)continue;
    best={actions:[t,...follow.actions],frames:[f.expected,...follow.frames],
      gain,stats:plan.stats,probe:follow.stats,default:plan.actions[0]};
  }
  return best;
}

export class FieldLab {
  constructor(world){
    this.world=world;
    this.options=world.options;
    this.boundary();
  }
  boundary(){
    this.layout=null;
    this.pending=undefined;
    this.plan=undefined;
    this.stopped=false;
    this.rejected=new Map();
    this.attempts=0;
  }
  propose(b){
    if(this.stopped)return;
    const menu=b.o.available_action_refs;
    if(![1,2,3,4,6].every(i=>menu.includes('ACTION'+i)))return;
    const view=readField(b.rows);
    if(!view){
      this.stopped=true;
      return;
    }
    const {g,s}=view;
    const site=location(view),source=b.o.observation_ref;
    if(site!==this.layout){
      this.layout=site;
      this.plan=undefined;
      this.rejected.clear();
      this.attempts=0;
      this.scope=this.options.shortEvidence?('field/'+source):'universe';
    }
    const token=fieldKey(s);
    let plan=this.plan;
    let at=plan?.at??0;
    const fresh=!plan||plan.key!==token||at===plan.actions.length;
    if(fresh){
      if(this.attempts++>=5||filled(g,s)){this.stopped=true;return}
      const model=explainField(view,this.world.knowledge,this.scope,this.options.omitMotion);
      const m=mechanics(g,model.law);
      const controls=new Set();
      for(let i=0;i<5+view.buttons.length;i++)if(menu.includes(project(view,i).action_ref))controls.add(i);
      const base=schedule(m,s,b.left,{forbidden:this.rejected,controls});
      if(!base?.actions?.length){this.stopped=true;return}
      const probe=this.options.directPlan||this.attempts!==1?undefined:informative(view,model,base,b.left,controls);
      this.plan=plan={...(probe??base),at:0,key:token,model,origin:source};
      at=0;
    }
    const t=plan.actions[at],command=project(view,t);
    const f=forecastField(g,s,plan.model.law,t);
    if(fieldKey(f.expected)!==fieldKey(plan.frames[at])){
      this.plan=undefined;
      return this.propose(b);
    }
    this.pending={view,command,source,f,t};
    const inference={method:'coupled-field',from:source,origin:plan.origin,at,t,
      forecast:f,remaining:plan.actions.length-at,
      ...(fresh?{model:plan.model,projection:{axes:view.axes,buttons:view.buttons},
        field:{w:g.w,h:g.h,walls:[...g.walls],goals:g.goals},start:s,
        route:plan.actions,search:plan.stats,probe:plan.probe,
        information:plan.gain,baseline:plan.default,endpoint:plan.frames.at(-1)}:{})};
    return {command,cost:inference.remaining,rule:'coupled-field',operations:[],
      support:2+Math.min(5,s.p.length+plan.model.prior.length),
      induction:{intent:{inference}},
      test:after=>{
        const {actual,end}=receive(view,after);
        return evaluateField(actual,end)?.(f);
      }};
  }
  observe({trial,credit,after}){
    const q=this.pending;
    this.pending=undefined;
    if(!q||q.source!==trial.source)return;
    const used=same(q.command,trial.action);
    if(!used){this.plan=undefined;return {used}}
    const {actual,end}=credit?{end:true}:receive(q.view,after);
    const result=updateField(this.world.knowledge,this.scope,q.f,actual,end,q.source,after.o.observation_ref);
    if(!result?.matched){
      const token=fieldKey(q.view.s);
      if(!this.rejected.has(token))this.rejected.set(token,new Set());
      this.rejected.get(token).add(q.t);
    }
    if(end||!result?.matched)this.plan=undefined;
    else{
      this.plan.at++;
      this.plan.key=fieldKey(actual);
    }
    return {used,end,...result};
  }
}
