// A missing effect is a question for a particular participant. Project
// only the participants read by an operation. No earlier study supplies
// a scene, candidate plan, action label or success record to this one.
import {move} from './scene.mjs';
import {wins,identify} from './processes.mjs';
import {route} from './routes.mjs';
import {commonProbe,probeBounds} from './common-probe.mjs';
import {RoleDynamics,registration,publicOperation,commandOf,projection,codeOf} from './role-dynamics.mjs';

const fields='begun missed framed constructed ambiguous limited solved plans attempted tests projected predictions clear contrasts offered used approved selected approached asked read confirmed refused eliminated fixed reopened missing ended forgotten resumed broken observed foreign contributed tentative repeated goal onPlan';
export const coupledCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
export const effort=Object.freeze({search:60000,batch:12000,tests:12288,probes:12,walks:8});
const key=m=>JSON.stringify([identify(m.state),m.live.map(list=>list.map(codeOf)),
  m.g.conditions.map(c=>[c.plates,c.op,c.linked.map(t=>[t.i,t.reversed])])]);
const control=(menu,op)=>menu.includes(op<0?6:op);
const doubtful=m=>m.live.some(ops=>ops.length>1);
function choices(s,menu){
  const actions=menu.filter(d=>move(d)||d===5);
  if(menu.includes(6))for(const [i]of s.agents.entries())if(i!==s.turn)actions.push(-1-i);
  return actions;
}
function together(m,menu,avoid){
  return {
    identify,goal:s=>wins(m.g,s),
    actions:s=>choices(s,menu),
    allow:(s,d,path)=>!!path.length||!avoid?.has(d),
    *project(s,d){
      for(const op of move(d)?m.live[s.turn]:[{}])yield projection(m.g,s,d,op);
    }
  };
}

// Try representatives lazily. All surviving explanations will still
// be checked before committing the first uncertain operation.
function* alternatives(live){
  const n=Math.max(...live.map(list=>list.length));
  for(let j=0;j<n;j++)yield live.map(list=>list[j%list.length]);
}
const planned=(forecast)=>forecast.indices.map(i=>forecast.projections[i].state);
const agreed=states=>states.every(s=>identify(s)===identify(states[0]));
const possible=(forecast,state)=>planned(forecast).some(s=>identify(s)===identify(state));

export class CoupledOperations{
  constructor(counts=coupledCounts(),options={}){
    this.stats=counts;this.options=options;this.boundary();
  }
  boundary(){
    this.seen=new Map();this.budget={...effort};
    this.begun=false;this.model=this.pending=this.plan=undefined;
  }
  start(g){
    this.begun=true;
    const t=this.stats;t.begun++;
    if(!g){t.missed++;return}
    const m=this.model=new RoleDynamics(g);
    t.framed++;
    t.constructed+=m.live.reduce((n,a)=>n+a.length,0);
    if(doubtful(m))t.ambiguous++;
  }
  resolve(menu,left,avoid){
    const m=this.model,t=this.stats,b=this.budget;
    if(doubtful(m)&&!this.options.noProbe&&b.tests>0&&b.probes>0){
      b.probes--;t.attempted++;
      const r=commonProbe(m.state,together(m,menu,avoid),{remaining:left,
        bounds:{...probeBounds,tests:Math.min(probeBounds.tests,b.tests)}});
      b.tests-=r.meter.tested;t.tests+=r.meter.tested;
      if(r.meter.limited)t.limited++;
      if(r.path){
        if(r.status==='test')t.plans++;else t.solved++;
        return {path:r.path,intent:r.status,uncertain:false};
      }
    }
    for(const rules of alternatives(m.live)){
      if(!b.search||!b.walks){t.limited++;break}
      b.walks--;
      const limit=Math.min(effort.batch,b.search);
      const r=route({...m.g},m.state,rules,left,{limit,avoid,menu,singlePass:true});
      b.search-=r.expanded;t.projected+=r.expanded;
      if(r.cut)t.limited++;
      if(!r.path?.length)continue;
      const uncertain=doubtful(m);
      if(uncertain)t.tentative++;else t.solved++;
      return {path:r.path.map(x=>x.command),intent:'plan',uncertain};
    }
  }
  propose(s,menu,left){
    if(!Number.isSafeInteger(left)||left<=0)return;
    if(!this.begun)this.start(registration(s,menu));
    const m=this.model,t=this.stats;
    if(!m||wins(m.g,m.state))return;
    const avoid=this.seen.get(key(m));
    if(this.plan&&(!control(menu,this.plan.path[0])||this.plan.path.length>left||avoid?.has(this.plan.path[0])))
      this.plan=undefined;
    const plan=this.plan??=this.resolve(menu,left,avoid);
    if(!plan)return;
    const op=plan.path[0];
    if(!control(menu,op)||avoid?.has(op)){t.repeated++;this.plan=undefined;return}
    const forecast=m.forecast(m.state,op);
    const states=planned(forecast);
    const common=agreed(states);
    const future=common?states[0]:undefined;
    const terminal=states.every(state=>wins(m.g,state));
    const phase=!common?'experiment':plan.intent==='test'?'approach':'projection';
    const command=commandOf(m.g,m.state,op);
    const proof={law:'coupled',phase,prior:false,remaining:plan.path.length,
      participants:m.live.length,role:m.state.turn,candidates:m.live.map(list=>list.length),
      operation:op,fields:forecast.local.different,uncertain:plan.uncertain};
    t.offered++;
    if(this.options.passive)return;
    const utility=phase==='projection'?3+Math.log2(1+plan.path.length)-(plan.uncertain?1:0):
      4+(forecast.local.separation??0);
    return {command,proof,terminal,utility,forecast,future,suffix:plan.path.length};
  }
  // Consume the command actually sent to the environment, even if a
  // different investigator chose it. Do this before seeing any return.
  prepare(c,ref){
    const m=this.model,t=this.stats;
    this.pending=undefined;
    if(!m)return;
    const op=publicOperation(m.g,m.state,c);
    if(op==null)return;
    const forecast=m.forecast(m.state,op);
    this.pending={c,forecast};
    t.predictions++;
    if(forecast.local.status==='contrast')t.contrasts++;else t.clear++;
    return {ref,op,role:m.state.turn,hypotheses:forecast.models.length,
      fields:forecast.local.different,alternatives:forecast.local.groups};
  }
  effect(n,trial){
    const m=this.model;
    const r=m?.read(n);
    return !!r&&possible(trial.forecast,r.state);
  }
  observe(s,n,c,credit,trial){
    const m=this.model,t=this.stats;
    if(!m)return;
    const pending=this.pending;
    this.pending=undefined;
    const forecast=pending?.forecast;
    const op=forecast?.op;
    const selected=!!trial&&op!=null&&op===trial.forecast.op;
    if(trial)t.used++;
    if(selected){
      t.selected++;
      if(trial.proof.phase==='experiment')t.asked++;
      if(trial.proof.phase==='approach')t.approached++;
    }
    if(credit){
      t.ended++;
      if(selected)t.goal++;
      if(selected&&trial.terminal)t.onPlan++;
      this.boundary();
      return {ok:true};
    }
    const read=m.read(n,pending?.c.p?s.rows:undefined);
    if(!read){t.missing++;this.model=this.plan=undefined;return {ok:false}}
    const role=m.state.turn,before=key(m);
    const result=m.receive(forecast,read);
    t.observed++;
    if(!selected)t.foreign++;
    if(result.explained)t.confirmed++;else t.refused++;
    if(result.tested)t.read++;
    if(result.status==='reopened')t.reopened++;
    else if(result.left<result.prior){
      t.eliminated+=result.prior-result.left;
      if(result.left===1)t.fixed++;
      if(!selected)t.contributed++;
    }
    if(this.options.forget&&move(op)){
      m.live[role]=forecast.models;
      t.forgotten++;
    }
    if(op!=null){
      if(!this.seen.has(before))this.seen.set(before,new Set());
      this.seen.get(before).add(op);
    }
    const accepted=!!selected&&result.explained&&!trial.terminal;
    if(accepted)t.approved++;
    const progress=accepted&&trial.future&&!result.revealed&&!result.revised&&result.status!=='reopened'
      &&this.plan?.path.length>1;
    if(progress){
      this.plan.path.shift();t.resumed++;
    }else{
      if(this.plan?.path.length>1)t.broken++;
      this.plan=undefined;
    }
    return {ok:accepted,roleTest:result.status,remaining:result.left};
  }
}
