// Explore independently controlled motion and conditional transmission
// together. A successful simulated contact does not establish its law.
import {move} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';

export function transmit(x,pair,d,rigid=false){
  const [a,b]=pair;
  if(!move(d))return;
  const t=x.next[a]?.[d];
  if(!(t>=0))return;
  const v=t===b||rigid?x.next[b]?.[d]:b;
  if(!(v>=0)||v===t)return;
  return [t,v];
}
const stamp=([a,b])=>a+'/'+b;
function receipt(state,last){
  const commands=[last];
  for(let n=state;n.parent;n=n.parent)commands.push(n.d);
  return commands.reverse();
}
function seek(x,start,menu,limit,g,cost,ledger,rigid){
  const b=cost.budget,dirs=menu.filter(move).sort((u,v)=>u-v);
  if(limit<=0||!dirs.length||!b.walks||!cost.open()){g.cut('unavailable');return}
  b.walks--;
  const root={state:start,depth:0},q=[root],known=new Set([stamp(start)]);
  let clipped=false;
  for(const n of q){
    if(n.depth>=limit){clipped=true;continue}
    if(!b.search){g.cut('search');return}
    ledger.expanded++;b.search--;
    for(const d of dirs){
      if(!g.spend('links',2+x.aims.length))return;
      const s=transmit(x,n.state,d,rigid);
      if(!s||known.has(stamp(s)))continue;
      if(x.aims.includes(s[1])){
        if(!g.spend('formed',n.depth+1,1))return;
        return {commands:receipt(n,d),to:s[1],reachable:known.size};
      }
      known.add(stamp(s));
      q.push({state:s,d,parent:n,depth:n.depth+1});
      g.held(known.size+q.length);
    }
  }
  return {exhausted:!clipped,reachable:known.size};
}

function recheck(x,menu,limit,g,rigid){
  const r=x.pending;
  if(!r?.commands.length||r.commands.length>limit||
    !g.spend('comparisons',r.commands.length*(menu.length+3)))return;
  let p=x.live;
  for(const d of r.commands){
    if(!menu.includes(d))return;
    p=transmit(x,p,d,rigid);
    if(!p)return;
  }
  if(p[1]===r.to&&x.aims.includes(r.to))return r;
}

export function decideTransfer(x,menu,remaining,cost,settings,ledger){
  const g=generation(cost,'joint-contact');
  ledger.formation=g.stats;
  ledger.before={roles:x.live.map(i=>x.points[i]),aims:x.aims.map(i=>x.points[i]),
    support:x.observation,tests:x.tests,matched:x.matched};
  const done=(stop)=>{ledger.stop=stop;return undefined};
  if(x.rejected||x.aims.includes(x.live[1]))return done('no-live-transfer');
  const rigid=!!settings.rigidMotion;
  let plan=!settings.noCache&&recheck(x,menu,remaining,g,rigid),restoring=false;
  if(plan)ledger.resumed=plan.commands.length;
  else{
    const r=seek(x,x.live,menu,remaining,g,cost,ledger,rigid);
    if(!r)return done('unfinished');
    ledger.present={states:r.reachable,exhausted:!!r.exhausted};
    plan=r;
    if(!plan.commands){
      if(!r.exhausted||settings.noReturn||x.tests||!menu.includes(7)||remaining<2)
        return done(r.exhausted?'unreachable':'unproved');
      // A public revision action is worth trying only if the previous
      // disposition has a feasible continuation with one fewer gesture.
      const prev=seek(x,x.initial,menu,remaining-1,g,cost,ledger,rigid);
      if(!prev?.commands)return done('no-better-state');
      ledger.beforeChange={states:prev.reachable,steps:prev.commands.length};
      restoring=true;plan=prev;
    }
  }
  if(g.stats.cuts.length)return done('unpaid');
  const d=restoring?7:plan.commands[0];
  const pair=restoring?x.initial:transmit(x,x.live,d,rigid);
  if(!pair)return done('unverified-link');
  const joint=!restoring&&x.live[1]!==pair[1];
  const observation=restoring?'recover-state':joint?'carry-through-contact':'move-separately';
  const probe=!x.established.includes(observation)||settings.billEvery;
  const inquiry=probe&&!x.established.includes(observation);
  if(probe&&(!cost.budget.probes||inquiry&&!cost.budget.investigations))return done('measurement-limit');
  const commands=restoring?[7,...plan.commands]:plan.commands;
  if(!g.spend('formed',commands.length+1,1))return done('unavailable');
  const next={commands:plan.commands.slice(Number(!restoring)),to:plan.to};
  ledger.projection={observation,commands,target:x.points[plan.to],
    before:x.live.map(i=>x.points[i]),after:pair.map(i=>x.points[i])};
  return {d,pair,commands,next,observation,probe:!!probe,inquiry:!!inquiry};
}
