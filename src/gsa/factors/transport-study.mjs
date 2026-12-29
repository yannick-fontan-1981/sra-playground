// A demonstration may be a configuration to reconstruct. The current
// transition must preserve the material. The common allocator searches
// over measured permutations and their explicitly hypothetical images.
import {fieldsInMotion,tools,readField,stillGoal} from './transport-grids.mjs';
import {projectControls} from './action-transport.mjs';
import {positions,arrange} from './allocation.mjs';
import {displace,same} from './permutation.mjs';
import {opKey} from './effects.mjs';
import {contrastedProbe} from './contrast-supports.mjs';
import {KnowledgeBranches} from './knowledge-branches.mjs';
export const transportCounts=()=>Object.fromEntries(
  'opened observed candidates charts anchored portraits grouped axes changed declined contradictory applicable projected consistent denied unresolved offered predictions refusals linked planned expanded proposed selected tested matched mistaken ended credited advanced disputed unknown rejected reconsidered avoided distinct sampled confirmed disproved'.split(' ').map(k=>[k,0]));
const id=xs=>xs.join();
const trace=(goal,op)=>['pair','C02',goal.name,'conserved',op.form];
const disagree=(a,b)=>a.reduce((count,x,i)=>count+Number(x!==b[i]),0);
const known=goal=>goal.name==='portrait'||goal.name==='axes';

export function transportPlan(values,goal,actions,left,avoid,limit=4000){
  const n=values.length;
  if(!left||same(values,goal.target))return;
  const roles=[...new Set(values)].map(value=>({value}));
  const current=positions(values,roles),target=positions(goal.target,roles);
  if(current.some((v,i)=>v.length!==target[i].length))return;
  // An action can repair at most as many occupied sites as it moves.
  const span=Math.max(1,...actions.map(t=>t.p.filter((k,i)=>k!==i).length));
  const quote=state=>{
    let errors=0;
    for(const [j,group]of state.entries())for(const i of group)if(!target[j].includes(i))errors++;
    return {bound:Math.ceil(errors/span)};
  };
  if(n>48||quote(current).bound>left)return;
  const answer=arrange(current,actions,target,left,avoid,limit,1,undefined,{quote});
  if(!answer)return;
  const path=answer.path.map(t=>t.command);
  const next=displace(values,path[0].p);
  return {goal,path,next,expanded:answer.expanded};
}

export class TransportStudy{
  constructor({contrast=false}={}){
    this.contrast=contrast;
    this.counts=transportCounts();this.tree=new KnowledgeBranches();
    this.boundary();
  }
  boundary(){
    this.live=undefined;this.menu=[];this.errors=0;this.visits=new Map();
  }
  effect(n,trial){
    if(!n||!trial)return;
    const result=readField(n,trial.field);
    return result&&(trial.query?!same(result,trial.before):same(result,trial.next));
  }
  propose(s,menu,left){
    const r=this.counts;this.menu=menu;r.opened++;
    const a=this.live;
    if(!a||this.errors>3||left<1)return;
    const {values,field,controls,history,targets}=a;
    const now=readField(s,field);
    if(!now||!same(values,now)){this.live=undefined;return}
    const goals=targets.filter(t=>!a.excluded.has(id(t.target))&&stillGoal(s,field,t));
    if(!goals.length)return;
    const done=goals.find(t=>same(values,t.target));
    if(done&&menu.includes(5)&&known(done)&&!a.tried.has(id(values)+'!')){
      r.proposed++;
      return {command:{d:5},proof:{law:'transport',phase:'confirmation',objective:done.name},
        utility:2.5,goal:done,field,next:values,suffix:1,terminal:true};
    }
    const {actions,tests}=projectControls(field.points,controls,history,values,r,this.transfer);
    const permits=t=>menu.includes(t.command.d);
    const alternatives=actions.filter(permits);
    const visited=this.visits.get(id(values));
    const avoid=op=>visited?.has(op.id);
    if(!alternatives.length&&!tests.length&&!goals.some(known))return;
    r.applicable++;
    let choice;
    for(const goal of goals){
      const ledger=alternatives.filter(op=>!this.tree.echo(trace(goal,op))?.veto);
      const route=transportPlan(values,goal,ledger,left,avoid);
      r.planned++;
      if(!route)continue;
      r.expanded+=route.expanded;
      const {path,next}=route,op=path[0],cost=path.length;
      const transfer=path.filter(t=>!t.measured).length;
      const bias=this.tree.rank(this.tree.echo(trace(goal,op)));
      const utility=1.1+goal.strength+.25*Math.min(history.length,4)+bias*.4-
        .3*transfer/cost-1.1*cost/(left+1);
      if(choice&&choice.utility>=utility)continue;
      choice={command:op.command,goal,op,field,next,utility,suffix:cost,terminal:cost===1,
        proof:{law:'transport',phase:'projection',basis:op.form,objective:goal.name,transferred:transfer,
          alternatives:actions.length,studied:history.length,cost,errors:disagree(values,goal.target),
          evidence:trace(goal,op),forecast:op.measured?'measured':'inherited'}};
    }
    if(choice){
      r.proposed++;r.linked+=Number(!choice.op.measured);
      r.predictions++;return choice;
    }
    // Allow a bounded test of a disagreement only with a visible
    // external objective. Treat a compatible answer as information.
    const target=goals.find(known);
    if(!target||a.tests>=Math.min(12,controls.length))return;
    const test=tests.filter(t=>permits(t)&&!visited?.has(opKey(t.command)))
      .sort((x,y)=>y.images-x.images)[0];
    if(!test||left<3){
      // Even if no new action has a transferable effect, a visible
      // discrepancy can motivate testing a fresh site or instrument.
      const errors=field.points.filter((_,i)=>values[i]!==target.target[i]);
      if(!errors.length)return;
      const distance=t=>Math.min(...errors.map(p=>Math.abs(p[0]-t.anchor[0])+Math.abs(p[1]-t.anchor[1])));
      const unknown=controls.filter((t,i)=>permits(t)&&!history.some(z=>z.variable===i)&&
        !visited?.has(opKey(t.command))).sort((a,b)=>distance(a)-distance(b));
      if(!unknown.length)return;
      r.offered++;
      if(this.contrast){
        const byCommand=new Map(alternatives.map(op=>[op.id,op]));
        const different=contrastedProbe(unknown,t=>byCommand.get(opKey(t.command))?.p,
          history.map(t=>controls[t.variable]));
        if(different){
          r.reconsidered++;r.avoided+=different.skipped;r.distinct+=different.distinct;
          const next=displace(values,different.after);
          return {command:different.choice.command,field,next,contrast:true,utility:1.1,
            proof:{law:'transport',phase:'probe',objective:target.name,errors:errors.length,
              skipped:different.skipped,measured:different.measured,distinct:different.distinct}};
        }
      }
      return {command:unknown[0].command,field,query:true,before:values,utility:1.1,
        proof:{law:'transport',phase:'probe',objective:target.name,errors:errors.length,
          unmeasured:unknown.length}};
    }
    const {command,choices}=test;
    const next=displace(values,choices[0].p);
    r.offered++;
    return {command,next,field,images:choices.map(t=>displace(values,t.p)),utility:1.2,
      proof:{law:'transport',phase:'probe',rivals:choices.length,observations:test.images}};
  }
  observe(s,n,c,credit,t){
    const r=this.counts;
    if(t)r.selected++;
    if(credit){
      if(t){
        r.credited++;
        if(t.op)this.tree.record(trace(t.goal,t.op),'completion',1,0);
      }
      this.boundary();return {ok:true};
    }
    if(!n){this.live=undefined;return}
    r.observed++;
    if(this.errors>3)return;
    if(!this.live){
      const found=fieldsInMotion(s,n);
      r.candidates+=found.length;
      if(!found.length)return;
      const {field,before,after,targets}=found.sort((a,b)=>b.targets[0].strength-a.targets[0].strength)[0];
      const scales=targets.flatMap(t=>t.reference??[]);
      const controls=tools(s,field,c,this.menu,scales);
      const variable=controls.findIndex(t=>opKey(c)===opKey(t.command));
      if(variable<0||targets.some(t=>same(t.target,after)))return;
      r.charts++;r.anchored+=controls.length;
      for(const g of targets)r[g.name==='group'?'grouped':g.name==='axes'?'axes':'portraits']++;
      this.live={field,controls,targets,values:after,excluded:new Set(),tried:new Set(),tests:0,
        history:[{before,after,variable}]};
      this.visits=new Map([[id(before),new Set([opKey(c)])]]);
      return;
    }
    const a=this.live,before=readField(s,a.field),after=readField(n,a.field);
    const variable=a.controls.findIndex(t=>opKey(t.command)===opKey(c));
    const usable=before&&after&&same(before,a.values)&&
      same(before.slice().sort(),after.slice().sort());
    if(!usable||variable<0&&!same(before,after)){
      r.declined++;this.live=undefined;this.errors++;
      if(t)r.unknown++;
      return {ok:false};
    }
    if(!this.visits.has(id(before)))this.visits.set(id(before),new Set());
    this.visits.get(id(before)).add(opKey(c));
    if(t?.images||t?.query||t?.contrast)a.tests++;
    if(t?.proof.phase==='confirmation')a.tried.add(id(before)+'!');
    if(variable>=0){
      const repeated=a.history.find(p=>p.variable===variable&&same(before,p.before));
      if(repeated&&!same(after,repeated.after)){
        r.contradictory++;this.live=undefined;this.errors++;return {ok:false};
      }
      if(!repeated)a.history.push({variable,before,after});
      if(a.history.length>28)a.history.shift();
      r.changed+=Number(!same(before,after));
    }
    a.values=after;
    for(const goal of a.targets){
      if(!same(after,goal.target))continue;
      if(known(goal)&&this.menu.includes(5)&&!a.tried.has(id(after)+'!'))continue;
      a.excluded.add(id(after));r.rejected++;
    }
    if(!t)return;
    const ok=t.query?!same(after,before):same(after,t.next);
    r.tested++;r[ok?'matched':'mistaken']++;
    if(t.contrast){r.sampled++;r[ok?'confirmed':'disproved']++}
    if(t.images&&t.images.some(p=>same(p,after)))r.disputed++;
    if(t.terminal)r.ended++;
    if(!ok){
      r.refusals++;this.errors++;
    }else if(!t.terminal)r.advanced++;
    if(t.op)this.tree.record(trace(t.goal,t.op),'prediction',Number(ok),Number(!ok));
    return {ok,answer:ok?'confirmed':'contradicted'};
  }
}
