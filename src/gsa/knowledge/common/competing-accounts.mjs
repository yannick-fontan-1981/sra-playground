// A plausible cause for EVERY same-shaped mark, before the first test.
// Do not supply a direction, a chosen site or an order of interviewing.
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {images,identify} from '../../factors/processes.mjs';
import {candidates} from './latent-membership.mjs';
import {activeMark} from './membership-evidence.mjs';
import {describe} from './reachable.mjs';
import {generation} from './generation.mjs';

const mark=(t,g)=>t!==g.frame.bodies[0]&&t.center!==g.floor&&
  t.center!==t.corner&&t.axial===t.ends.length&&!t.enclosed;

// The same visual form can be either a source of control or an effect.
// A coincidence alone is insufficient: an account must have both a
// producing relation and an explanation for every remaining substrate.
export function accounts(m,extra,pairs,pay,options={}){
  const {conditions}=m.g;
  if(!pay(extra.length*(pairs.length+conditions.length+m.state.agents.length+1)))return;
  const linked=conditions.filter(c=>c.linked.length).flatMap(t=>t.plates);
  const derived=pairs.filter(t=>m.state.agents.includes(t.from)).map(t=>t.to);
  if(!linked.length||!derived.length)return false;
  return extra.every(i=>linked.includes(i)||derived.includes(i))&&
    extra.some(i=>linked.includes(i)&&!derived.includes(i))&&
    extra.some(i=>derived.includes(i)&&!linked.includes(i));
}
function form({m,extra}){
  const {agents}=m.state;
  return {agents:[...agents],unassigned:extra,
    linked:m.g.conditions.filter(c=>c.linked.length).map(c=>({at:c.plates,recipients:c.linked.map(t=>t.i)})),
    derived:images(m.g,m.state,true).filter(t=>agents.includes(t.from)&&extra.includes(t.to))};
}
export function discrimination(views,sites,from){
  return sites.flatMap(site=>{
    const recipients=views.map(t=>t.agents.includes(site)?site:from);
    return new Set(recipients).size<2?[]:[{site,recipients}];
  });
}
export function survivors(pairs,readings,n){
  const live=Array.from({length:n},(_,i)=>i);
  return live.filter(i=>readings.every(t=>{
    const p=pairs.find(q=>q.site===t.site);
    return !p||p.recipients[i]===t.active;
  }));
}

function examine(x,menu,cost,options){
  const {m}=x,{g,state}=m;
  if(m.version||!g.frame||!x.report.appearance?.pairs.length||
    !g.reflectors.length||!g.sites.length||g.sites.length!==state.agents.length||
    !menu.includes(6)||state.agents.length<2)return;
  const h=generation(cost,'competing-explanations');
  const stop=reason=>({trace:{status:reason,work:h.stats}});
  if(!h.spend('inspected',g.count*3))return stop('cut');
  const marks=g.cells.filter(t=>mark(t,g));
  if(marks.length<state.agents.length+1)return;
  const anchors=new Set(g.cells.filter(t=>!t.flat&&t.corner!==g.floor&&t.corner!==g.goal&&
    !g.reflectors.some(f=>f.i===t.i)).map(t=>t.corner));
  const palette=[...new Set(marks.map(t=>t.center).filter(k=>anchors.has(k)))];
  if(!palette.length)return;
  const slots=g.sites.map(i=>g.cells[i]);
  let combinations=1;
  for(let i=0;i<slots.length-1;i++)combinations*=((marks.length-i)/(i+1));
  if(Math.round(combinations)*palette.length+9>cost.available)return stop('population-bound');
  const before=cost.report().spent.edges;
  const rows=candidates(g,menu,cost,marks,slots,palette,RoleDynamics,
    (v,e,p,pay)=>accounts(v,e,p,pay,options));
  if(!rows)return stop('cut');
  if(!h.spend('comparisons',1+rows.length*(g.count+marks.length*state.agents.length+
    4*g.reflectors.length*Math.max(g.w,g.h))))return stop('cut');
  if(options.reverseAccounts)rows.reverse();
  const from=state.agents[state.turn],views=rows.map(form);
  const exposed=[...new Set(x.report.appearance.pairs.flat())];
  const tests=discrimination(views,exposed,from);
  const trace={status:tests.length?'contrasts':'indeterminate',marks:marks.map(t=>t.i),
    from,prior:state.agents.slice(),views,tests,work:h.stats,
    comparisons:cost.report().spent.edges-before};
  if(!tests.length)return {trace};
  return {trace,pending:{rows,tests,from,version:m.version,origin:g.base,views}};
}

export function compareCauses(options={}){
  const pending=new WeakMap();
  return function consider(x,scene,menu,cost){
    if(!x?.m||!x.report?.pool)return;
    const stored=pending.get(x);
    if(!stored){
      const attempt=examine(x,menu,cost,options);
      if(attempt?.pending)pending.set(x,attempt.pending);
      return attempt?.trace;
    }
    pending.delete(x);
    const {rows,tests,from,version}=stored;
    // Only a measured selection in the same context can decide this
    // question. Never infer non-membership from a missing observation.
    const readings=x.appearance?.readings?.filter(t=>t.from===from&&tests.some(q=>q.site===t.site));
    if(!readings?.length||x.m.version!==version+1||!menu.includes(6))
      return {status:'expired'};
    const h=generation(cost,'resolve-roles');
    const trace={readings,work:h.stats},end=status=>({...trace,status});
    if(!h.spend('comparisons',rows.length*tests.length*readings.length,1))return end('cut');
    const live=survivors(tests,readings,rows.length);
    trace.live=live;
    if(live.length!==1)return end(live.length?'underdetermined':'outside');
    const chosen=rows[live[0]].m,active=readings.at(-1).active;
    const turn=chosen.state.agents.indexOf(active);
    if(turn<0)return end('outside');
    const area=chosen.g.count;
    if(!h.spend('constraints',scene.w*scene.h+10*area,1))return end('cut');
    const response=chosen.read(scene);
    if(!activeMark(response,active)||
       identify(response.state)!==identify({...chosen.state,turn}))return end('unstable-reading');
    chosen.receive(undefined,response);
    chosen.surface=x.m.surface;
    const report=describe(chosen);
    if(!report)return end('unsupported');
    trace.before=x.m.state.agents.slice();trace.after=chosen.state.agents.slice();
    if(options.passive||options.unlinked||options.withholdAccount)return end('withheld');
    // No state, encounter or request derived from the old roster is
    // silently transferred to new identities.
    x.m=chosen;x.report=report;x.precedents=[];x.focus=undefined;
    x.encountered=new Set();
    report.pool.encountered=[];
    delete x.appearance;delete x.interruption;
    // A projection and a measured refusal explain a shape. They do not
    // demonstrate that its proposed producer is itself controllable.
    const open=stored.views[live[0]].derived.filter(p=>
      p.from!==active&&!readings.some(t=>t.site===p.from)&&
      readings.some(t=>t.site===p.to&&t.active===t.from));
    if(open.length&&!options.settledRole){
      const pairs=open.map(p=>[p.from,p.to].sort((a,b)=>a-b));
      const derivations=open.map(p=>({source:p.from,target:p.to,instrument:p.i}));
      trace.derivations=derivations;
      x.appearance={pairs,readings:readings.filter(t=>open.some(p=>p.to===t.site)),derivations};
      report.appearance=structuredClone(x.appearance);
    }
    return end('revised');
  };
}
