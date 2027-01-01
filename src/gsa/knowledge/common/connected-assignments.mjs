// The effect of assigning a setting may extend to every adjacent site
// that currently carries the same value. A joint effect can save work.
// Conversely, joining two still incompatible duties can make a later
// correction impossible. Plan on roles witnessed at the original sites.
function partition(values,neighbors,joint){
  const sets=[],seen=new Set();
  for(let i=0;i<values.length;i++){
    if(seen.has(i))continue;
    const members=[i];seen.add(i);
    if(joint)for(const a of members)for(const b of neighbors[a])
      if(!seen.has(b)&&values[a]===values[b]){members.push(b);seen.add(b)}
    sets.push(members);
  }
  return sets;
}
function assign(values,group,v){
  const result=values.slice();
  for(const at of group)result[at]=v;
  return result;
}
function blocked(values,targets,neighbors,group,v){
  return group.some(a=>neighbors[a].some(b=>values[b]===v&&targets[b]!==targets[a]));
}
export function contract(values,targets,neighbors,joint=true){
  return partition(values,neighbors,joint).map(group=>({
    group,compatible:group.every(i=>targets[i]===targets[group[0]]),
    done:group.every(i=>values[i]===targets[i]),
    deny:joint&&blocked(values,targets,neighbors,group,targets[group[0]])
  }));
}
export function schedule({values,targets,neighbors,active,labels},cost,remaining,opts={}){
  const stats={expanded:0,tried:0,conflicts:0,joined:0,temporary:0,peak:0};
  const failure=reason=>({stats,reason});
  const n=values.length;
  if(!n||n!==targets.length||n!==neighbors.length||!Number.isSafeInteger(remaining)||
     remaining<1||!cost.budget.walks||!cost.budget.search||!cost.assess(1,n*4))
    return failure('route-limit');
  const palette=new Set(labels);
  if(values.some((v,i)=>v!==targets[i]&&!palette.has(targets[i])))return failure('no-available-setting');
  const edges=neighbors.reduce((v,a)=>v+a.length,0);
  const account=n=>cost.budget.edges-n>=64&&cost.assess(0,n);
  const plan=[],visited=new Set();
  let state=values.slice(),selected=active;
  const joint=!opts.disjoint;
  cost.budget.walks--;
  while(state.some((v,i)=>v!==targets[i])){
    if(plan.length>=remaining)return failure('command-limit');
    if(!cost.budget.search||!account(9*n+4*edges+labels.length))return failure('route-limit');
    stats.expanded++;cost.budget.search--;
    const key=state.join(',')+'/'+selected;
    if(visited.has(key))return failure('cycle');
    visited.add(key);
    const possible=contract(state,targets,neighbors,joint);
    if(possible.some(t=>!t.compatible))return failure('incompatible-union');
    const waiting=possible.filter(t=>!t.done),able=waiting.filter(t=>!t.deny);
    stats.peak=Math.max(stats.peak,waiting.length);
    stats.tried+=waiting.length;stats.conflicts+=waiting.length-able.length;
    // Settle an already selected, usable value. If there is no such
    // option, prefer a setting which resolves several open obligations.
    const gain=new Map();
    for(const {group}of able){
      const v=targets[group[0]];
      gain.set(v,(gain.get(v)??0)+group.length);
    }
    let goal,chosen,temporary=false;
    const collectEvidence=opts.combineTests&&!plan.length&&gain.size>1;
    for(const {group}of able){
      const target=targets[group[0]];
      if(collectEvidence&&target===selected)continue;
      if(!chosen||target===selected||gain.get(target)>gain.get(goal)){
        chosen=group;goal=target;
      }
      if(goal===selected)break;
    }
    const desired=opts.priority?.[stats.expanded-1];
    if(desired!=null){
      const group=able.find(t=>t.group.includes(desired))?.group;
      if(group){chosen=group;goal=targets[desired]}
    }
    if(!chosen&&!opts.noTemporary){
      // Break the impasse at a witness which actually obstructs a
      // different duty. Prefer releasing more constraints without placing
      // a new obstacle in the way of a prospective assignment.
      let best=-Infinity;
      for(const {group}of waiting){
        const adjacent=new Set(group.flatMap(i=>neighbors[i]));
        for(const i of group)adjacent.delete(i);
        if(!account(group.length+adjacent.size*3+1))return failure('route-limit');
        const frontier=[...adjacent].filter(i=>targets[i]!==targets[group[0]]);
        const freed=frontier.filter(i=>targets[i]===state[group[0]]).length;
        if(!freed)continue;
        for(const value of labels){
          if(!account(frontier.length*2+n+1))return failure('route-limit');
          if(value===state[group[0]]||frontier.some(i=>state[i]===value)||
            visited.has(assign(state,group,value).join(',')+'/'+value))continue;
          const added=frontier.filter(i=>targets[i]===value).length;
          const gain=(freed-added)*2+Number(value===selected);
          if(gain>best){goal=value;chosen=group;temporary=true;best=gain}
        }
      }
      if(temporary)stats.temporary++;
    }
    if(!chosen)return failure('no-separable-change');
    if(!account(2*n+chosen.length))return failure('route-limit');
    if(goal!==selected){
      selected=goal;plan.push({select:selected,expected:state});
    }
    state=assign(state,chosen,selected);
    stats.joined+=chosen.length-1;
    plan.push({apply:chosen[0],members:chosen,selected,expected:state,...temporary&&{temporary}});
    if(plan.length>remaining)return failure('command-limit');
  }
  return {stats,plan};
}

// Distinct scopes can agree on every isolated edit. Contrast them when
// a later command encounters two sites that now look like one.
export function projections({values,targets,neighbors},index,setting,laws,g){
  if(!g.spend('comparisons',values.length*(4+laws.length*2)+
    neighbors.reduce((n,l)=>n+l.length,0)))return;
  const block=partition(values,neighbors,true).find(t=>t.includes(index));
  if(!block)return;
  return laws.map(rule=>{
    const affected=rule==='individual'?[index]:rule==='connected'?block:
      block.filter(i=>i===index||targets[i]===setting);
    return {rule,affected,expected:assign(values,affected,setting)};
  });
}

// A single edit might create a situation in which the next productive
// application would distinguish several laws. Compare outcomes before
// selecting a prefix. The location and the order are bound here only.
// This is a probe, not a guarantee that joining will be reversible.
export function informativePrefix({values,targets,neighbors,active},laws,cost,g){
  if(laws.length<2||!cost.budget.investigations||!cost.budget.probes)return;
  const n=values.length;
  let best;
  const candidates=[],edges=neighbors.reduce((s,a)=>s+a.length,0);
  if(!g.spend('inspected',n+edges))return;
  for(const [i,v]of targets.entries()){
    if(v===values[i]||!neighbors[i].some(j=>values[j]===v))continue;
    if(!cost.budget.search||cost.available<7)return;
    if(!g.spend('links',4*n+2*edges,1))return;
    cost.budget.search--;
    const next=assign(values,[i],v);
    const changed=partition(next,neighbors,true).find(b=>b.includes(i));
    const effects=new Map();
    for(const j of changed)if(targets[j]!==v){
      const desired=targets[j],same=effects.get(desired)??[];
      same.push(j);effects.set(desired,same);
    }
    // Every application with the same required setting in this group
    // separates the same laws. Compare their sizes without a simulation
    // for every permutation. The actual projected memberships are checked
    // separately before any command can act as a test.
    for(const [setting,parts]of effects){
      if(!g.spend('comparisons',laws.length+parts.length+4))return;
      const possibility=laws.map(t=>t==='connected'?changed.length:t==='individual'?1:parts.length);
      const distinct=new Set(possibility).size;
      const risk=changed.length-parts.length;
      const prospect={first:i,second:parts[0],distinct,possibility,risk,
        common:parts.length,switches:1+Number(active!==v),setting};
      candidates.push(prospect);
      if(distinct<2)continue;
      if(!best||distinct>best.distinct||distinct===best.distinct&&(
        prospect.common>best.common||prospect.common===best.common&&(
          risk<best.risk||risk===best.risk&&prospect.switches<best.switches)))best=prospect;
    }
  }
  if(best)return {best,considered:candidates.length};
}
