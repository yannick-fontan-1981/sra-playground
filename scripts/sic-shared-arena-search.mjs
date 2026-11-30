/** Offline counterfactual search over a finite, bounded native game graph. */

const cell = ({x,y}) => y*20+x;
const positions = items => items.map(cell);
const same = (a,b) => cell(a)===cell(b);
const corePhases = ['pull','push','song','swap','reflect','piston','combat'];

function stateKey(state) {
  // Facing and failed only affect presentation in the two roster cores.
  // Mirror orientation, phase latches and the active role affect future actions.
  return JSON.stringify([state.active,state.heroes.map(hero=>cell(hero.at)),
    positions(state.stones),positions(state.monsters),positions(state.supports),
    state.mirrors.map(mirror=>[cell(mirror.at),mirror.facing]),state.gateClosed,state.platformActive]);
}

function commands(core,state,model) {
  const available=[{id:1},{id:2},{id:3},{id:4}];
  if(model.mirrors.length)available.push({id:5});
  state.heroes.forEach((hero,i)=>{
    if(i===state.active)return;
    const {x,y}=core.cellToPixel(hero.at);
    available.push({id:6,data:{x:x+1,y:y+1}});
  });
  return available;
}

export function transitionEffects(core,model,before,reply) {
  const after=reply.state, effects=new Set();
  for(const phase of reply.phases){
    if(corePhases.includes(phase.kind))effects.add(phase.kind);
    const actor=phase.before.heroes[phase.before.active];
    if(phase.moves.some(move=>move.actor==='hero'&&!same(move.from,actor.at)))effects.add('passive_hero');
    if(phase.moves.some(move=>move.actor==='support'))effects.add('move_support');
    if(phase.moves.some(move=>move.actor==='mirror'))effects.add('move_mirror');
    if(phase.after.supports.length>phase.before.supports.length)effects.add('create_support');
    if(phase.kind==='push'&&phase.moves.length>2)effects.add('chain_push');
  }
  if(after.supports.length>before.supports.length){
    effects.add('create_support');
    for(const support of after.supports)if(!before.supports.some(previous=>same(previous,support)))effects.add('support_at:'+cell(support));
  }
  for(const [i,closed] of (after.gateClosed??[]).entries()){
    if(closed===before.gateClosed?.[i])continue;
    effects.add('gate_change');
    effects.add(closed?'gate_close':'gate_open');
  }
  if(model.doors.length&&core.doorsOpen(model,before)!==core.doorsOpen(model,after)){
    effects.add('gate_change');
    effects.add(core.doorsOpen(model,after)?'gate_open':'gate_close');
  }
  if(after.platformActive?.some((active,i)=>active!==before.platformActive?.[i]))effects.add('platform_change');
  return effects;
}

function winningPath(nodes,i,stats) {
  const actions=[];
  for(let current=i;nodes[current].parent!==-1;current=nodes[current].parent)actions.push(nodes[current].action);
  return {...stats,status:'solved',actions:actions.reverse()};
}

export function searchArena(core, model, {budget,stateCap,without,order,stateKeyExtra}) {
  const initial=core.initialState(model);
  const nodes=[{state:initial,depth:0,parent:-1,action:null,seenLate:false}];
  const signature=(state,seenLate)=>stateKey(state)+(order?Number(seenLate):'')
    +(stateKeyExtra?JSON.stringify(stateKeyExtra(state)):'');
  const visited=new Set([signature(initial,false)]);
  const stats={expanded:0,transitions:0,removed:0,cutAtBudget:false};
  for(let i=0;i<nodes.length;i++){
    const {state,depth,seenLate}=nodes[i];
    if(state.complete)return winningPath(nodes,i,stats);
    if(depth===budget){stats.cutAtBudget=true;continue;}
    if(stats.expanded===stateCap)return {...stats,status:'state_cap'};
    stats.expanded++;
    for(const action of commands(core,state,model)){
      const reply=core.stepDetailed(model,state,action.id,action.data);
      stats.transitions++;
      if(reply.state.dead||reply.state.failed)continue;
      const effects=without||order?transitionEffects(core,model,state,reply):null;
      const late=seenLate||!!order&&effects.has(order.late);
      if(without&&effects.has(without)||order&&!late&&effects.has(order.early)){
        stats.removed++;
        continue;
      }
      const key=signature(reply.state,late);
      if(visited.has(key))continue;
      visited.add(key);
      nodes.push({state:reply.state,depth:depth+1,parent:i,action,seenLate:late});
    }
    // Backtracking requires the command and parent, never the expanded state.
    nodes[i].state=null;
  }
  return {...stats,status:'bounded_exhausted'};
}

export function arenaCertificate(core,model,actions) {
  let state=core.initialState(model);
  const visitedBy=new Map(), effectSteps={};
  function register(){
    for(const hero of state.heroes){
      const site=cell(hero.at), actors=visitedBy.get(site)??new Set();
      actors.add(hero.kind);
      visitedBy.set(site,actors);
    }
  }
  register();
  for(const [i,command] of actions.entries()){
    const reply=core.stepDetailed(model,state,command.id,command.data);
    for(const effect of transitionEffects(core,model,state,reply))(effectSteps[effect]??=[]).push(i+1);
    state=reply.state;
    register();
  }
  return {complete:state.complete,sharedCells:[...visitedBy.values()].filter(actors=>actors.size>1).length,effectSteps};
}

export function actorsShareInitialFloor(model,state) {
  const seen=new Set([cell(state.heroes[0].at)]);
  const closed=new Set(model.gates.filter((_,i)=>state.gateClosed?.[i]).map(gate=>cell(gate.at)));
  for(const at of seen){
    const x=at%20,y=Math.floor(at/20);
    for(const next of [x?at-1:-1,x<19?at+1:-1,y?at-20:-1,y<19?at+20:-1]){
      if(model.terrain[next]==='.'&&!closed.has(next))seen.add(next);
    }
  }
  return state.heroes.every(hero=>seen.has(cell(hero.at)));
}
