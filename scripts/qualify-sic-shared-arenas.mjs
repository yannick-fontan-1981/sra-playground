/** The verifier's commands and internal state are isolated from the native arm. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { arenaCertificate, actorsShareInitialFloor, searchArena } from './sic-shared-arena-search.mjs';
import { sameViewCircuits, separateLaneControl, sharedArenaCandidates } from './sic-shared-arenas.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode,output,input] = process.argv.slice(2);
assert.ok(['qualify','native'].includes(mode)&&output);
const core=await loadRosterPhysics();
const limit={budget:32,stateCap:90000};
const sha=frame=>createHash('sha256').update(JSON.stringify(frame)).digest('hex');
const families={
  push:'cargo',pull:'cargo',song:'song',swap:'exchange',reflect:'reflection',
  create_support:'support',move_support:'support',gate_change:'gate',gate_open:'gate',platform_change:'platform',piston:'piston',
  passive_hero:'actor',move_mirror:'mirror',
};
const obligations={
  common_pressure:['create_support','gate_change'],
  conditional_crossing:['create_support','platform_change'],
  prepare_reflection:['reflect','create_support'],
  relocate_support:['move_support','gate_change'],
  press_and_release:['piston','create_support','gate_open'],
  two_water_cuts:['pull','reflect','push','create_support'],
};
const diagnostics=(search)=>({
  status:search.status,expanded:search.expanded,transitions:search.transitions,removed:search.removed,
  cutAtBudget:search.cutAtBudget,witnessLength:search.actions?.length??null,
});

function replayNative(spec,actions){
  const game=playRosterWorld(core,spec);
  let last=game.observe();
  for(const action of actions)last=game.step(action.id,action.data);
  assert.equal(last.levelsCompleted,1);
  return sha(game.observe().frame);
}

function qualify(candidate){
  const model=core.compileLevel(candidate.spec);
  const initial=core.initialState(model), firstView=sha(playRosterWorld(core,candidate.spec).observe().frame);
  const bounds=candidate.limit??limit;
  const row={...candidate,firstView,limit:bounds};
  if(!actorsShareInitialFloor(model,initial))return {...row,status:'separate_floor'};
  const nominal=searchArena(core,model,bounds);
  if(nominal.status!=='solved')return {...row,status:nominal.status,nominal:diagnostics(nominal)};
  const witness=arenaCertificate(core,model,nominal.actions);
  assert.equal(witness.complete,true);
  const result={...row,nominal:diagnostics(nominal),sharedCells:witness.sharedCells,effectSteps:witness.effectSteps,
    finalView:replayNative(candidate.spec,nominal.actions),actions:nominal.actions};
  if(witness.sharedCells<3)return {...result,status:'too_little_shared_space'};
  const tested=Object.keys(witness.effectSteps).filter(effect=>Object.hasOwn(families,effect)
    ||candidate.family==='two_water_cuts'&&effect.startsWith('support_at:'));
  const trials=Object.fromEntries(tested.map(without=>[without,diagnostics(searchArena(core,model,{...bounds,without}))]));
  const required=tested.filter(effect=>trials[effect].status==='bounded_exhausted');
  const mandatory=obligations[candidate.family]??[];
  const missing=mandatory.filter(effect=>!required.includes(effect));
  if(candidate.family==='two_water_cuts'&&required.filter(effect=>effect.startsWith('support_at:')).length<2)missing.push('two_distinct_support_sites');
  if(missing.length)return {...result,status:'uncertified_requirement',trials,required,missing};
  const knownRequired=required.filter(effect=>Object.hasOwn(families,effect));
  const differentStages=knownRequired.flatMap(early=>knownRequired.filter(late=>
    families[early]!==families[late]&&witness.effectSteps[early][0]<witness.effectSteps[late][0]).map(late=>({early,late})));
  const preferred=differentStages.find(pair=>pair.early==='piston'&&pair.late==='gate_open')
    ??differentStages.find(pair=>pair.late==='reflect'||pair.late==='gate_change'||pair.late==='platform_change')
    ??differentStages[0];
  if(!preferred)return {...result,status:'uncertified_composition',trials,required};
  const inverse=searchArena(core,model,{...bounds,order:preferred});
  return {...result,status:'certified',trials,required,
    order:{...preferred,...diagnostics(inverse)}};
}

function qualifyTwins(){
  const [a,b]=sameViewCircuits();
  const left=playRosterWorld(core,a),right=playRosterWorld(core,b);
  const firstView=sha(left.observe().frame);
  assert.equal(firstView,sha(right.observe().frame));
  const models=[a,b].map(spec=>core.compileLevel(spec));
  const oracle=models.map(model=>searchArena(core,model,limit));
  const routes=oracle.map(diagnostics);
  if(oracle.some(result=>result.status!=='solved'))return {status:'inconclusive',firstView,routes};
  for(const [i,spec] of [a,b].entries())replayNative(spec,oracle[i].actions);
  let states=models.map(model=>core.initialState(model));
  let before=firstView;
  for(const [i,action] of oracle[0].actions.entries()){
    const observed=[left,right].map(game=>sha(game.step(action.id,action.data).frame));
    states=states.map((state,j)=>core.stepDetailed(models[j],state,action.id,action.data).state);
    if(observed[0]!==observed[1]){
      assert.notEqual(states[0].gateClosed[0],states[1].gateClosed[0]);
      return {status:'certified',firstView,routes,commonPrefix:i,firstDifferentReturn:i+1,before,
        observed,gateClosed:states.map(state=>state.gateClosed[0]),probe:action};
    }
    before=observed[0];
  }
  throw Error('The worlds have no distinguishing return on the first winning witness');
}

if(mode==='qualify'){
  const cases=[...sharedArenaCandidates(),{family:'negative',roles:'WT',variant:'separate',spec:separateLaneControl()}]
    .filter(candidate=>!input||candidate.family===input||candidate.spec.id===input);
  assert.ok(cases.length,'Unknown qualification family');
  const rows=[];
  for(const candidate of cases){
    const row=qualify(candidate);
    rows.push(row);
    console.log(JSON.stringify({id:row.spec.id,status:row.status,steps:row.nominal?.witnessLength,
      sharedCells:row.sharedCells,required:row.required,missing:row.missing,order:row.order?.status}));
  }
  const twins=input?null:qualifyTwins();
  await writeFile(output,JSON.stringify({limit,rows,twins},null,2)+'\n');
} else {
  assert.ok(input,'Pass a previously produced qualification receipt');
  const qualification=JSON.parse(await readFile(input,'utf8'));
  const qualified=qualification.rows.filter(row=>row.status==='certified');
  const byFamily=new Map();
  const ranked=[...qualified].sort((a,b)=>b.roles.length-a.roles.length
    ||Number(b.order.status==='bounded_exhausted')-Number(a.order.status==='bounded_exhausted')
    ||b.nominal.witnessLength-a.nominal.witnessLength);
  for(const row of ranked)if(!byFamily.has(row.family))byFamily.set(row.family,row);
  const native=await loadNative();
  const budget={actions:64,activeTimeMs:180000,source:'matched_comparison'};
  const rows=[];
  for(const [family,row] of byFamily){
    const world=playRosterWorld(core,row.spec);
    assert.equal(sha(world.observe().frame),row.firstView);
    const outcome=await executePublicWorld(world,native,budget);
    rows.push({id:row.spec.id,family,firstView:row.firstView,outcome});
    console.log(JSON.stringify({id:row.spec.id,family,won:outcome.won,actions:outcome.actions,reason:outcome.reason}));
  }
  if(qualification.twins?.status==='certified'){
    for(const spec of sameViewCircuits()){
      const world=playRosterWorld(core,spec);
      assert.equal(sha(world.observe().frame),qualification.twins.firstView);
      const outcome=await executePublicWorld(world,native,budget);
      rows.push({id:spec.id,family:'same_view_circuits',firstView:qualification.twins.firstView,outcome});
      console.log(JSON.stringify({id:spec.id,family:'same_view_circuits',won:outcome.won,actions:outcome.actions,reason:outcome.reason}));
    }
  }
  await writeFile(output,JSON.stringify({budget,rows},null,2)+'\n');
}
