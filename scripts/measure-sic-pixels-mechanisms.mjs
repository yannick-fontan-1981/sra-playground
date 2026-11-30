/** Pixel-only reserve, sealed independently of solver performance. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { searchArena, arenaCertificate } from './sic-shared-arena-search.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode,output,input,reference]=process.argv.slice(2);
assert.ok(output&&['seal','measure','goals-only'].includes(mode));
const core=await loadRosterPhysics();
const bounds={budget:34,stateCap:110000};
const budget={actions:96,activeTimeMs:180000,source:'matched_comparison'};
const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');

function reserve(){
  const rows=[];
  for(const peer of ['M','Z','T']){
    rows.push({family:'relocate-a-reflector',required:['move_mirror','reflect','create_support'],
      spec:{id:'pivot-'+peer,title:'Déplacer le rayon',facing:'E',
        rows:['##########','#'+peer+'#o######','#....#####','#W1..~.gg#','##########']}});
  }
  for(const peer of ['M','T','Z']){
    rows.push({family:'reinterpret-projectable-material',required:['reflect','create_support'],
      spec:{id:'binding-'+peer,title:'Réemployer le matériau',facing:'W',
        rows:['##########','#'+peer+'#o######','#....#####','#W.1.~.gg#','##########']}});
  }
  for(const peer of ['W','T','M']){
    rows.push({family:'move-a-walkable-surface',required:['song','move_support'],
      spec:{id:'support-'+peer,title:'Déplacer l’appui',facing:'E',
        rows:['##########','#'+peer+'..~..gg#','#..Bs#####','#....#####','##########']}});
  }
  return rows;
}

if(mode==='seal'){
  const rows=[];
  for(const entry of reserve()){
    const model=core.compileLevel(entry.spec), nominal=searchArena(core,model,bounds);
    if(nominal.status!=='solved'){
      rows.push({...entry,status:nominal.status});continue;
    }
    const witness=arenaCertificate(core,model,nominal.actions);
    const world=playRosterWorld(core,entry.spec);
    let final;
    for(const action of nominal.actions)final=world.step(action.id,action.data);
    assert.equal(final.levelsCompleted,1);
    const contrasts=Object.fromEntries(entry.required.map(without=>[without,searchArena(core,model,{...bounds,without}).status]));
    rows.push({...entry,witnessLength:nominal.actions.length,shared:witness.sharedCells,contrasts,
      status:Object.values(contrasts).every(result=>result==='bounded_exhausted')?'certified':'open'});
  }
  const sealed={bounds,budget,rows,sha256:digest(rows)};
  await writeFile(output,JSON.stringify(sealed,null,2)+'\n');
  for(const row of rows)console.log(JSON.stringify({id:row.spec.id,family:row.family,status:row.status,length:row.witnessLength,contrasts:row.contrasts}));
}else{
  const sealed=JSON.parse(await readFile(input,'utf8'));
  assert.equal(digest(sealed.rows),sealed.sha256);
  assert.deepEqual(sealed.budget,budget);
  if(mode==='goals-only'){
    assert.equal(reference,undefined);
    // The controlled intervention retains visible goal binding and removes
    // only the continuation into mechanism offers.
    registerHooks({load(url,context,next){
      const result=next(url,context);
      if(!url.endsWith('/src/sic/observed-actor-composition.ts'))return result;
      const source=Buffer.from(result.source).toString('utf8');
      const boundary='  const goals=new Set(inferredGoals??[]);';
      assert.equal(source.split(boundary).length,2);
      return {...result,source:source.replace(boundary,'  return;\n'+boundary)};
    }});
  }
  const native=await loadNative(reference);
  const rows=[], selected=new Map();
  for(const row of sealed.rows)if(row.status==='certified'){
    const appointments=selected.get(row.family)??[];
    if(appointments.length<2)appointments.push(row);
    selected.set(row.family,appointments);
  }
  for(const row of [...selected.values()].flat()){
    const result=await executePublicWorld(playRosterWorld(core,row.spec),native,budget,{recovery:true,pixelEvidence:true});
    const probes=result.issued.filter(item=>/pixel_ray|pixel_support/.test(item.strategy));
    const actual=result.won&&!result.recoveries.length
      ?arenaCertificate(core,core.compileLevel(row.spec),result.issued.map(({id,data})=>({id,data:data??undefined})))
      :null;
    if(actual) assert.ok(actual.complete);
    const record={id:row.spec.id,family:row.family,won:result.won,gestures:result.actions,operations:result.operations,
      reset:result.recoveries.filter(event=>event.method==='reset').length,
      undo:result.recoveries.filter(event=>event.method==='undo').length,reason:result.reason,trace:result.trace,
      hypotheses:probes.map(probe=>({gesture:result.issued.indexOf(probe)+1,kind:probe.strategy})),
      pixelReturns:result.pixelReturns,physicalEffects:actual?.effectSteps??null};
    rows.push(record);
    console.log(JSON.stringify(record));
  }
  await writeFile(output,JSON.stringify({sha256:sealed.sha256,budget,rows},null,2)+'\n');
}
