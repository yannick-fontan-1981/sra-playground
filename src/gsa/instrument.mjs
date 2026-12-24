// One observation can constrain an interface, its order of symbols and
// a geometry of destinations. A win tests the joint setting only. It does
// not certify each intermediate collision or every possible orientation.
import { SignMemory } from './sign-memory.mjs';
import { linkedControls } from './linked-controls.mjs';
import { anchors, bearing, orientedRoutes, steps, wrap } from './bearing-plans.mjs';
import { point, move, same } from './skill-geometry.mjs';

const equivalent=(a,b)=>a.action_ref===b.action_ref&&a.data?.x===b.data?.x&&a.data?.y===b.data?.y;
const match=(field,event,rows)=>{
  if(event.kind==='activate')return false;
  const next=field.read(rows);
  if(field.selected(rows)!==event.channel)return false;
  return next.every((t,i)=>i===event.channel&&event.kind==='turn'?
    (event.expected===null?t!==event.before[i]:t===event.expected):event.before[i]===t);
};
const key=items=>JSON.stringify(items);
const shortest=(model,cycle,current,selected)=>{
  const change=model.path.filter(e=>e.shifts);
  const first=change.find(e=>e.from===selected)??change[0];
  const goal=current.slice();
  for(const e of model.path)goal[e.from]=cycle[e.phase];
  return {goal,first:first?.from,price:model.cost};
};

export class Instrument {
  constructor(world){
    this.world=world;
    this.k=world.knowledge;
    this.options=world.options.instrument;
    this.calibrations=new Map();
    if(!this.options.local)for(const id of this.k.find('angular-anchor','universe')){
      const {subject,object}=this.k.meaning(id);
      if(this.k.status(id).state==='supported')
        this.calibrations.set(subject.alphabet,{id,bearing:object,token:subject.token});
    }
    this.boundary();
  }
  boundary(){
    this.stopped=false;
    this.pending=this.field=this.study=this.plan=undefined;
    this.rejected=new Set();
    if(this.options.local)this.calibrations.clear();
  }
  // The orientation is underdetermined after a single anchor. Retain
  // both senses and ask whether they predict different public commands.
  project(tokens,cycle,selected,left){
    const m=this.field;
    const learned=this.calibrations.get(m.shape);
    const prior=learned&&this.k.status(learned.id).state==='supported'?learned:undefined;
    const index=prior?cycle.indexOf(prior.token):-1;
    if(index<0&&m.nodes.length===1){
      const proposals=anchors(cycle,tokens[0]);
      const a=proposals.find(x=>x.cost+Number(!!x.shifts&&selected!==0)<=left&&
        !this.rejected.has(key([x.token])));
      if(!a)return;
      return {goal:[a.token],first:a.shifts?0:undefined,anchor:true,
        bearing:bearing(m.nodes[0],m.target),price:a.cost+Number(!!a.shifts&&selected!==0),
        examined:proposals.length,alternatives:proposals.length-1};
    }
    if(this.options.single&&m.nodes.length>1)return;
    const models=[];
    for(const sense of [1,-1]){
      if(index<0){
        // A cold start with several controls may still be solvable. Compare
        // arbitrary shifts of the same order instead of silently refusing.
        for(let i=0;i<cycle.length;i++)models.push({sense,offset:i/cycle.length,evidence:0});
        continue;
      }
      const offset=wrap(prior.bearing-sense*index/cycle.length,1);
      const id=this.k.expect({scope:'universe',relation:'bearing-order',
        subject:m.shape,object:sense,when:{calibration:prior.id},
        alternative:'conditional mapping or reverse order'});
      const status=this.k.status(id);
      models.push({sense,offset,id,evidence:status.yes-status.no});
    }
    const result=orientedRoutes(m,cycle,tokens,selected,models);
    if(!result)return;
    const {examined,hypotheses}=result;
    const plans=result.routes.filter(r=>r.cost<=left&&
      !this.rejected.has(key(shortest(r,cycle,tokens,selected).goal)));
    plans.sort((a,b)=>b.model.evidence-a.model.evidence);
    const plan=plans[0];
    if(!plan)return;
    return {...shortest(plan,cycle,tokens,selected),path:plan.path,
      calibration:index>=0?prior.id:undefined,model:plan.model,examined,hypotheses,alternatives:plans.length-1};
  }
  propose(b){
    this.pending=undefined;
    if(this.stopped)return;
    const source=b.o.observation_ref;
    if(!this.field){
      const field=linkedControls(b.rows,b.o.available_action_refs,this.options.simultaneous);
      if(!field||!b.left){this.stopped=true;return}
      this.field=field;
      this.initial=field.read(b.rows);
      this.study=new SignMemory(this.k,this.options.local?this.world.scope:'universe');
    }
    const m=this.field,selected=m.selected(b.rows),tokens=m.read(b.rows);
    const c='actuator/'+m.shape;
    const known=this.study.read(tokens.map(token=>({c,tokens:[token]})));
    if(!known){this.stopped=true;return}
    const {unknown,cycles,prior}=known;
    let action,channel,kind,opening,forward,expected=null,cost=1;
    if(unknown!==undefined){
      if(this.options.fixed||b.left<2||this.plan){this.stopped=true;return}
      channel=unknown;
      forward=true;
    }else{
      const cycle=cycles.get(c);
      if(!this.plan){
        const plan=this.project(tokens,cycle,selected,b.left);
        if(!plan){this.stopped=true;return}
        const order=plan.goal.flatMap((v,i)=>v===tokens[i]?[]:[i]);
        order.sort((a,b)=>Number(b===selected)-Number(a===selected));
        this.plan={...plan,order,prior,origin:source,remaining:plan.price};
        opening={...plan,prior,period:cycle.length,origin:source,order};
      }
      channel=this.plan.order.find(i=>tokens[i]!==this.plan.goal[i]);
      cost=this.plan.remaining;
      if(channel!==undefined){
        const from=cycle.indexOf(tokens[channel]),to=cycle.indexOf(this.plan.goal[channel]);
        if(from<0||to<0){this.stopped=true;return}
        forward=steps(from,to,cycle.length)>0;
        expected=cycle[wrap(from+(forward?1:-1),cycle.length)];
      }
    }
    if(channel===undefined){
      kind='activate';
      action=point(m.point(m.source.x,m.source.y));
    }else if(selected!==channel){
      kind='select';
      const p=m.panels[channel];
      action=point(m.point(p.x,p.y));
      expected=tokens[channel];
    }else{
      kind='turn';
      action=move(forward?m.forward:m.backward);
    }
    if(cost<1||cost>b.left||!b.o.available_action_refs.includes(action.action_ref))return;
    const terminal=kind==='activate';
    if(terminal!==!!(this.plan&&cost===1))throw Error('Inconsistent remaining edits');
    const event=this.pending={source,command:action,kind,channel,c,forward,expected,before:tokens};
    const inference={method:'aligned-cycle',kind,from:source,channel,forward,expected,
      origin:this.plan?.origin,terminal,investigate:unknown!==undefined,opening,
      expectedRole:kind==='select'?m.nodes[channel]:undefined};
    return {command:action,rule:'align-controls',operations:[],cost,
      support:2+Number(!!this.plan)+Math.min(3,m.nodes.length),
      induction:{intent:{inference}},test:a=>match(m,event,a.rows)};
  }
  observe({before,after,trial,credit}){
    const q=this.pending;
    this.pending=undefined;
    const m=this.field;
    if(!q||!m||q.source!==trial.source)return;
    const ref=after.o.observation_ref;
    const used=equivalent(trial.action,q.command);
    const events=[];
    // Observing a peer advance a known control can teach the same symbol
    // order. A different intervention cannot validate our chosen plan.
    const active=m.selected(before.rows);
    const increment=trial.action.action_ref==='ACTION'+m.forward;
    if(!credit&&active!==undefined&&(increment||trial.action.action_ref==='ACTION'+m.backward)){
      const next=m.read(after.rows);
      if(m.selected(after.rows)===active&&next.every((v,i)=>i===active?v!==q.before[i]:v===q.before[i])){
        events.push(...this.study.record(q.c,[q.before[active]],[next[active]],increment,q.source,ref));
      }
    }
    if(!used){this.plan=undefined;return {used,events}}
    const terminal=q.kind==='activate';
    const matched=credit?terminal:match(m,q,after.rows);
    const proof=(id,ok,kind,extra={},premises=[])=>{
      const p=this.k.justify(id,ok,{kind,ref,source:q.source,...extra},premises);
      events.push({id,agrees:ok,proof:p});
    };
    if(q.kind==='select'&&!credit){
      const id=this.k.expect({scope:this.world.scope,relation:'selects',
        subject:m.panels[q.channel].cells[0],object:m.nodes[q.channel],
        when:{link:'visible'},alternative:'decoration or different endpoint'});
      proof(id,matched,'focus-change');
    }
    if(terminal){
      const plan=this.plan;
      const id=this.k.expect({scope:this.world.scope,subject:plan.goal,
        relation:'reaches',object:m.target,when:{source:m.source},
        alternative:'unmodelled obstacle or wrong orientation'});
      proof(id,credit,'setting-test');
      if(credit&&plan.anchor){
        const token=plan.goal[0];
        const base=this.k.expect({scope:this.options.local?this.world.scope:'universe',subject:{alphabet:m.shape,token},
          relation:'angular-anchor',object:plan.bearing,
          when:{condition:'single relay'},alternative:'unrelated optimum'});
        proof(base,true,'bearing-credit',{outcome:id},[id,...plan.prior]);
        this.calibrations.set(m.shape,{token,bearing:plan.bearing,id:base});
      }
      // A non-credit might have several causes. Only credit lends support
      // to a sense of rotation, and only if a non-collinear turn was used.
      if(credit&&plan.model?.id&&plan.calibration&&plan.hypotheses?.length>1&&plan.path.some(e=>{
        const v=bearing(m.nodes[e.from],m.nodes[e.to]??m.target);
        return Math.abs(Math.sin(2*Math.PI*(v-this.calibrations.get(m.shape).bearing)))>1e-6;
      }))proof(plan.model.id,true,'route-credit',{outcome:id,calibration:plan.calibration},[id,plan.calibration,...plan.prior]);
      if(!credit){
        this.rejected.add(key(plan.goal));
        this.stopped=!same(this.initial,m.read(after.rows));
      }
      this.plan=undefined;
    }else if(!matched){this.plan=undefined;this.stopped=true}
    else if(this.plan)this.plan.remaining--;
    return {used,matched,events};
  }
}
