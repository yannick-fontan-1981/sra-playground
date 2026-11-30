/** Addressable, deduplicated physical grammar with preset phases and three approaches. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { buildLevel, extendedModes, playCertificate, verifyWiring, wirings } from './sic-compositional-level-grid.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';

const [operation, output, argument = operation === 'recover' ? '24' : '2048', scope = 'separate'] = process.argv.slice(2);
assert.ok(output && ['scan', 'recover', 'exhibit'].includes(operation),
  'Usage: scan receipt.json [physical samples per family] | recover receipt.json [samples per family] | exhibit example.json ordinal');
const core = await loadRosterPhysics();
assert.ok(['separate','gallery'].includes(scope));
const sharedGoals=scope==='gallery';
const hash = createHash('sha256');
const families = [];
let cardinality = 0;

function uniquePresets(columns) {
  return Array.from({length:16}, (_,mask)=>mask).filter(mask=>columns.every((column,index)=>
    index===0||column!==columns[index-1]||((mask>>(index-1)&1)<=(mask>>index&1))));
}

for (let actors=sharedGoals?2:1; actors<=5; actors++) {
  const columns = [...wirings(actors)];
  const options = columns.map(shape=>({columns:shape, presets:uniquePresets(shape)}));
  const modes = extendedModes.length ** actors;
  const perApproach = modes * options.reduce((sum,row)=>sum+row.presets.length,0);
  const approaches = actors===1?['open']:['open','bridge','ray'];
  for(const approach of approaches){
    families.push({actors,approach,options,modes,size:perApproach,offset:cardinality});
    cardinality+=perApproach;
  }
}
assert.ok(Number.isSafeInteger(cardinality)&&cardinality>=1_000_000_000);

function instance(family, entry, offset) {
  const presetCount = entry.presets.length;
  return buildLevel(family.actors, entry.columns, Math.floor(offset/presetCount), family.approach,
    extendedModes, entry.presets[offset%presetCount],sharedGoals);
}

function resolve(ordinal) {
  assert.ok(Number.isSafeInteger(ordinal)&&ordinal>=0&&ordinal<cardinality);
  const family=families.find(row=>row.offset<=ordinal&&ordinal<row.offset+row.size);
  let local=ordinal-family.offset;
  const entry=family.options.find(row=>{
    const size=family.modes*row.presets.length;
    if(local<size)return true;
    local-=size;
    return false;
  });
  return instance(family,entry,local);
}

if(operation==='exhibit'){
  const ordinal=Number(argument);
  const world=resolve(ordinal);
  const certificate=playCertificate(core,world);
  const game=playRosterWorld(core,world.spec);
  let last;
  for(const action of certificate.actions)last=game.step(action.id,action.data);
  assert.equal(last.levelsCompleted,1);
  await writeFile(output,JSON.stringify({ordinal,world,certificate},null,2)+'\n');
  console.log({ordinal,id:world.spec.id,actions:certificate.actions.length});
}else if(operation==='recover'){
  const requested=Number(argument);
  assert.ok(Number.isSafeInteger(requested)&&requested>=1&&requested<=256);
  const rows=[];
  const publicState=board=>JSON.stringify([board.frame,board.state,board.levelsCompleted,board.availableActionIds]);
  const coveredKinds=['push','song','piston','platform','reflect'];
  for(const family of families){
    const sample=Math.min(family.size,requested);
    const cuts={};
    let games=0,replays=0;
    for(let i=0;i<sample;i++){
      const world=resolve(family.offset+Math.floor((i+0.5)*family.size/sample));
      const witness=playCertificate(core,world);
      const game=new core.QuartetPuzzleSession([world.spec],'LAB0');
      const model=core.compileLevel(world.spec);
      let physics=core.initialState(model);
      let previous=game.observe();
      const verified=new Set();
      for(const action of witness.actions){
        const detail=core.stepDetailed(model,physics,action.id,action.data);
        physics=detail.state;
        let observed=game.action(action.id,action.data);
        const kinds=coveredKinds.filter(kind=>!verified.has(kind)&&detail.phases.some(phase=>phase.kind===kind));
        if(kinds.length&&observed.levelsCompleted===0&&publicState(previous)!==publicState(observed)){
          assert.equal(publicState(game.undo()),publicState(previous),world.spec.id+' undo');
          const reapplied=game.action(action.id,action.data);
          assert.equal(publicState(observed),publicState(reapplied),world.spec.id+' replay');
          for(const kind of kinds){cuts[kind]=(cuts[kind]??0)+1;verified.add(kind);}
          observed=reapplied;
          replays++;
        }
        previous=observed;
      }
      assert.equal(previous.levelsCompleted,1);
      games++;
    }
    const row={actors:family.actors,approach:family.approach,games,replays,cuts};
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  await writeFile(output,JSON.stringify({rows},null,2)+'\n');
}else{
  const requested=Number(argument);
  assert.ok(Number.isSafeInteger(requested)&&requested>=1);
  const coverage=[];
  for(const family of families){
    const {actors,approach,options,modes,size,offset}=family;
    hash.update(JSON.stringify([actors,approach,modes,size,offset]));
    const target=Math.min(requested,size);
    const addresses=Array.from({length:target},(_,i)=>target===1?0:Math.floor(i*(size-1)/(target-1)));
    let cursor=0,current=0,physicalActions=0,assignments=0,contrasts=0,pistonReturns=0,heldPlatformReturns=0;
    for(const entry of options){
      // Factored by wiring; both modes of a device share its measured predicate.
      const verified=verifyWiring(core,actors,entry.columns,approach);
      assignments+=verified.truth.length;
      contrasts+=verified.contrasts;
      const end=current+modes*entry.presets.length;
      hash.update(JSON.stringify([entry.columns,entry.presets,verified.truth]));
      while(cursor<addresses.length&&addresses[cursor]<end){
        const world=instance(family,entry,addresses[cursor]-current);
        const replay=playCertificate(core,world);
        physicalActions+=replay.actions.length;
        pistonReturns+=replay.pistons;
        heldPlatformReturns+=replay.platformChanges;
        cursor++;
      }
      current=end;
    }
    assert.equal(current,size);
    assert.equal(cursor,addresses.length);
    coverage.push({actors,approach,offset,worlds:size,wiringShapes:options.length,assignments,contrasts,
      physicalPasses:cursor,physicalActions,pistonReturns,platformReturns:heldPlatformReturns});
    console.log(JSON.stringify(coverage.at(-1)));
  }
  const totals=Object.fromEntries(['worlds','assignments','contrasts','physicalPasses','physicalActions','pistonReturns','platformReturns']
    .map(key=>[key,coverage.reduce((sum,row)=>sum+row[key],0)]));
  const receipt={grammar:'connected-physical-control-v2',scope,coverage,totals,sha256:hash.digest('hex')};
  assert.equal(totals.worlds,cardinality);
  await writeFile(output,JSON.stringify(receipt,null,2)+'\n');
  console.log(JSON.stringify({totals,sha256:receipt.sha256}));
}
