import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { adjacentWitness, checkpoints, completeWitness, indexHistory } from './sic-ordered-checkpoints.mjs';
import { openSyntheticWorld, originalRuleKernel, roleGlyph } from './sic-source-rule-kernels.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode, output, input, caseId, engine, profilePath] = process.argv.slice(2);
assert.ok(output && ['seal', 'seal-independent', 'seal-shared-twins', 'seal-routed-twins',
  'seal-combined-twins', 'seal-platform-second', 'seal-three-passages', 'native', 'audit-necessity', 'audit-sources'].includes(mode));
const budget={actions:80,activeTimeMs:70000,source:'matched_comparison'};
const chainBudget={actions:108,activeTimeMs:100000,source:'matched_comparison'};
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const save=value=>writeFile(output,JSON.stringify(value,null,2)+'\n');
const cases=[
  {id:'gate-near',game:10,variant:'gate',gap:1,mirror:false,offset:0},
  {id:'gate-wide-reflected',game:12,variant:'gate',gap:2,mirror:true,offset:5},
  {id:'piston-near',game:10,variant:'piston',gap:1,mirror:false,offset:3},
  {id:'piston-wide-reflected',game:12,variant:'piston',gap:2,mirror:true,offset:11},
  {id:'platform-near',game:10,variant:'platform',gap:1,mirror:true,offset:0},
  {id:'platform-wide',game:12,variant:'platform',gap:2,mirror:false,offset:7},
];
const independentCases=[
  {id:'second-load-east',game:10,variant:'independent',mirror:false,offset:0},
  {id:'second-load-west-reflected',game:12,variant:'independent',mirror:true,offset:9},
];

const sharedTwinCases=[
  {id:'shared-door',game:10,interface:'gate',mirror:false,offset:0},
  {id:'shared-piston',game:12,interface:'piston',mirror:true,offset:4},
  {id:'shared-platform',game:12,interface:'platform',mirror:false,offset:9},
].flatMap(row=>['same','distinct'].map(branch=>({...row,id:row.id+'-'+branch,branch})));

const routedTwinCases=['turn','detour'].flatMap((routing,index)=>sharedTwinCases.map(row=>({
  ...row,id:routing+'-'+row.id,routing,mirror:!row.mirror,offset:(row.offset+3+2*index)%16,
})));
const combinedTwinCases=sharedTwinCases.map(row=>({
  ...row,id:'combined-'+row.id,routing:'turn-detour',offset:(row.offset+7)%16,
}));
const platformSecondCases=sharedTwinCases.filter(row=>row.branch==='distinct').map(row=>({
  ...row,id:row.interface+'-then-platform',routing:'detour',secondInterface:'platform',offset:(row.offset+1)%16,
}));
const chainedCases=[
  {interfaces:['gate','gate','platform'],game:10,mirror:false,offset:4},
  {interfaces:['piston','platform','gate'],game:12,mirror:true,offset:9},
  {interfaces:['platform','gate','gate'],game:12,mirror:false,offset:2},
].flatMap(row=>['reuse','independent','interleave'].map(sequence=>({
  ...row,id:row.interfaces.join('-')+'-'+sequence,sequence,
})));

function stagedChain(row,roles){
  const layout=Array.from({length:20},()=>Array(20).fill('#'));
  const at=(x,y)=>({x:row.mirror?19-x:x,y});
  const mark=(x,y,glyph='.')=>{layout[y][at(x,y).x]=glyph;};
  const recipient=roles.find(role=>role!=='warrior');
  assert.ok(roles.length===2&&recipient&&row.interfaces.length===3);
  const reuse=row.sequence==='reuse', independent=row.sequence==='independent';
  const last=independent?3:reuse?7:5;
  for(let x=1;x<=last;x++)mark(x,2);
  for(let y=3;y<=10;y++)mark(1,y);
  if(!reuse){
    for(let x=1;x<=3;x++)mark(x,4);
    mark(2,4,'o');
  }
  if(independent){
    for(let x=1;x<=3;x++)mark(x,6);
    mark(2,6,'o');
  }
  for(let x=1;x<=12;x++)mark(x,10);
  mark(12,9);
  for(let x=4;x<=13;x++)mark(x,8);
  mark(1,2,'W');
  mark(2,2,'o');
  mark(4,8,roleGlyph[recipient]);
  mark(11,8,'g');
  mark(13,8,'g');

  const second=reuse?at(5,2):at(3,4), third=independent?at(3,6):at(last,2);
  const circuits=[
    {id:'first',color:10,buttons:[at(2,2),at(3,2)]},
    {id:'second',color:12,buttons:reuse?[at(4,2),second]:[second]},
    {id:'third',color:14,buttons:[third]},
    {id:'join',color:11,buttons:[at(11,8)]},
  ];
  const inward=row.mirror?'E':'W',outward=row.mirror?'W':'E';
  const gates=[{circuit:'join',at:at(11,10),direction:inward,closedWhen:'released'}], platforms=[];
  row.interfaces.forEach((mechanism,index)=>{
    const x=5+2*index,circuit=circuits[index].id;
    if(mechanism==='platform'){
      mark(x,8,'~');
      platforms.push({circuit,at:at(x,8),activeWhen:'pressed'});
    }else{
      gates.push({circuit,at:at(x,8),direction:inward,closedWhen:'released'});
      if(mechanism==='piston')gates.push({circuit,at:at(x-1,8),direction:outward,closedWhen:'pressed'});
    }
  });
  const spec={id:row.id,title:'Trois passages et une chambre commune',
    rows:layout.map(cells=>cells.join('')),circuits,gates,platforms};
  return {spec,recipient,load:[at(2,2),at(3,2),second],third,afterSecond:at(8,8),afterThird:at(10,8),
    middle:at(6,8),end:at(11,8),requireSecondSurface:row.interfaces[1]==='platform'};
}

function fixtureFor(row,roles){
  if(row.sequence)return stagedChain(row,roles);
  return row.branch?sharedTwin(row,roles):fixture(row,roles);
}

function sharedTwin(row,roles){
  const layout=Array.from({length:20},()=>Array(20).fill('#'));
  const at=(x,y)=>({x:row.mirror?19-x:x,y});
  const mark=(x,y,glyph='.')=>{layout[y][at(x,y).x]=glyph;};
  const recipient=roles.find(role=>role!=='warrior');
  assert.ok(roles.length===2&&recipient);
  const turning=row.routing==='turn'||row.routing==='turn-detour';
  const detour=row.routing==='detour'||row.routing==='turn-detour';
  const sideRow=turning?5:4;
  for(let x=1;x<=(turning?4:5);x++)mark(x,2);
  for(let x=1;x<=3;x++)mark(x,sideRow);
  if(turning){
    mark(4,1);
    mark(3,3);
    mark(4,3);
  }
  for(let y=3;y<=10;y++)mark(1,y);
  for(let x=1;x<=10;x++)mark(x,10);
  for(let y=8;y<=10;y++)mark(10,y);
  for(let x=4;x<=11;x++)mark(x,8);
  if(detour){
    mark(7,8,'#');
    mark(8,8,'#');
    for(let x=6;x<=9;x++)mark(x,7);
  }
  mark(1,2,'W');
  mark(2,2,'o');
  mark(2,sideRow,'o');
  mark(4,8,roleGlyph[recipient]);
  mark(9,8,'g');
  mark(11,8,'g');

  const second=row.branch==='same'?(turning?at(4,1):at(5,2)):at(3,sideRow);
  const circuits=[
    {id:'first',color:10,buttons:[at(2,2),at(3,2)]},
    {id:'second',color:12,buttons:[second]},
    {id:'join',color:11,buttons:[at(9,8)]},
  ];
  const inward=row.mirror?'E':'W',outward=row.mirror?'W':'E';
  const secondCrossing=at(7,detour?7:8);
  const gates=[
    {circuit:'join',at:at(9,10),direction:inward,closedWhen:'released'},
  ];
  const platforms=[];
  if(row.secondInterface==='platform'){
    mark(7,detour?7:8,'~');
    platforms.push({circuit:'second',at:secondCrossing,activeWhen:'pressed'});
  }else gates.unshift({circuit:'second',at:secondCrossing,direction:inward,closedWhen:'released'});
  if(row.interface==='platform'){
    mark(5,8,'~');
    platforms.push({circuit:'first',at:at(5,8),activeWhen:'pressed'});
  }else gates.push({circuit:'first',at:at(5,8),direction:inward,closedWhen:'released'});
  if(row.interface==='piston')gates.push({circuit:'first',at:at(4,8),direction:outward,closedWhen:'pressed'});
  const spec={id:row.id,title:'Relais de charge et chambre commune',
    rows:layout.map(cells=>cells.join('')),circuits,gates,platforms};
  return {spec,recipient,load:[at(2,2),at(3,2),second],alternateStone:at(2,sideRow),
    middle:at(6,8),end:at(9,8),
    ...(turning?{turnFrom:at(4,2),turnTo:at(4,1)}:{}),
    ...(detour?{waypoint:at(6,7)}:{}),requireSecondSurface:row.secondInterface==='platform'};
}

function fixture(row,roles){
  const layout=Array.from({length:20},()=>Array(20).fill('#'));
  const effective=x=>row.mirror?19-x:x;
  const at=(x,y)=>({x:effective(x),y});
  const mark=(x,y,glyph='.')=>{layout[y][effective(x)]=glyph;};
  const [recipient]=roles.filter(role=>role!=='warrior');
  assert.ok(roles.includes('warrior')&&roles.length===2);
  const independent=row.variant==='independent';
  const first=3,second=independent?3:4+row.gap;
  for(let x=1;x<=second;x++)mark(x,2);
  mark(1,2,'W');
  mark(2,2,'o');
  if(independent){
    mark(1,3);
    for(let x=1;x<=3;x++)mark(x,4);
    mark(2,4,'o');
    mark(2,5,'g');
  }else mark(second-1,2,'g');
  for(let x=4;x<=9;x++)mark(x,8);
  mark(4,8,roleGlyph[recipient]);
  mark(9,8,'g');
  if(!independent)mark(13,4,'o');
  const circuits=[{id:'first',color:10,buttons:[at(first,2)]},{id:'second',color:12,buttons:[at(second,independent?4:2)]}];
  const inward=row.mirror?'E':'W',outward=row.mirror?'W':'E';
  const gates=[{circuit:'second',at:at(7,8),direction:inward,closedWhen:'released'}];
  if(row.variant!=='platform')gates.push({circuit:'first',at:at(5,8),direction:inward,closedWhen:'released'});
  if(row.variant==='piston')gates.push({circuit:'first',at:at(4,8),direction:outward,closedWhen:'pressed'});
  const platforms=[];
  if(row.variant==='platform'){
    mark(5,8,'~');
    platforms.push({circuit:'first',at:at(5,8),activeWhen:'pressed'});
  }
  const spec={id:row.id,title:'Deux fonctions successives pour le même poids',
    rows:layout.map(cells=>cells.join('')),circuits,gates,platforms};
  return {spec,recipient,load:[at(2,2),at(first,2),at(second,independent?4:2)],inactiveLoad:at(13,4),
    middle:at(6,8),end:at(9,8),second,forward:row.mirror?3:4,reverse:row.mirror?4:3};
}

const same=(p,q)=>p.x===q.x&&p.y===q.y;
function physicalProof(core,fixture,variant){
  const model=core.compileLevel(fixture.spec);
  const reset=()=>core.initialState(model);
  const find=(state,kind)=>state.heroes.find(actor=>actor.kind===kind);
  const select=(state,kind)=>{
    const pixel=core.cellToPixel(find(state,kind).at);
    return core.stepDetailed(model,state,6,{x:pixel.x+1,y:pixel.y+1}).state;
  };
  const advance=state=>core.stepDetailed(model,state,fixture.forward).state;
  const first=advance(select(reset(),'warrior'));
  assert.ok(first.stones.some(point=>same(point,fixture.load[1]))&&core.circuitPressed(model,first,'first'));
  if(variant==='independent'){
    const blocked=advance(first);
    assert.ok(blocked.stones.some(point=>same(point,fixture.load[1]))&&!core.circuitPressed(model,blocked,'second'));
    let staged=advance(advance(select(first,fixture.recipient)));
    assert.ok(same(find(staged,fixture.recipient).at,fixture.middle));
    staged=select(staged,'warrior');
    for(const action of [fixture.reverse,2,2,fixture.forward,2])staged=core.stepDetailed(model,staged,action).state;
    assert.ok(staged.stones.some(point=>same(point,fixture.load[1]))&&staged.stones.some(point=>same(point,fixture.load[2])));
    assert.ok(core.circuitPressed(model,staged,'first')&&core.circuitPressed(model,staged,'second'));
    staged=advance(advance(advance(select(staged,fixture.recipient))));
    assert.ok(staged.complete);
    return {distinctWeightAtSecondControl:true,firstWeightStaysInPlace:true,advancingFirstWeightCannotSetSecondControl:true};
  }
  let early=first;
  for(let position=3;position<fixture.second;position++)early=advance(early);
  assert.ok(early.stones.some(point=>same(point,fixture.load[2]))&&core.circuitPressed(model,early,'second'));
  const premature=advance(select(early,fixture.recipient));
  assert.ok(!same(find(premature,fixture.recipient).at,fixture.middle)&&!premature.complete);
  let staged=select(first,fixture.recipient);
  if(variant!=='piston')staged=advance(staged);
  staged=advance(staged);
  assert.ok(same(find(staged,fixture.recipient).at,fixture.middle));
  staged=select(staged,'warrior');
  for(let position=3;position<fixture.second;position++) staged=advance(staged);
  assert.ok(staged.stones.some(point=>same(point,fixture.load[2]))&&staged.stones.some(point=>same(point,fixture.inactiveLoad)));
  assert.ok(!core.circuitPressed(model,staged,'first')&&core.circuitPressed(model,staged,'second'));
  staged=select(staged,fixture.recipient);
  for(let i=0;i<3;i++)staged=advance(staged);
  assert.ok(staged.complete&&same(find(staged,fixture.recipient).at,fixture.end));
  return {firstPlacement:true,consumedBeforeMovingSameLoad:true,secondPlacement:true,earlyMovementBlocked:true};
}

function shortestPhysicalWin(core,test,restriction,ignoreUnusableFacing=false){
  const model=core.compileLevel(test.spec);
  const initial=core.initialState(model);
  const queue=[{state:initial,depth:0,reachedMiddle:false,reachedAfterSecond:false,activatedEarly:false}];
  const early=restriction.startsWith('require-early-');
  if(ignoreUnusableFacing)assert.equal(model.mirrors.length,0);
  const key=entry=>{
    const state=entry.state;
    // Without mirrors, facing and refusal change the view but never the next physical effect.
    const physical=ignoreUnusableFacing?{...state,failed:false,
      heroes:state.heroes.map(actor=>({...actor,facing:null}))}:state;
    return JSON.stringify(physical)+(early
      ?JSON.stringify([entry.reachedMiddle,entry.reachedAfterSecond,entry.activatedEarly]):'');
  };
  const visited=new Set([key(queue[0])]);
  let excluded=0;
  for(let i=0;i<queue.length;i++){
    const {state,depth,reachedMiddle,reachedAfterSecond,activatedEarly}=queue[i];
    if(state.complete){
      if(!early||activatedEarly)
        return {steps:depth,visited:visited.size,excluded};
      continue;
    }
    assert.ok(queue.length<20000,'staged load graph exceeds the audit state cap');
    const commands=(ignoreUnusableFacing?[1,2,3,4]:[1,2,3,4,5]).map(id=>({id}));
    for(const [index,actor] of state.heroes.entries()){
      if(index===state.active||actor.dead)continue;
      const pixel=core.cellToPixel(actor.at);
      commands.push({id:6,data:{x:pixel.x+1,y:pixel.y+1}});
    }
    for(const {id,data} of commands){
      const next=core.stepDetailed(model,state,id,data).state;
      if(next.dead)continue;
      const before=state.heroes.find(actor=>actor.kind===test.recipient).at;
      const after=next.heroes.find(actor=>actor.kind===test.recipient).at;
      const enteredMiddle=!same(before,test.middle)&&same(after,test.middle);
      const enteredAfterSecond=test.afterSecond&&!same(before,test.afterSecond)&&same(after,test.afterSecond);
      const supportActive=core.circuitPressed(model,next,'first');
      const heldByLoad=core.circuitPressed(model,state,'first')
        &&[state,next].every(scene=>scene.stones.some(stone=>same(stone,test.load[1])));
      const movedAroundTurn=restriction==='omit-load-turn'&&state.stones.some(stone=>same(stone,test.turnFrom))
        &&!state.stones.some(stone=>same(stone,test.turnTo))&&next.stones.some(stone=>same(stone,test.turnTo));
      const enteredDetour=restriction==='omit-public-detour'&&!same(before,test.waypoint)&&same(after,test.waypoint);
      const poweredSecond=restriction==='omit-second-power'&&core.circuitPressed(model,next,'second');
      const poweredThird=restriction==='omit-third-power'&&core.circuitPressed(model,next,'third');
      if(movedAroundTurn||enteredDetour||poweredSecond||poweredThird){
        excluded++;
        continue;
      }
      if(restriction==='keep-first-load'&&!next.stones.some(stone=>same(stone,test.load[0])||
        same(stone,test.load[1]))){
        excluded++;
        continue;
      }
      if(enteredMiddle&&supportActive&&
        (restriction==='no-active-support'||restriction==='no-retained-load'&&heldByLoad)){
        excluded++;
        continue;
      }
      const thirdEarly=restriction==='require-early-third'&& !reachedAfterSecond&&!enteredAfterSecond
        ||restriction==='require-early-third-before-first'&&!reachedMiddle&&!enteredMiddle;
      const secondEarly=restriction==='require-early-second'&&!reachedMiddle&&!enteredMiddle;
      const entry={state:next,depth:depth+1,reachedMiddle:reachedMiddle||enteredMiddle,
        reachedAfterSecond:reachedAfterSecond||Boolean(enteredAfterSecond),
        activatedEarly:activatedEarly||Boolean(thirdEarly&&core.circuitPressed(model,next,'third')
          ||secondEarly&&core.circuitPressed(model,next,'second'))};
      const fingerprint=key(entry);
      if(visited.has(fingerprint))continue;
      visited.add(fingerprint);
      queue.push(entry);
    }
  }
  return {steps:null,visited:visited.size,excluded};
}

function auditNecessity(core,test,shared){
  const run=(restriction='')=>shortestPhysicalWin(core,test,restriction,shared);
  return {normal:run(),noRetainedLoad:run('no-retained-load'),
    noActiveSupport:run('no-active-support'),secondBeforeMiddle:run('require-early-second'),
    ...(test.turnFrom?{omitLoadTurn:run('omit-load-turn')}:{}),
    ...(test.waypoint?{omitPublicDetour:run('omit-public-detour')}:{}),
    ...(test.requireSecondSurface||test.third?{omitSecondPower:run('omit-second-power')}:{}),
    ...(test.third?{omitThirdPower:run('omit-third-power'),thirdBeforeSecond:run('require-early-third'),
      thirdBeforeFirst:run('require-early-third-before-first')}:{}),
    ...(shared?{keepFirstLoad:run('keep-first-load')}:{})};
}

async function auditSourceCoverage(profileDirectory, reference){
  assert.match(reference,/^[0-9a-f]{40}$/);
  const archive=new URL('../docs/diagnostics/sic-plan-arbitration/',import.meta.url);
  const source='cycle-30-matrice-sources-ss10-ss25.json';
  const priorFile='cycle-38-registre-compositions.json';
  const sourceRaw=await readFile(new URL(source,archive));
  const priorRaw=await readFile(new URL(priorFile,archive));
  const {levels}=JSON.parse(sourceRaw), prior=JSON.parse(priorRaw);
  assert.equal(levels.length,128);
  assert.equal(prior.sourceSha256,digest(sourceRaw));
  const oldByLevel=new Map(prior.levels.map(row=>[row.game+'/'+row.level,row]));
  const runs=[];
  for(const name of (await readdir(profileDirectory)).filter(name=>name.endsWith('.json')).sort()){
    const {receipt,states}=JSON.parse(await readFile(join(profileDirectory,name)));
    assert.equal(receipt.engine,reference);
    assert.equal(receipt.won,true);
    assert.ok(receipt.trace&&receipt.seal&&states.length>1);
    runs.push(indexHistory({id:receipt.id,states}));
  }
  assert.ok(runs.length&&new Set(runs.map(run=>run.id)).size===runs.length);
  let oldPairs=0, matchedPairs=0, unionPairs=0, completeSequences=0, unionCompleteSequences=0, totalPairs=0;
  const gained=[];
  for(const {game,level,checkpoints} of levels){
    const [initial,...steps]=checkpoints;
    const old=oldByLevel.get(game+'/'+level);
    assert.equal(old.adjacent.length,steps.length-1);
    const additions=[];
    for(let i=0;i<steps.length-1;i++){
      const witness=adjacentWitness(steps[i],steps[i+1],runs);
      totalPairs++;
      if(old.adjacent[i])oldPairs++;
      if(witness)matchedPairs++;
      if(witness||old.adjacent[i])unionPairs++;
      if(witness&&!old.adjacent[i])additions.push({pair:i+1,...witness});
    }
    const complete=completeWitness(initial,steps,runs);
    if(complete)completeSequences++;
    if(complete||old.complete)unionCompleteSequences++;
    if(additions.length||complete)gained.push({game,level,additions,...(complete?{complete}:{})});
  }
  return {engine:reference,source,sourceSha256:digest(sourceRaw),prior:priorFile,priorSha256:digest(priorRaw),
    scope:'archived_checkpoint_signatures_only',profiles:runs.map(run=>run.id),levels:levels.length,
    totalPairs,oldPairs,matchedPairs,unionPairs,completeSequences,unionCompleteSequences,gained};
}

if(mode==='audit-sources'){
  const result=await auditSourceCoverage(input,caseId);
  await save(result);
  const {gained,...summary}=result;
  console.log(JSON.stringify({...summary,gainedLevels:gained.length}));
}else if(['seal-shared-twins','seal-routed-twins','seal-combined-twins','seal-platform-second','seal-three-passages'].includes(mode)){
  const rows=[];
  const arenaCases=mode==='seal-routed-twins'?routedTwinCases:mode==='seal-combined-twins'?combinedTwinCases:
    mode==='seal-platform-second'?platformSecondCases:mode==='seal-three-passages'?chainedCases:sharedTwinCases;
  const selectedBudget=mode==='seal-three-passages'?chainBudget:budget;
  for(const row of arenaCases){
    const {core,roles,digest:kernel}=await originalRuleKernel(row.game);
    const arena=fixtureFor(row,roles);
    const proof=auditNecessity(core,arena,true);
    assert.ok(Number.isInteger(proof.normal.steps)&&proof.normal.steps<=selectedBudget.actions);
    assert.equal(proof.noRetainedLoad.steps,null);
    assert.equal(proof.noActiveSupport.steps,null);
    if(row.sequence){
      assert.equal(proof.omitThirdPower.steps,null);
      assert.equal(proof.omitSecondPower.steps,null);
      if(row.sequence==='reuse'){
        assert.equal(proof.secondBeforeMiddle.steps,null);
        assert.equal(proof.thirdBeforeSecond.steps,null);
      }else{
        assert.ok(Number.isInteger(proof.secondBeforeMiddle.steps));
        assert.ok(Number.isInteger(proof.thirdBeforeSecond.steps));
      }
      if(row.sequence==='independent'){
        assert.equal(proof.keepFirstLoad.steps,proof.normal.steps);
        assert.ok(Number.isInteger(proof.thirdBeforeFirst.steps));
      }else{
        assert.equal(proof.keepFirstLoad.steps,null);
        assert.equal(proof.thirdBeforeFirst.steps,null);
      }
    }else if(row.branch==='same'){
      assert.equal(proof.keepFirstLoad.steps,null);
      assert.equal(proof.secondBeforeMiddle.steps,null);
    }else{
      assert.equal(proof.keepFirstLoad.steps,proof.normal.steps);
      assert.ok(Number.isInteger(proof.secondBeforeMiddle.steps)&&proof.secondBeforeMiddle.steps<=budget.actions);
    }
    if(proof.omitLoadTurn)assert.equal(proof.omitLoadTurn.steps,row.branch==='same'?null:proof.normal.steps);
    if(proof.omitPublicDetour)assert.equal(proof.omitPublicDetour.steps,null);
    if(proof.omitSecondPower)assert.equal(proof.omitSecondPower.steps,null);
    rows.push({...row,kernel,proof});
  }
  await save({budget:selectedBudget,rows});
  console.log(JSON.stringify(rows.map(({id,proof})=>({id,...Object.fromEntries(
    Object.entries(proof).map(([key,result])=>[key,result.steps]))}))));
}else if(mode==='audit-necessity'){
  const raw=await readFile(input);
  const results=[];
  for(const row of JSON.parse(raw).rows){
    const {core,roles,digest:kernel}=await originalRuleKernel(row.game);
    assert.equal(row.kernel,kernel);
    const test=fixtureFor(row,roles);
    results.push({id:row.id,...auditNecessity(core,test,Boolean(row.branch||row.sequence))});
  }
  await save({seal:digest(raw),results});
  console.log(JSON.stringify(results.map(({id,normal,noRetainedLoad,noActiveSupport,secondBeforeMiddle})=>({
    id,shortest:normal.steps,withoutLoad:noRetainedLoad.steps,withoutSupport:noActiveSupport.steps,
    supportAblationStates:noActiveSupport.visited,earlySecond:secondBeforeMiddle.steps
  }))));
}else if(mode==='seal'||mode==='seal-independent'){
  const rows=[];
  for(const item of mode==='seal'?cases:independentCases){
    const {core,roles,digest:kernel}=await originalRuleKernel(item.game);
    rows.push({...item,kernel,proof:physicalProof(core,fixture(item,roles),item.variant)});
  }
  await save({budget,rows});
  console.log(JSON.stringify({sealed:rows.length,variants:[...new Set(rows.map(row=>row.variant))]}));
}else{
  assert.ok(engine);
  const raw=await readFile(input);
  const row=JSON.parse(raw).rows.find(item=>item.id===caseId);
  assert.ok(row);
  const {core,roles,Session,digest:kernel}=await originalRuleKernel(row.game);
  assert.equal(row.kernel,kernel);
  const test=fixtureFor(row,roles);
  const selectedBudget=row.sequence?chainBudget:budget;
  const open=openSyntheticWorld(Session,test.spec);
  const recolor=frame=>frame.map(line=>line.map(ink=>(ink+row.offset)%16));
  const observe=board=>({...board,frame:recolor(board.frame),frames:board.frames.map(recolor),
    palette:board.palette?.map((_,i)=>board.palette[(i-row.offset+16)%16])});
  const world={observe:()=>observe(open.observe()),step:(id,data)=>observe(open.step(id,data)),
    undo:()=>observe(open.undo()),reset:()=>observe(open.reset())};
  const result=await executePublicWorld(world,await loadNative(engine),selectedBudget,{recovery:true});
  const model=core.compileLevel(test.spec);
  const observerCore={ ...core, renderWorld:(world,state)=>recolor(core.renderWorld(world,state)) };
  const first={};
  const analysis=checkpoints(observerCore,model,result.issued,result.recoveries,{requireWin:result.won,onReturn(before,detail,command,turn){
    const after=detail.state,actor=after.heroes.find(actor=>actor.kind===test.recipient);
    if(core.circuitPressed(model,after,'first'))first.firstPressed??=turn;
    if(same(actor.at,test.middle))first.firstConsumed??=turn;
    if(core.circuitPressed(model,after,'second'))first.secondPressed??=turn;
    if(same(actor.at,test.afterSecond??test.end))first.secondConsumed??=turn;
    if((row.branch||row.sequence)&&core.circuitPressed(model,after,'join'))first.sharedRoomOpened??=turn;
    if(test.third){
      if(same(actor.at,test.afterSecond))first.secondSafe??=turn;
      if(core.circuitPressed(model,after,'third'))first.thirdPressed??=turn;
      if(same(actor.at,test.afterThird))first.thirdSafe??=turn;
    }
    if(core.circuitPressed(model,before,'first')&&!core.circuitPressed(model,after,'first')&&!same(actor.at,test.middle))
      first.earlyRelease??=turn;
  }});
  const inspect=analysis.states.map(state=>({held:state.pressure,recipient:state.heroes[test.recipient]}));
  const middle=20*test.middle.y+test.middle.x;
  const end=20*test.end.y+test.end.x;
  const passage=inspect.findIndex(state=>state.held.includes('first')&&state.recipient===middle);
  const stoneAt=({x,y})=>20*y+x;
  const secondExit=test.afterSecond?stoneAt(test.afterSecond):end;
  const final=inspect.findIndex((state,i)=>i>passage&&state.held.includes('second')&&state.recipient===secondExit);
  const thirdExit=test.afterThird?stoneAt(test.afterThird):undefined;
  const thirdPassage=thirdExit===undefined?-1:
    inspect.findIndex((state,i)=>i>final&&state.held.includes('third')&&state.recipient===thirdExit);
  const stoneStates=analysis.states.map(state=>state.materials.stones);
  const lastStones=stoneStates.at(-1);
  const materialBinding=row.sequence
    ?{firstSiteOccupied:passage>=0&&stoneStates[passage].includes(stoneAt(test.load[1])),
      secondSiteOccupied:final>=0&&stoneStates[final].includes(stoneAt(test.load[2])),
      thirdSiteOccupied:thirdPassage>=0&&stoneStates[thirdPassage].includes(stoneAt(test.third)),
      firstRetainedAtThird:thirdPassage>=0&&stoneStates[thirdPassage].includes(stoneAt(test.load[1])),
      secondRetainedAtThird:thirdPassage>=0&&stoneStates[thirdPassage].includes(stoneAt(test.load[2]))}
    :row.branch==='same'
    ?{inactiveBranchStayed:stoneStates.every(stones=>stones.includes(stoneAt(test.alternateStone))),
      firstSiteOccupied:passage>=0&&stoneStates[passage].includes(stoneAt(test.load[1])),
      reusedAtSecond:final>=0&&stoneStates[final].includes(stoneAt(test.load[2]))}
    :row.branch==='distinct'
    ?{firstKeptWhenSecondUsed:final>=0&&stoneStates[final].includes(stoneAt(test.load[1])),
      otherLoadAtSecond:final>=0&&stoneStates[final].includes(stoneAt(test.load[2]))}
    :row.variant==='independent'
    ?{distinctWeightsRetained:lastStones.includes(stoneAt(test.load[1]))&&lastStones.includes(stoneAt(test.load[2]))}
    :{spectatorStayed:stoneStates.every(stones=>stones.length===2&&stones.includes(stoneAt(test.inactiveLoad))),
      firstSiteOccupied:passage>=0&&stoneStates[passage].includes(stoneAt(test.load[1])),
      secondSiteOccupied:final>=0&&stoneStates[final].includes(stoneAt(test.load[2]))};
  const receipt={id:row.id,engine,budget:selectedBudget,seal:digest(raw),won:result.won,operations:result.operations,
    recoveries:result.recoveries.length,reason:result.reason,trace:result.trace,first,
    certifiedOrder:passage>=0&&final>passage&&(!test.third||thirdPassage>final),
    materialBinding};
  await save(receipt);
  if(profilePath&&receipt.won)
    await writeFile(profilePath,JSON.stringify({receipt,states:analysis.states})+'\n');
  console.log(JSON.stringify(receipt));
}
