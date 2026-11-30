/** Physical counterparts to the abstract experiments, partitioned by causal composition. */
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {arenaCertificate,searchArena} from './sic-shared-arena-search.mjs';
import {loadRosterPhysics,playRosterWorld} from './sic-roster-worlds.mjs';
import {executePublicWorld,loadNative} from './sic-public-world-replay.mjs';

const [mode,output,input,reference]=process.argv.slice(2);
const shard=process.env.SIC_PHYSICAL_SHARD?.split('/').map(Number);
if(shard)assert.ok(shard.length===2&&shard.every(Number.isInteger)&&shard[1]>0&&shard[0]>=0&&shard[0]<shard[1]);
assert.ok(output&&['qualify','replay','recover'].includes(mode));
const core=await loadRosterPhysics();
const bounds={budget:40,stateCap:140000};
const gate=(x,y,closedWhen,direction='E')=>({at:{x,y},direction,circuit:'relay',closedWhen});
const circuit=(...buttons)=>[{id:'relay',color:10,buttons}];

function cases() {
  const out=[];
  for(const second of ['M','Z','W']){
    const optical={id:'temporary-'+second,title:'Soutien temporaire',rows:[
      '#############','#T'+second+'.#########','#....o#######','####1~.g~.g##','#############'],
      circuits:circuit({x:7,y:3}),platforms:[{at:{x:8,y:3},circuit:'relay',activeWhen:'pressed'}]};
    out.push({family:'ray-and-temporary-support',spec:optical,required:['reflect','create_support','platform_change'],
      order:{early:'reflect',late:'platform_change'}});
    const cascade={id:'piston-'+second,title:'Réflexion puis cascade',rows:[
      '#############','#T'+second+'.#########','#....o#######','####1~.o~.gg#','######..#####','#############'],
      circuits:circuit({x:6,y:3}),gates:[gate(7,3,'pressed')]};
    out.push({family:'ray-and-piston-cascade',spec:cascade,required:['reflect','piston','create_support'],
      order:{early:'reflect',late:'piston'}});
  }
  for(const mover of ['W','T','M']){
    const support={id:'mobile-'+mover,title:'Déplacer puis immobiliser',rows:[
      '##########','#.'+mover+'..~.gg#','#...Bs####','#o...#####','#....#####','##########'],
      circuits:circuit({x:2,y:2}),gates:[gate(6,1,'released','W')]};
    out.push({family:'mobile-support-and-retained-load',spec:support,required:['move_support','song','gate_open'],
      order:{early:'move_support',late:'gate_open'}});
  }
  return out;
}

if(mode==='qualify') {
  const rows=[];
  for(const candidate of cases()){
    const model=core.compileLevel(candidate.spec);
    const found=searchArena(core,model,bounds);
    const row={...candidate,status:found.status};
    if(found.status==='solved'){
      row.nominal=found.actions.length;
      row.shared=arenaCertificate(core,model,found.actions).sharedCells;
      const world=playRosterWorld(core,candidate.spec);
      let final;
      for(const action of found.actions)final=world.step(action.id,action.data);
      assert.equal(final.levelsCompleted,1);
      row.contrasts=Object.fromEntries(candidate.required.map(without=>
        [without,searchArena(core,model,{...bounds,without}).status]));
      row.reversed=searchArena(core,model,{...bounds,order:candidate.order}).status;
      row.status=Object.values(row.contrasts).every(status=>status==='bounded_exhausted')&&row.shared>=3?'certified':'not_distinct';
    }
    rows.push(row);
    console.log(JSON.stringify({id:row.spec.id,family:row.family,status:row.status,nominal:row.nominal,
      shared:row.shared,contrasts:row.contrasts,reversed:row.reversed}));
  }
  await writeFile(output,JSON.stringify({bounds,rows},null,2)+'\n');
}else{
  const {rows:qualification}=JSON.parse(await readFile(input,'utf8'));
  const approved=qualification.filter(row=>row.status==='certified');
  const selected=new Map();
  for(const row of approved)if(!selected.has(row.family))selected.set(row.family,row);
  assert.ok(selected.size>=2,'No diverse physically certified holdout');
  const native=await loadNative(reference);
  const budget={actions:96,activeTimeMs:180000,source:'matched_comparison'};
  const rows=[];
  const recovery=mode==='recover';
  for(const [index,row] of approved.entries()){
    if(shard&&index%shard[1]!==shard[0])continue;
    const outcome=await executePublicWorld(playRosterWorld(core,row.spec),native,budget,{recovery,pixelEvidence:true});
    const probes=outcome.issued.filter(item=>/revisit|competing_control_conditions/.test(item.strategy));
    const supportEvidence={};
    for(const item of outcome.pixelReturns)supportEvidence[item.reason]=(supportEvidence[item.reason]??0)+1;
    const record={id:row.spec.id,family:row.family,won:outcome.won,actions:outcome.actions,reason:outcome.reason,supportEvidence,
      digest:outcome.trace,novelProbes:probes.length,
      ...(recovery?{operations:outcome.operations,resets:outcome.recoveries.filter(item=>item.method==='reset').length,
        undos:outcome.recoveries.filter(item=>item.method==='undo').length}:{}),
      repeats:outcome.issued.length-new Set(outcome.issued.map(item=>JSON.stringify([item.before,item.id,item.data,item.after]))).size};
    rows.push(record);
    console.log(JSON.stringify(record));
  }
  await writeFile(output,JSON.stringify({budget,recovery,rows},null,2)+'\n');
}
