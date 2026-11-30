import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { loadNative, executePublicWorld } from './sic-public-world-replay.mjs';
import { loadRosterPhysics, mechanicalWorlds, passageCapacity, passageVariant, playRosterWorld, placementWorld, roleSets, roleGlyphs } from './sic-roster-worlds.mjs';

const budget={actions:64,activeTimeMs:180000,source:'matched_comparison'};
const sha=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const [mode,profile,output,reference]=process.argv.slice(2);
assert.ok(['certify','native','mechanics','scale'].includes(mode)
  && ['pilot','all','solo','relay','aura','aura-relay','reserve-aura','reserve-weights','reserve-split','reserve-groups'].includes(profile) && output);
const core=await loadRosterPhysics();
const native=mode==='native'?await loadNative(reference):null;

// This certificate is mechanically checked in the game before calling SIC.
// Its commands never enter the public observation or the native service.
function placementCertificate(spec,family,turnRoute=[[4,4],[2,3],[4,2]]) {
  const model=core.compileLevel(spec);
  const first=core.initialState(model);
  const world=playRosterWorld(core,spec);
  let observation=world.observe(), count=0;
  if(family==='relay'||family==='relay-split') {
    const firstGoal=model.goals.find(goal=>goal.y===first.heroes[0].at.y);
    const axis=Math.sign(firstGoal.x-first.heroes[0].at.x);
    const action=axis===1?4:3;
    const preparation=family==='relay-split'?3:2;
    const choose=hero=>{const p=core.cellToPixel(hero.at);return world.step(6,{x:p.x+1,y:p.y+1});};
    const walk=(amount,board)=>{
      for(let i=0;i<amount;i++){board=world.step(action);count++;}
      return board;
    };
    observation=walk(preparation,observation);
    for(const hero of first.heroes.slice(1)){
      observation=choose(hero);
      count++;
      const goal=model.goals.find(point=>point.y===hero.at.y);
      assert.ok(goal);
      observation=walk(Math.abs(goal.x-hero.at.x),observation);
    }
    const firstHero={at:{...first.heroes[0].at,x:first.heroes[0].at.x+preparation*axis}};
    observation=choose(firstHero);
    count++;
    observation=walk(Math.abs(firstGoal.x-firstHero.at.x),observation);
    // Contrast: leaving both controls behind before the other actors cross
    // withdraws the first weight. The real game refuses the later passage.
    let early=first;
    for(let i=0;i<preparation+2;i++){
      early=core.stepDetailed(model,early,action).state;
      if(family==='relay-split'&&i===1)assert.ok(early.gateClosed.some(Boolean)&&early.gateClosed.some(closed=>!closed));
      if(i===preparation-1)assert.ok(early.gateClosed.every(closed=>!closed));
    }
    assert.equal(early.gateClosed[0],true);
    const p=core.cellToPixel(first.heroes[1].at);
    early=core.stepDetailed(model,early,6,{x:p.x+1,y:p.y+1}).state;
    for(let i=0;i<8;i++)early=core.stepDetailed(model,early,action).state;
    assert.equal(early.failed,true);
    assert.equal(early.heroes[1].at.x,model.gates[0].at.x-axis);
  } else if(family==='aura-relay'||family==='aura-groups'){
    const bard=first.heroes.find(hero=>hero.kind==='bard');
    const p=core.cellToPixel(bard.at);
    const axis=Math.sign(model.goals.find(goal=>goal.y===bard.at.y).x-bard.at.x);
    observation=world.step(6,{x:p.x+1,y:p.y+1});
    count++;
    for(let i=0;i<6;i++){
      observation=world.step(axis===1?4:3);
      count++;
    }
    for(const peer of first.heroes.filter(hero=>hero.at.y>bard.at.y+1)){
      const from=core.cellToPixel(peer.at);
      observation=world.step(6,{x:from.x+1,y:from.y+1});
      count++;
      for(let i=0;i<6;i++){
        observation=world.step(axis===1?4:3);
        count++;
      }
    }
  } else if(family==='turn') {
    for(const [action,amount] of turnRoute) for(let i=0;i<amount;i++) {
      observation=world.step(action);
      count++;
    }
  } else for(const [index,hero] of first.heroes.entries()){
    if(index>0){
      const origin=core.cellToPixel(hero.at);
      observation=world.step(6,{x:origin.x+1,y:origin.y+1});
      count++;
    }
    const dest=model.goals.find(goal=>goal.y===hero.at.y);
    assert.ok(dest);
    for(let x=hero.at.x;x<dest.x;x++){
      observation=world.step(4);
      count++;
    }
  }
  assert.equal(observation.levelsCompleted,1);
  assert.ok(count<=budget.actions);
  return count;
}

async function measureMechanics() {
  const quartet=await import('../experiments/sinking-star-ss25/src/core.ts');
  const merchant=await import('../experiments/sinking-star-ss23/src/core.ts');
  const rows=[];
  const canonical=state=>({...state,active:state.heroes[state.active].kind,
    heroes:[...state.heroes].sort((a,b)=>a.kind.localeCompare(b.kind))});
  for(const experiment of mechanicalWorlds()){
    const {name,roles,focus,reflected,spec,action,post}=experiment;
    const model=core.compileLevel(spec), initial=core.initialState(model);
    const world=playRosterWorld(core,spec);
    const active=roles.indexOf(focus);
    let before=initial;
    if(active>0){
      const p=core.cellToPixel(initial.heroes[active].at);
      const data={x:p.x+1,y:p.y+1};
      const selected=core.stepDetailed(model,initial,6,data);
      assert.deepEqual(selected.phases,[]);
      assert.equal(selected.state.active,active);
      assert.deepEqual(selected.state.heroes,initial.heroes);
      before=selected.state;
      assert.deepEqual(world.step(6,data).frame,core.renderWorld(model,before));
    }
    const result=core.stepDetailed(model,before,action);
    assert.ok(post(result,roles),`${name} ${roles.join('')} reflected=${reflected}: ${result.phases.map(p=>p.kind)}`);
    const returned=world.step(action);
    assert.deepEqual(returned.frame,core.renderWorld(model,result.state));
    assert.equal(returned.state==='GAME_OVER',result.state.dead);
    const legacy=roles.join('')==='WTZB'?quartet:roles.join('')==='WZBM'&&focus==='M'?merchant:null;
    if(legacy){
      const otherModel=legacy.compileLevel(spec), otherInitial=legacy.initialState(otherModel);
      const p=core.cellToPixel(initial.heroes[active].at);
      const otherBefore=legacy.stepDetailed(otherModel,otherInitial,6,{x:p.x+1,y:p.y+1}).state;
      const otherResult=legacy.stepDetailed(otherModel,otherBefore,action);
      assert.deepEqual(otherResult.phases.map(phase=>[phase.kind,phase.moves]),result.phases.map(phase=>[phase.kind,phase.moves]));
      assert.deepEqual(canonical(otherResult.state),canonical(result.state));
      assert.deepEqual(legacy.renderWorld(otherModel,otherResult.state),returned.frame);
    }
    rows.push({name,arity:roles.length,roles,reflected,phases:result.phases.map(phase=>phase.kind),
      refused:result.state.failed,dead:result.state.dead,frames:returned.frames.length,legacyMatch:!!legacy});
  }
  assert.deepEqual([...new Set(rows.map(row=>row.arity))].sort(),[1,2,3,4,5]);
  return rows;
}

async function measurePlacement(){
  const selected=profile==='pilot'?['W','WT','WTZ','WTZB','WTZBM','M']
    :profile==='relay'?['WTZ','WTZB','WTZBM']:profile==='aura-relay'?['WB']:null;
  const rows=[];
  const families=profile==='solo'?['turn']:profile==='relay'||profile==='aura-relay'?[profile]:['lanes','crossed'];
  for(const family of families) {
    for(const roles of roleSets()) {
      if(selected&&!selected.includes(roles.join(''))||profile==='solo'&&roles.length!==1)continue;
      const spec=placementWorld(roles,family);
      const certificate=placementCertificate(spec,family);
      const firstView=sha(playRosterWorld(core,spec).observe().frame);
      const outcome=native?await executePublicWorld(playRosterWorld(core,spec),native,budget):null;
      rows.push({family,roles,certificate,firstView,outcome});
      console.log(family,roles.join(''),certificate,outcome?.won??'',outcome?.actions??'',outcome?.reason??'');
    }
  }
  return rows;
}

async function measureAura(){
  const rows=[];
  const roles=['B'];
  const start=placementWorld(roles,'turn');
  for(const reflected of [false,true]){
    let grid=reflected?start.rows.map(row=>[...row].reverse().join('')):start.rows;
    let direction=reflected?3:4, down=2;
    const rotate={1:4,4:2,2:3,3:1};
    for(let turns=0;turns<4;turns++){
      const family=`aura-turn-${turns}-${reflected?'reflected':'direct'}`;
      const spec={...start,rows:grid,facing:['N','S','W','E'][direction-1]};
      const certificate=placementCertificate(spec,'turn',[[direction,4],[down,3],[direction,2]]);
      const firstView=sha(playRosterWorld(core,spec).observe().frame);
      const outcome=native?await executePublicWorld(playRosterWorld(core,spec),native,budget):null;
      rows.push({family,roles,certificate,firstView,outcome});
      console.log(family,certificate,outcome?.won??'',outcome?.actions??'');
      grid=Array.from(grid[0],(_,index)=>grid.map(line=>line[index]).reverse().join(''));
      direction=rotate[direction];
      down=rotate[down];
    }
  }
  assert.equal(new Set(rows.map(row=>row.firstView)).size,rows.length);
  return rows;
}

function mirrorPassage(spec){
  const at=point=>({...point,x:spec.rows[0].length-1-point.x});
  const heading={E:'W',W:'E',N:'N',S:'S'};
  return {...spec,facing:heading[spec.facing],rows:spec.rows.map(row=>[...row].reverse().join('')),
    circuits:spec.circuits.map(circuit=>({...circuit,buttons:circuit.buttons.map(at)})),
    gates:spec.gates.map(gate=>({...gate,at:at(gate.at),direction:heading[gate.direction]}))};
}

async function measurePassageReserve(){
  const cases=profile==='reserve-aura'
    ?[['WB',true],['TB',false],['ZB',true],['BM',false]]
    :profile==='reserve-groups'?[['WTB',false],['WTZB',true],['WTZBM',false]]
      :[['WTZ',true],['WTZB',true],['WTZBM',true]];
  const base=profile==='reserve-aura'?'aura-relay':profile==='reserve-groups'?'aura-groups':profile==='reserve-split'?'relay-split':'relay';
  const rows=[];
  for(const [roster,reflected] of cases){
    const roles=[...roster];
    const original=placementWorld(roles,base),spec=reflected?mirrorPassage(original):original;
    const certificate=placementCertificate(spec,base);
    const firstView=sha(playRosterWorld(core,spec).observe().frame);
    const outcome=native?await executePublicWorld(playRosterWorld(core,spec),native,budget):null;
    rows.push({family:profile,roles,reflected,certificate,firstView,outcome});
    console.log(profile,roster,reflected,certificate,outcome?.won??'',outcome?.actions??'');
  }
  return rows;
}

function scaleMechanics(count) {
  assert.ok(Number.isSafeInteger(count)&&count>0);
  const templates=[...mechanicalWorlds()];
  const capacity=templates.length*passageCapacity;
  assert.ok(count<=capacity);
  const seen=new Set(), byArity={}, byMechanism={};
  const digest=createHash('sha256');
  let duplicate=0, rejected=0, visits=0;
  // The odd step is coprime to the capacity of the frozen template catalogue.
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  assert.equal(gcd(65537,capacity),1);
  for(;visits<capacity&&seen.size<count;visits++){
    const ordinal=(visits*65537+1369101)%capacity;
    const experiment=templates[ordinal%templates.length];
    const spec=passageVariant(experiment,Math.floor(ordinal/templates.length));
    const key=sha([spec.rows,spec.circuits,spec.gates,spec.platforms]);
    if(seen.has(key)){duplicate++;continue;}
    const model=core.compileLevel(spec), initial=core.initialState(model);
    const active=experiment.roles.indexOf(experiment.focus);
    const before={...initial,active};
    const result=core.stepDetailed(model,before,experiment.action);
    if(!experiment.post(result,experiment.roles)){rejected++;continue;}
    seen.add(key);
    digest.update(key);
    const arity=experiment.roles.length;
    byArity[arity]=(byArity[arity]??0)+1;
    byMechanism[experiment.name]=(byMechanism[experiment.name]??0)+1;
  }
  assert.equal(seen.size,count);
  return {count,capacity,visits,duplicate,rejected,byArity,byMechanism,orderedDigest:digest.digest('hex')};
}

if(mode==='scale'){
  const report=scaleMechanics(Number(reference));
  await writeFile(output,JSON.stringify({mode,...report})+'\n');
  console.log(JSON.stringify(report));
} else if(mode==='mechanics'){
  const rows=await measureMechanics();
  const summary=Object.fromEntries([...new Set(rows.map(row=>row.name))].map(name=>[
    name,rows.filter(row=>row.name===name).length,
  ]));
  await writeFile(output,JSON.stringify({mode,roles:roleGlyphs,rows,summary})+'\n');
  console.log(JSON.stringify({cases:rows.length,mechanisms:Object.keys(summary).length,
    legacyMatches:rows.filter(row=>row.legacyMatch).length,phases:[...new Set(rows.flatMap(row=>row.phases))].sort()}));
} else {
  const rows=profile.startsWith('reserve-')?await measurePassageReserve():profile==='aura'?await measureAura():await measurePlacement();
  await writeFile(output,JSON.stringify({mode,profile,budget,reference:reference??null,rows})+'\n');
}
