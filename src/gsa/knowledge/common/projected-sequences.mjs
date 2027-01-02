// A local convention may cross a change of scale in the same run.
// It carries neither the source grid nor a choice, score or trajectory.
import {sameCommand} from '../../factors/scene.mjs';
import {recover,sample,center} from './interrupted-dividers.mjs';
import {realize,fits} from './supported-patterns.mjs';
import {index,done,select,exposed} from './competing-completions.mjs';
import {generation} from './generation.mjs';

export function convention(){
  let prior,draft;
  return {
    boundary(revoked){prior=revoked?undefined:draft;draft=undefined},
    read:()=>prior,
    settle(x,cost){
      if(!x.projection?.finish||x.failed||!cost.assess(0,8+2*x.template.axes.length))return;
      draft=structuredClone(x.template);
      return {template:draft,completed:x.marks.length,reused:!x.fresh};
    }
  };
}
function missing(x){
  return x.marks.flatMap((s,i)=>done(x.goals,s,1)?[]:[i]);
}
export function perceive(s,menu,g,book,options={}){
  if(!menu.includes(6))return;
  const prior=book?.read();
  const fields=recover(s,g);
  if(!fields||fields.length<2&&!prior)return;
  const values=sample(s,fields,g);
  if(!values)return;
  const x=realize(fields[0],values,g,prior,options);
  if(!x)return;
  const graph=index(x.goals,x.marks[0].length,g);
  if(!graph)return;
  const readings=x.marks.map(()=>0);
  const witnesses=fields.map(p=>center(p,0));
  return {...x,graph,fields,mode:'patterns',
    features:['exposed-in-order','repeated-groups','comparable-extents',
      x.fresh?'parallel-examples':'confirmed-before'],
    report:{relation:'registration',readings,requirements:readings.map(()=>1),witnesses,maintain:false}};
}

function snapshot(x,s,g){
  const values=sample(s,x.fields,g);
  if(!values||!g.spend('comparisons',values.length*values[0].length*3))return;
  const {person,empty,other}=x.template;
  if(!values.every(row=>row.every(v=>v===empty||v===person||v===other)))return;
  if(!fits(x.parts,values,empty))return;
  return values.map(row=>row.map(v=>v===empty?0:v===person?1:-1));
}
const same=(a,b)=>a?.length===b.length&&b.every((v,i)=>v.every((c,j)=>a[i][j]===c));
export function reanchor(x,s,menu,cost){
  const g=generation(cost,'check-patterns');
  if(!x.failed&&(!menu.includes(6)||!same(snapshot(x,s,g),x.marks)))x.failed='unexplained-pattern-change';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

export function construct(x,r,{remaining,cost},allows,g,options,why){
  if(x.failed||cost.available<3){why.stop=x.failed??'insufficient-comparison';return}
  if(!g.spend('comparisons',x.marks.length*x.goals.length*x.size))return;
  const scopes=missing(x);
  if(!scopes.length)return;
  const focus=options.laterExample?scopes.at(-1):scopes[0];
  const board=x.marks[focus];
  const solo=options.singleParticipant||!allows('reciprocity','common');
  const q=select(x.graph,x.parts,board,cost,remaining,{...options,solo});
  why.ground={template:x.template,extracted:x.fresh,size:x.size,
    clauses:x.goals.length,scopes,focus,solo};
  if(!q||!g.spend('formed',2*board.length+x.parts.length,1))return;
  const next=board.slice();
  next[q.site]=1;
  const complete=!!q.ready,finish=complete&&scopes.length===1;
  const alternatives=complete||solo?[]:exposed(x.parts,next);
  const expected={focus,site:q.site,complete,finish,alternatives,
    rule:complete?'fulfill':q.defense?'deny':q.local?'incidence':'explore'};
  why.planned={...expected,selection:q};
  const command={d:6,p:center(x.fields[focus],q.site)};
  // A joint commitment across independent groups has an explicit
  // unbranched prefix only when each proposed step completes a group.
  const steps=[command];
  if(complete&&!finish)for(const i of options.laterExample?scopes.toReversed():scopes){
    if(i===focus||steps.length>=remaining)continue;
    const task=select(x.graph,x.parts,x.marks[i],cost,remaining-steps.length,{local:true,solo});
    if(!task?.ready)break;
    steps.push({d:6,p:center(x.fields[i],task.site)});
  }
  // Without a completed pattern, a concurrent response changes the
  // available successors before the proposed pattern can finish.
  const inspect=alternatives.length&&remaining>1&&!options.noContrast;
  x.projection={command,expected,next,finish};
  why.preparedPrefix=steps.length;
  const shared=options.privateScope?[command]:steps;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:shared,earliest:shared.length,
    ...options.singleExposure&&{shared:1},
    ...inspect&&{measurement:{after:1,before:2,signal:'concurrent-addition',
      alternative:'unchanged-other',affects:[]}},
    basis:[{id:r.id,operation:'advance-supported-pattern',remaining:r.law.missing,expected}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['unsupported-choice','concurrent-completion'],terminal:finish,revalidated:!x.fresh};
}
export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(command,p.command)||!cost.assess(0,p.expected.alternatives.length+2))return;
  return {owned:true,command,view:{change:p.finish?'credit':'advance-supported-pattern',
    expected:p.expected,rival:'no-extension-or-independent-response'}};
}

export function reflect(x,before,after,t,cost){
  const p=x.projection,g=generation(cost,'verify-patterns');
  const actual=p&&!p.finish&&after&&snapshot(x,after,g);
  let reaction=null;
  function verify(){
    if(!actual)return false;
    const {focus,alternatives,complete}=p.expected;
    const compare=x.marks.slice();
    compare[focus]=p.next.slice();
    if(alternatives.length){
      const effects=alternatives.filter(i=>actual[focus][i]===-1);
      if(effects.length!==1)return false;
      reaction=effects[0];
      compare[focus][reaction]=-1;
    }
    if(!same(actual,compare))return false;
    if(!g.spend('comparisons',x.size*x.goals.length*2))return false;
    return done(x.goals,actual[focus],1)===complete&&!done(x.goals,actual[focus],-1);
  }
  if(!verify()){
    x.failed='unverified-pattern';
    return {status:after?'contradicted':'unmeasured',work:g.stats,stop:x.failed};
  }
  x.marks=actual;
  if(p.expected.complete)x.report.readings[p.expected.focus]=1;
  return {status:'confirmed',actual:{reaction,settled:p.expected.complete},work:g.stats};
}
