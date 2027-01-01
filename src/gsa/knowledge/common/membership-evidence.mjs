// A shape match is not a membership fact. The only prospective channel
// contains unordered pairs of sites and the measured recipient of a
// past transfer at a site. No operation, ranking or programme crosses it.
import {copy,identify} from '../../factors/processes.mjs';
import {directAccount} from '../atlas/direct.mjs';
import {rivalWorld,demote,reassess} from '../atlas/membership-models.mjs';
import {describe} from './reachable.mjs';

function query(cost,name,inputs,source,edges){
  if(cost.available<3||!cost.assess(1,edges))return;
  return (cost.q??directAccount({limit:32})).ask(name,inputs,source).value;
}
const free=(s,p)=>!['agents','crates','mirrors','bridges','threats','covered'].some(k=>s[k]?.includes(p));
function pattern(cell){
  const lines=cell?.lines;
  if(!lines?.length||cell.tip||cell.rim===cell.center||!cell.source)return;
  const w=lines[0].length,h=lines.length;
  if(!w||w*h>256||lines.some(r=>r.length!==w))return;
  return {w,h,ink:[cell.rim,cell.center,...lines.flatMap(row=>Array.from(row))]};
}
export function resemblance(x,menu,cost,settings){
  const {g,state:s}=x.m;
  if(!menu.includes(6)||!g.cells[s.agents[s.turn]]?.tip||s.agents.length<2||s.agents.length>=8)return;
  const open=g.conditions.filter(c=>!c.linked.length&&c.plates.length===1).map(c=>c.plates[0]);
  if(!open.length||open.length>8||!cost.assess(0,g.conditions.length+s.agents.length+open.length))return;
  const marks=open.filter(p=>free(s,p)&&!g.tones.includes(g.cells[p]?.center));
  const members=s.agents.filter((_,j)=>j!==s.turn);
  if(!marks.length)return;
  const rows=[];
  for(const i of [...members,...marks]){
    const shape=pattern(g.cells[i]);
    if(shape)rows.push({i,...shape});
  }
  const pairs=[];
  for(const a of Map.groupBy(rows,t=>t.w+'/'+t.h).values()){
    if(!a.some(t=>members.includes(t.i))||!a.some(t=>marks.includes(t.i)))continue;
    const work=(a.length*a.length+a.length)*a[0].ink.length;
    const patterns=query(cost,'reasoning.analogy.agreement',
      {'reasoning.analogy.agreement#matrices':a.map(t=>t.ink)},'interchangeable-appearances',work);
    if(!patterns)return;
    for(const [u,v]of patterns){
      const i=a[u].i,j=a[v].i;
      if(members.includes(i)!==members.includes(j))pairs.push([i,j].sort((p,q)=>p-q));
    }
  }
  if(!pairs.length)return;
  pairs.sort(([a,b],[u,v])=>a-u||b-v);
  x.appearance={pairs,readings:[]};
  if(!settings.withoutAlias)x.report.appearance=structuredClone(x.appearance);
}

export function forecastMembership(x,command,cost,settings){
  const memory=x.report.appearance;
  if(!memory||command.d!==6||!command.p||settings.aliasOnly)return;
  const {m}=x,{g,state:s}=m;
  const sites=[...new Set(memory.pairs.flat())];
  const site=sites.find(i=>g.cells[i].source.every((n,j)=>n===command.p[j]));
  const from=s.agents[s.turn];
  if(site==null||site===from||memory.readings.some(t=>t.site===site))return;
  const known=s.agents.includes(site);
  const index=known?-1:g.conditions.findIndex(t=>t.plates.length===1&&t.plates[0]===site&&!t.linked.length);
  if(!known&&(index<0||!free(s,site)||s.agents.length>=8))return;
  if(!cost.assess(2,sites.length+(known?1:4*g.count)))return;
  const other=known?m:rivalWorld(m,{site,condition:index},g.cells);
  const turn=copy(other.state);
  turn.turn=turn.agents.indexOf(site);
  const view={change:'control-recipient',from,site,readings:[from,site],
    alternatives:[{active:from,population:s.agents.slice()},{active:site,population:turn.agents.slice()}]};
  return {test:true,view,other,before:identify(s),after:identify(turn)};
}

export function activeMark(reading,site){
  // Require an actual directional mark at the predicted recipient.
  // A position inferred by continuity alone cannot distinguish the roles.
  const tips=reading?.map?.cells?.filter(c=>c.tip);
  return tips?.length===1&&tips[0].i===site;
}
export function readControl(stationary,selected,from,site){
  // An absent or confounded indicator never proves that control stayed.
  if(!!stationary===!!selected)return;
  return stationary?from:site;
}
export function membershipChange(pairs,readings,actors){
  const joined=readings.filter(t=>t.active===t.site).map(t=>t.site);
  const refused=readings.filter(t=>t.active===t.from).map(t=>t.site);
  return [...new Set(pairs.flatMap(([i,j])=>[[i,j],[j,i]].flatMap(([p,q])=>
    refused.includes(p)&&joined.includes(q)&&actors.includes(p)&&actors.includes(q)?[p]:[])))];
}
export function readMembership(x,before,after,prediction,cost,menu,settings){
  const {view,other}=prediction,{site,from}=view,{m,appearance:memory}=x;
  const stop=reason=>({status:'unmeasured',stop:reason});
  const area=m.g.count;
  if(!cost.assess(1,area*(other===m?3:4)))return stop('control-observation-budget');
  const old=m.read(after,before.rows),added=other===m?old:other.read(after,before.rows);
  const stayed=activeMark(old,from)&&identify(old.state)===prediction.before;
  const moved=activeMark(added,site)&&identify(added.state)===prediction.after;
  const active=readControl(stayed,moved,from,site);
  if(active==null)return stop('unresolved-control');
  const rejected=query(cost,'evidence.counterexample',{
    'evidence.forecasts':view.readings.map(p=>[p]),'evidence.return':[active],'evidence.measured':[0]
  },'refute-membership',view.readings.length);
  if(!rejected||rejected.filter(i=>i<0).length!==1)return stop('unverified-control');
  const accepted=view.readings[rejected.indexOf(-1)];
  if(accepted!==active)return stop('inconsistent-control');
  const reading=active===site?added:old;
  const joined=active===site&&other!==m;
  let world=active===site?other:m,link;
  world.receive(undefined,reading);
  const readings=memory.readings.concat({site,from,active});
  const released=[],absent=membershipChange(memory.pairs,readings,world.state.agents);
  for(const p of absent){
    if(!cost.assess(1,4*area))return stop('membership-revision-budget');
    const revised=demote(world,p);
    if(revised&&!settings.keepClaimants){world=revised;released.push(p)}
  }
  if(released.length&&menu&&cost.assess(1,after.w*after.h+4*area)){
    const review=reassess(world,released,after,menu,reading.map?.cells);
    if(review&&!settings.withoutRebinding){world=review.model;link=review.evidence}
  }
  if(settings.noReclassification&&joined)return {...stop('withdrawn-reclassification'),site,active};
  const report=describe(world);
  if(!report)return stop('unrepresentable-control');
  if(world!==m){
    // Nothing indexed by a previous membership may justify the next step.
    world.version=Math.max(world.version,m.version+1);
    x.precedents=[];x.focus=undefined;
  }
  x.m=world;x.report=report;
  x.appearance={pairs:memory.pairs,readings};
  report.appearance=structuredClone(x.appearance);
  return {status:'confirmed',measured:true,active,site,from,prior:view.readings.length,left:1,
    membership:report.state.agents.slice(),actual:report.state,
    ...joined||released.length?{revision:'revised-membership',joined:joined?[site]:[],released,...link&&{link}}:{}};
}