/** Audit only. The generated-world bank does not import this file or its inputs. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../experiments/', import.meta.url);
const read = async url => JSON.parse(await readFile(url, 'utf8'));
const coord = ({x,y}) => y*20+x;
const points = (list) => new Set(list.map(coord));
const same = (a,b) => a.x===b.x&&a.y===b.y;
const contains = (list,p) => list.some(q=>same(q,p));
const bodyAt = (state,p) => state.heroes.find(hero=>!hero.dead&&same(hero.at,p))?.kind;
const categories = ['stones','monsters','mirrors'];
const holder = (state,p) => bodyAt(state,p) ?? categories.find(name=>
  contains(name==='mirrors'?state.mirrors.map(m=>m.at):state[name],p));
const bends = path => path?.slice(2).some((p,i)=>
  (path[i+1].x-path[i].x)*(p.y-path[i+1].y)!==(path[i+1].y-path[i].y)*(p.x-path[i+1].x))??false;

function classifyLayout(model, state) {
  const facts = new Set(state.heroes.map(hero=>'role:'+hero.kind));
  const mark = (type,present) => { if(present) facts.add(type); };
  mark('common_initial_floor',sharedFloor(model,state));
  mark('water',model.terrain.includes('~'));
  mark('mobile_load',state.stones.length);
  mark('ready_support',state.supports.length);
  mark('monster',state.monsters.length);
  mark('mirror',state.mirrors.length);
  mark('multiple_mirrors',state.mirrors.length>1);
  mark('pressure',model.buttons.length);
  mark('initial_weight',model.buttons.some(p=>holder(state,p)));
  mark('legacy_doors',model.doors.length);
  mark('independent_circuits',model.circuits.length>1);
  mark('joint_pressure',model.circuits.some(c=>c.buttons.length>1)||model.doors.length&&model.buttons.length>1);
  mark('gate_released',model.gates.some(g=>g.closedWhen==='released'));
  mark('gate_pressed',model.gates.some(g=>g.closedWhen==='pressed'));
  mark('both_gate_polarities',new Set(model.gates.map(g=>g.closedWhen)).size>1);
  mark('platform_pressed',model.platforms.some(p=>p.activeWhen==='pressed'));
  mark('platform_released',model.platforms.some(p=>p.activeWhen==='released'));
  mark('goal_over_control',model.goals.some(p=>contains(model.buttons,p)));
  mark('goal_over_gate',model.goals.some(p=>contains(model.doors,p)||model.gates.some(g=>same(g.at,p))));
  mark('gate_over_control',model.gates.some(g=>contains(model.buttons,g.at)));
  mark('initial_control_body_overlay',model.buttons.some(p=>bodyAt(state,p)));
  return [...facts].sort();
}

function sharedFloor(model,state) {
  const sealed = new Set(model.gates.flatMap((gate,i)=>state.gateClosed?.[i]?[coord(gate.at)]:[]));
  if(model.doors.length&&model.buttons.some(p=>!holder(state,p))) {
    for(const site of model.doors)sealed.add(coord(site));
  }
  const supports=points(state.supports);
  const activePlatforms=new Set(model.platforms.flatMap((platform,i)=>state.platformActive?.[i]?[coord(platform.at)]:[]));
  const seen=new Set([coord(state.heroes[0].at)]);
  for(const site of seen){
    const x=site%20,y=Math.floor(site/20);
    for(const next of [y>0?site-20:-1,y<19?site+20:-1,x>0?site-1:-1,x<19?site+1:-1]){
      if(next>=0&&!sealed.has(next)&&(model.terrain[next]==='.'||supports.has(next)||activePlatforms.has(next)))seen.add(next);
    }
  }
  return state.heroes.every(hero=>seen.has(coord(hero.at)));
}

function traceRoute(core, model, actions) {
  let state=core.initialState(model);
  const start=state, events={}, signatures=new Set(), orderedPairs=new Set(), lastEvents=new Set();
  const lastHolders=model.buttons.map(p=>({current:holder(start,p),last:holder(start,p)}));
  const touches=new Map(), gatesUsed=new Set(), openedAt=new Map();
  let firstGoal=-1, selections=0, refused=0, maxPhases=0;
  for(const [t,action] of actions.entries()){
    const before=state, detail=core.stepDetailed(model,before,action.id,action.data);
    state=detail.state;
    if (state.failed) refused++;
    if (state.active!==before.active) selections++;
    for(const hero of state.heroes){
      const roles=touches.get(coord(hero.at))??new Set();
      roles.add(hero.kind);
      touches.set(coord(hero.at),roles);
    }
    const stepEvents=new Set(), add=(...items)=>items.forEach(item=>stepEvents.add(item));
    maxPhases=Math.max(maxPhases,detail.phases.length);
    for(const phase of detail.phases){
      const active=phase.before.heroes[phase.before.active];
      const heroes=phase.moves.filter(move=>move.actor==='hero');
      const payload=phase.moves.filter(move=>move.actor!=='hero');
      add('phase:'+phase.kind);
      for(const move of phase.moves)if(move.actor==='mirror')add('move_mirror');
      if(heroes.some(move=>!same(move.from,active.at)))add('passive_hero');
      if(phase.kind==='push'){
        if(payload.length||heroes.length>1)add('push');
        if(phase.moves.length>2)add('push_chain');
        if(heroes.length>1)add('push_hero');
      }
      if(phase.kind==='pull')add('pull:'+ (payload[0]?.actor??'hero'));
      if(phase.kind==='song'){
        if(heroes.length>1)add('song_hero');
        for(const move of payload)add('song:'+move.actor);
        if(phase.before.heroes.some(hero=>hero!==active&&Math.max(Math.abs(hero.at.x-active.at.x),Math.abs(hero.at.y-active.at.y))<=2
          &&!heroes.some(move=>same(move.from,hero.at))))add('song_near_stationary_peer');
      }
      if(phase.kind==='reflect'){
        if(heroes.length)add('reflect_hero');
        if(heroes.length>1)add('reflect_several_heroes');
        for(const move of payload)add('reflect:'+move.actor);
      }
      if(phase.kind==='swap'){
        if(heroes.length>1)add('swap_hero');
        for(const move of payload)add('swap:'+move.actor);
        if(phase.paths?.some(bends))add('bent_swap');
      }
      if(phase.kind==='piston'){
        if(heroes.length)add('piston_hero');
        for(const move of payload)add('piston:'+move.actor);
      }
      if(phase.kind==='combat'&&phase.before.monsters.length>phase.after.monsters.length)add('monster_removed');
      if(phase.moves.some(move=>move.actor==='support'))add('mobile_support');
      if(phase.after.supports.length>phase.before.supports.length)add('created_support');
      for(const move of heroes){
        const at=coord(move.to);
        if(model.gates.some(g=>same(g.at,move.to))||contains(model.doors,move.to)){
          gatesUsed.add(at);
          if(openedAt.has(at))add('gate_used_after_opening');
        }
        if(contains(phase.before.supports,move.to)||contains(phase.after.supports,move.to))add('use_support');
        if(model.platforms.some((p,i)=>same(p.at,move.to)&&(phase.before.platformActive?.[i]||phase.after.platformActive?.[i])))add('use_conditional_platform');
      }
    }
    if(Array.isArray(state.gateClosed))for(const [i,closed] of state.gateClosed.entries()){
      if(closed===before.gateClosed?.[i])continue;
      add(closed?'gate_closes':'gate_opens');
      const at=coord(model.gates[i].at);
      if(closed)openedAt.delete(at);
      else openedAt.set(at,t);
    }
    if(model.doors.length&&core.doorsOpen(model,before)!==core.doorsOpen(model,state))add(core.doorsOpen(model,state)?'gate_opens':'gate_closes');
    if(Array.isArray(state.platformActive))for(const [i,enabled] of state.platformActive.entries()){
      if(enabled!==before.platformActive?.[i])add(enabled?'platform_appears':'platform_withdraws');
    }
    for(const [i,site] of model.buttons.entries()){
      const memory=lastHolders[i], next=holder(state,site);
      if(next!==memory.current){
        if(next){
          add('press:'+next);
          if(memory.last&&memory.last!==next){
            const uninterrupted=memory.current&&detail.phases.every(phase=>holder(phase.before,site)&&holder(phase.after,site));
            add(uninterrupted?'holder_changes_continuously':'holder_changes_after_release');
          }
          memory.last=next;
        }else add('control_released');
        memory.current=next;
      }
    }
    if(state.supports.length>before.supports.length)add('created_support');
    if(state.heroes.some(hero=>contains(model.goals,hero.at))&&firstGoal<0)firstGoal=t;
    if(firstGoal>=0&&before.heroes.some(hero=>contains(model.goals,hero.at)&&
      !state.heroes.some(now=>hero.kind===now.kind&&same(hero.at,now.at))))add('leave_goal_temporarily');
    if(selections&&state.active!==before.active)add('select');
    if(stepEvents.size){
      const signature=[...stepEvents].sort().join(' + ');
      signatures.add(signature);
      for(const type of stepEvents)events[type]=(events[type]??0)+1;
      for(const a of lastEvents)for(const b of stepEvents)if(a!==b)orderedPairs.add(a+' → '+b);
      lastEvents.clear();for(const type of stepEvents)lastEvents.add(type);
    }
    assert.ok(!state.complete||t===actions.length-1,'Extra actions after completion');
  }
  return {complete:state.complete,dead:state.dead,layout:classifyLayout(model,start),events,
    commands:actions.length,selections,refused,maxPhases,sharedCells:[...touches.values()].filter(roles=>roles.size>1).length,
    usedGateCells:gatesUsed.size,signatures:[...signatures].sort(),orderedPairs:[...orderedPairs].sort()};
}

const output=process.argv[2];
assert.ok(output,'Usage: node scripts/audit-sic-custom4-problems.mjs <output.json>');
const levels=[], failureRoutes=[], codeCoverage=[];
for(let id=10;id<=25;id++){
  const game='SS'+id, path=new URL('sinking-star-'+game.toLowerCase()+'/',root);
  const core=await import(new URL('src/core.ts',path));
  const specs=(await import(new URL('src/levels.ts',path)))[game+'_LEVELS'];
  const witnesses=await read(new URL('tests/witnesses.json',path));
  assert.equal(specs.length,8);
  assert.equal(witnesses.length,8);
  const source=await readFile(new URL('src/core.ts',path),'utf8');
  const phaseType=source.match(/readonly kind:(.+?);readonly before:/)?.[1]??'';
  const phaseKinds=[...phaseType.matchAll(/'([^']+)'/g)].map(match=>match[1]);
  assert.ok(phaseKinds.length);
  codeCoverage.push({game,phaseKinds,publicRecovery:['undo','reset','restart'].filter(name=>new RegExp('\\b'+name+'\\(').test(source))});
  for(const [index,spec] of specs.entries()){
    const row=witnesses[index];
    assert.equal(row.id,spec.id);
    assert.equal(row.level,index+1);
    const result=traceRoute(core,core.compileLevel(spec),row.actions);
    assert.ok(result.complete&&!result.dead,game+'/'+row.level);
    levels.push({game,level:row.level,...result});
  }
  let failures=[];
  try { failures=await read(new URL('tests/failures.json',path)); }
  catch(error){if(error.code!=='ENOENT')throw error;}
  for(const row of failures)if(Array.isArray(row.actions)){
    const result=traceRoute(core,core.compileLevel(specs[row.level-1]),row.actions);
    failureRoutes.push({game,level:row.level,dead:result.dead,cause:row.cause??null,events:Object.keys(result.events).sort()});
  }
}
assert.equal(levels.length,128);
const counts = (get) => {
  const out={};
  for(const row of levels) for(const type of get(row)) out[type]=(out[type]??0)+1;
  return Object.fromEntries(Object.entries(out).sort());
};
const stats={levels:levels.length,commands:levels.reduce((sum,row)=>sum+row.commands,0),failureRoutes:failureRoutes.length,
  layout:counts(row=>row.layout),events:counts(row=>Object.keys(row.events)),
  sharedWitness:levels.filter(row=>row.sharedCells>0).length,
  observedSignatures:new Set(levels.flatMap(row=>row.signatures)).size};
await writeFile(output,JSON.stringify({stats,levels,codeCoverage,failureRoutes},null,2)+'\n');
if(process.argv[3]){
  const fields=['jeu','niveau','gestes_temoin','changements_acteur','cases_partagees','phases_max_par_geste',
    'cases_de_porte_utilisees','elements_du_terrain','effets_observes'];
  const csv=[fields,...levels.map(row=>[row.game,row.level,row.commands,row.selections,row.sharedCells,row.maxPhases,
    row.usedGateCells,row.layout.join(' '),Object.entries(row.events).sort().map(([name,count])=>name+'='+count).join(' ')])];
  await writeFile(process.argv[3],csv.map(row=>row.join(';')).join('\n')+'\n');
}
console.log(JSON.stringify(stats));
