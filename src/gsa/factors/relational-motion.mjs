// Pose tests, discriminate relative changes, compose the surviving
// mechanisms and compare each intermediate state before continuing.
import {unit,move} from './scene.mjs';
import {Connections} from './cohorts.mjs';
import {survey,skeleton} from './grounds.mjs';
import {terrain} from './terrain.mjs';
import {mechanisms} from './relativity.mjs';
import {transition,identify,wins,indexWorld,configure,compare} from './processes.mjs';
import {readOccupants,uncover,equal} from './disclosures.mjs';
import {distances,route} from './routes.mjs';

export function interpret(s,menu,roles,memory={}){
  const f=survey(s,roles,memory.d?memory:undefined);
  if(!f)return;
  const q=skeleton(f,roles,menu,memory);
  if(!q)return;
  return indexWorld(terrain(q));
}

const mechanics=s=>s.crates.concat(s.threats,s.mirrors);
function remember(g){
  const {m:{stride,phase},floor,tones,goal,ink,signal,border}=g;
  return {d:stride,phase,floor,tones,goal,cargo:ink,signal,border};
}
// Work in the local frame of the currently selected body. Another
// actor can itself be a passenger of this intervention.
const passengers=(s,j)=>mechanics(s).concat(s.agents.filter((_,i)=>i!==j),s.bridges);
function explained(g,s,d,n){
  if(!move(d)||s.turn!==n.turn)return;
  const old=s.agents[s.turn],now=n.agents[n.turn];
  const j=g.step[d][old],k=g.step[d][j],i=g.step[d%2?d+1:d-1][old];
  const before=passengers(s,s.turn),after=passengers(n,n.turn);
  const absent=p=>before.includes(p)&&!after.includes(p);
  const gained=p=>!before.includes(p)&&after.includes(p);
  if(g.range){
    const [x,y]=g.cells[old].p;
    for(const p of before){
      const [a,b]=g.cells[p].p,t=g.step[d][p];
      if(Math.max(Math.abs(a-x),Math.abs(b-y))<=g.range&&absent(p)&&gained(t))
        return {from:[1,0],to:[2,0],area:g.range};
    }
  }
  if(old===now)return;
  if(absent(now)&&gained(old))return {from:[1,0],to:[0,0]};
  if(now!==j)return;
  if(absent(i)&&gained(old))return {from:[-1,0],to:[0,0]};
  if(absent(j)){
    let v=k;
    while(v>=0&&before.includes(v))v=g.step[d][v];
    if(gained(v))return {from:[1,0],to:[2,0],...v!==k&&{chain:true}};
  }
}

function trial(g,s,choices,seen){
  const variants=[{},...choices];
  let best;
  for(let d=1;d<=4;d++){
    if(seen.has(d))continue;
    const outcomes=new Map();
    for(const op of variants){
      const z=transition(g,s,d,[op]);
      const k=identify(z??s);
      outcomes.set(k,(outcomes.get(k)??0)+1);
    }
    if(outcomes.size<=1)continue;
    const weight=1-[...outcomes.values()].reduce((a,b)=>a+(b/variants.length)**2,0);
    if(!best||weight>best.weight)best={d,weight};
  }
  return best;
}
function experiment(g,start,choices,seen){
  if(!choices.length)return;
  const queue=[{state:start}],visited=new Set([identify(start)]);
  for(const {state,first} of queue){
    const test=trial(g,state,choices,first?new Set():seen);
    if(test)return {...test,d:first??test.d};
    for(let d=1;d<=4;d++){
      if(!first&&seen.has(d))continue;
      const next=transition(g,state,d,[{}]);
      if(!next||visited.has(identify(next)))continue;
      visited.add(identify(next));queue.push({state:next,first:first??d});
    }
  }
}
function extend(contacts,radius){
  const forward=contacts.find(t=>t.translation&&t.axial&&t.from[0]>0);
  // Require evidence on both axes before extending an observed
  // translation from one contact to a visibly delineated region.
  if(!forward||!contacts.some(t=>t.translation&&!t.axial))return;
  return {...forward,area:radius};
}
function expose(g,s){
  const unknown=g.conditions.filter(c=>c.plates.length&&(!c.linked.length||c.op==='constant'));
  if(!unknown.length||!mechanics(s).length)return;
  const free=unknown.flatMap(c=>c.plates.filter(p=>!s.agents.includes(p)&&!mechanics(s).includes(p)));
  if(!free.length)return;
  const reach=distances(g,s.agents[s.turn],mechanics(s));
  const target=free.filter(p=>reach[p]>0).sort((p,q)=>reach[p]-reach[q])[0];
  if(target==null)return;
  let p=target,d;
  while(reach[p]>0){
    const z=unit.findIndex((v,k)=>k>0&&reach[g.step[k][p]]===reach[p]-1);
    if(z<0)return;
    p=g.step[z][p];d=z%2?z+1:z-1;
  }
  return d;
}
export class Relative{
  constructor(memory){
    const content=memory.find(t=>t.op==='relative');
    this.contacts=mechanisms(content?.contacts??[]);
    this.foreign=this.contacts.filter(t=>t.axial);
    this.roles=content?.roles;
    this.connections=new Connections(memory);
    this.confirmed=new Map();
    this.boundary();
  }
  boundary(){
    this.scene=this.path=undefined;this.started=false;this.seen=new Map();this.solutions=0;
    this.revised=0;this.budget=0;this.episodes=0;
  }
  setup(s,menu){
    if(this.started)return;
    this.started=true;
    if(!unit.slice(1).every((u,i)=>menu.includes(i+1)))return;
    const g=interpret(s,menu,this.roles,this.memory);
    if(!g)return;
    configure(g,g.base,this.connections.relation());
    this.scene=g;
    this.state=g.base;
  }
  propose(s,menu,left){
    this.setup(s,menu);
    const g=this.scene;
    if(!g||g.tones.length>1)return;
    const state=this.state,stamp=identify(state);
    if(!this.seen.has(stamp))this.seen.set(stamp,new Set());
    const seen=this.seen.get(stamp);
    const rules=g.tones.map(c=>this.confirmed.get(c));
    const lift=g.range&&!rules[0]&&extend(this.contacts,g.range);
    if(lift)rules[0]=lift;
    const origin=g.frame.view;
    let d,weight=0,expanded=0,phase;
    if(!rules[0]){
      const test=experiment(g,state,this.foreign,seen);
      if(!test)return;
      d=test.d;weight=test.weight;phase='contrast';
    }else{
      if(!this.path?.length){
        if(this.budget>700000)return;
        const guess=!g.range&&expose(g,state);
        if(guess&&!seen.has(guess)&&this.episodes<4&&!this.revised){
          d=guess;phase='unexplained';
        }else{
          const result=route(g,state,rules,left,{limit:450000,avoid:seen,investigate:!!g.range,menu});
          this.budget+=result.expanded;expanded=result.expanded;
          this.path=result.path;
          if(this.path?.length)this.solutions++;
          else{
            const hint=expose(g,state);
            if(!hint||seen.has(hint))return;
            d=hint;phase='unexplained';
          }
        }
      }
      if(this.path?.length){d=this.path[0].command;phase='projection'}
    }
    const future=phase==='projection'?this.path[0].edge.state:rules[0]&&transition(g,state,d,rules);
    const proof={law:'relative',phase,prior:phase==='contrast'||!!g.relation.sources||!!lift,weight,
      ...g.range&&{area:g.range,lift:!!lift},
      activation:g.relation,
      actor:origin.score,guards:origin.guards,
      roles:g.tones.length,targets:g.sites.length,carriers:state.crates.length,
      rules:rules.map(x=>x?[x.from,x.to]:null),visible:g.conditions.length,
      revised:this.revised,remaining:this.path?.length,expanded,
      before:state.agents,projection:future?.agents};
    const terminal=!!future&&wins(g,future);
    return {command:{d},proof,terminal,future,utility:future?3+Math.log2(1+(this.path?.length??1)):1+origin.score+weight};
  }
  effect(n,test){
    const r=readOccupants(this.scene,n);
    if(!r)return false;
    return test.future?equal(test.future,r.state):!equal(this.state,r.state);
  }
  observe(s,n,c,credit,test){
    const g=this.scene;
    if(!g)return;
    const old=this.state;
    this.seen.get(identify(old))?.add(c.d);
    this.episodes++;
    if(credit){
      this.memory=remember(g);
      return {ok:!!test?.terminal,credit};
    }
    const r=readOccupants(g,n);
    if(!r){this.scene=undefined;return {ok:false,registration:false}}
    const next=r.state;
    const rule=explained(g,old,c.d,next);
    let induced;
    if(rule&&!this.confirmed.has(g.tones[old.turn])){
      this.confirmed.set(g.tones[old.turn],mechanisms([rule])[0]);
      induced=[rule.from,rule.to];
    }
    compare(g,old,r,this.connections);
    const added=uncover(g,r);
    const relation=this.connections.relation();
    const changed=relation.op!==g.relation.op;
    configure(g,next,relation);
    this.revised+=added.length;
    const expected=test?.future;
    const ok=expected?equal(expected,next):!equal(old,next);
    this.state=next;
    if(!ok||added.length||changed||test?.proof.phase!=='projection')this.path=undefined;
    else this.path.shift();
    return {ok,induced,revealed:added,observed:next.agents};
  }
}
