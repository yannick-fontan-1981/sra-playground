import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash, v6Canonical } from '../src/logos-engine/v6-native-observer.ts';
import { createSs06Backend } from '../src/games/sinking-star-ss06.ts';
import { createSs07Backend } from '../src/games/sinking-star-ss07.ts';
import { createSs08Backend } from '../src/games/sinking-star-ss08.ts';
import { cellToPixel, compileLevel } from '../experiments/sinking-star-ss08/src/core.ts';
import { SS08_LEVELS } from '../experiments/sinking-star-ss08/src/levels.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { relayGateClosed } from '../src/sic/observed-relay-plan.ts';
import { sicObservedGameOver, sicObservedMotionCycle, sicObservedUnplannedMaterialLoss } from '../src/logos-engine/v6-native-types.ts';
import { linkedSpec, programAt } from '../scripts/sic-linked-cascade-worlds.mjs';
import { loadRosterPhysics, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

type Point = readonly [number, number];
const same = (a: Point,b: Point) => a[0]===b[0] && a[1]===b[1];
const add = (a: Point,b: Point): Point => [a[0]+b[0],a[1]+b[1]];

test('a peer framed by a piston remains a selectable actor in a sparse scene', async () => {
  const core=await loadRosterPhysics(), graph=programAt(173);
  const spec=linkedSpec({...graph,layers:graph.layers.slice(0,3)},1);
  const withoutVisibleGate={...spec,gates:spec.gates.filter(gate=>gate.at.x!==8||gate.at.y!==2)};
  for(const offset of [0,5,11]){
    const recolor=(ink:number)=>(ink+offset)%16;
    for(const [fixture,shouldRecognize] of [[spec,true],[withoutVisibleGate,false]] as const){
      const board=playRosterWorld(core,fixture).observe();
      const rows=board.frame.map((row:number[])=>row.map(recolor));
      const observation=await measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
        level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:board.availableActionIds.map((id:number)=>'ACTION'+id)},0,'framed-actor');
      const family=createObservedActorComposition();
      const offer=await family.propose(observation,rows,[],48);
      if(!shouldRecognize){
        assert.equal(family.state().shape,undefined);
        assert.equal(offer,null);
        continue;
      }
      assert.deepEqual(family.state().shape?.inks,[recolor(8),recolor(14)].sort((a,b)=>a-b));
      assert.equal(offer?.actions[0]?.action_ref,'ACTION6');
    }
  }
});

test('a covered control keeps the real companion distinct from reflection previews', async () => {
  const board = createSs08Backend().dispatch({ type: 'load', code: 'SS08', level: 1 });
  const gate = cellToPixel(compileLevel(SS08_LEVELS[0]!).gates[0]!.at);
  for (const offset of [0, 5, 11]) {
    const palette = (ink: number) => (ink + offset) % 16;
    const run = async (rows: number[][]) => {
      const family = createObservedActorComposition();
      const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows),
        level: 1, levels_completed: 0, state: 'NOT_FINISHED',
        available_action_refs: board.availableActionIds.map(id => 'ACTION' + id) }, 0, 'covered-control');
      await family.propose(observation, rows, [], 80);
      return family.state();
    };
    const rows = board.frame.map(row => row.map(palette));
    const recognized = await run(rows);
    assert.deepEqual(recognized.shape?.inks, [palette(12), palette(15)].sort((a, b) => a - b));
    assert.equal(recognized.plates.length, 1);

    // Remove only the matching tint on the gate, leaving the two bodies intact.
    const altered = rows.map(row => [...row]);
    for (let y = gate.y; y < gate.y + 3; y++) for (let x = gate.x; x < gate.x + 3; x++) {
      if (altered[y]![x] === palette(0)) altered[y]![x] = palette(6);
    }
    assert.notDeepEqual(altered, rows);
    const unbound = await run(altered);
    assert.ok(!unbound.shape?.inks.includes(palette(15)));
  }
});

function habitat(pitch: number, inks: readonly number[], commands: readonly [string,Point][],
  secondary: 'withdrawal' | 'activation', options: { rejectSelection?: boolean; duplicatePeer?: boolean; level?: number; offset?: Point; hideGoals?: boolean; pressure?: Point; loadPositions?: readonly Point[]; idleSolo?:boolean; destinationGroups?:readonly (readonly Point[])[];
    walls?:readonly Point[]; rejectPush?:boolean; pressureGate?:{cell:Point; unresponsive?:boolean; delay?:number};
    destinationColors?:readonly number[];
    objects?:readonly {cell:Point;paint:(x:number,y:number)=>number}[] } = {}) {
  const span = 12, alignment = 1, floor = 2, background = 3, cargoInk = 5, inset = 6;
  const marker = 7, destination = 8;
  const actorOrigins: Point[] = [[2,3],[2,7],[2,5],[2,9]];
  const actors=actorOrigins.slice(0,inks.length).map(p=>add(p,options.offset??[0,0]));
  const cargoOrigins: Point[] = [[4,3],[4,7]];
  const cargo=(options.loadPositions??cargoOrigins).map(p=>add(p,options.offset??[0,0]));
  let active = 0, facing: Point = [0,-1], revision = 0, pressedAt=Infinity;
  let present=new Set(actors.map((_,i)=>i));
  const contactCommand=commands.find(([name])=>name==='ACTION5') && !commands.find(([name])=>name==='ACTION4') ? 'ACTION4' : 'ACTION5';
  const available = [...commands.map(([name])=>name),contactCommand,'ACTION6'];
  const floorAt = ([x,y]:Point)=>x>=1&&x<=8&&y>=1&&y<=9&&!options.walls?.some(wall=>same(wall,[x,y]));
  const gateOpen=()=>!!options.pressure&&!options.pressureGate?.unresponsive
    && actors.some((actor,index)=>present.has(index)&&same(actor,options.pressure!))
    && revision>=pressedAt+(options.pressureGate?.delay??0);
  const observed = async () => {
    const edge=span*pitch+2, middle=(pitch-1)/2;
    const rows=Array.from({length:edge},()=>Array(edge).fill(background) as number[]);
    const tile=(p:Point, paint:(x:number,y:number)=>number)=>{
      for(let y=0;y<pitch;y++) for(let x=0;x<pitch;x++) {
        rows[p[1]*pitch+y+alignment]![p[0]*pitch+x+alignment]=paint(x,y);
      }
    };
    for(let y=0;y<span;y++) for(let x=0;x<span;x++) if(floorAt([x,y]))tile([x,y],()=>floor);
    const groups=options.destinationGroups??[[[10,2],[10,9]] as const];
    if(!options.hideGoals)for(const [index,group] of groups.entries())for(const p of group)
      tile(p,(x,y)=>x===middle&&y===middle?floor:options.destinationColors?.[index]??destination+index*3);
    if(options.pressure)tile(options.pressure,(x,y)=>x===middle&&y===middle?marker:x===middle||y===middle?12:floor);
    if(options.pressureGate)tile(options.pressureGate.cell,(x,y)=>{
      if(x===middle&&y===middle)return gateOpen()?floor:12;
      if(x===middle||y===middle)return x===middle&&y===0?(gateOpen()?floor:13):marker;
      return 13;
    });
    for(const p of cargo)tile(p,(x,y)=>x===middle&&y===middle?inset:cargoInk);
    for(const object of options.objects??[])tile(object.cell,object.paint);
    for(const [i,p] of actors.entries()){
      if(!present.has(i))continue;
      tile(p,(x,y)=>{
        if(x!==middle&&y!==middle)return floor;
        if(i===active&&!(options.idleSolo&&present.size===1)&&x===middle+facing[0]*middle&&y===middle+facing[1]*middle)return marker;
        return inks[i]!;
      });
    }
    if(options.duplicatePeer)tile([6,6],(x,y)=>x===middle||y===middle?inks[1]:floor);
    const level=options.level??1;
    const packet={frame_rows:rows, frame_hash:await publicFrameHash(rows), level, levels_completed:level-1,
      state:'NOT_FINISHED',available_action_refs:present.size===1?available.filter(action=>action!=='ACTION6'):available};
    return {packet, observation:await measureNativeObservation(packet,revision,'actor-fixture')};
  };
  const perform=(action: {action_ref:string;data:Readonly<Record<string,number>>})=>{
    revision++;
    const {action_ref, data}=action;
    if(action_ref==='ACTION6'){
      const address:Point=[Math.floor((data.x!-alignment)/pitch),Math.floor((data.y!-alignment)/pitch)];
      const index=actors.findIndex(p=>same(p,address));
      if(index>=0&&present.has(index)&&!options.rejectSelection)active=index;
      return;
    }
    const origin=actors[active]!;
    const dir=commands.find(([name])=>name===action_ref)?.[1];
    if(!dir){
      if(active===1&&secondary==='activation'){
        const adjacent=cargo.findIndex(p=>Math.abs(p[0]-origin[0])+Math.abs(p[1]-origin[1])===1);
        const load=cargo[adjacent];
        if(load) {
          const landing: Point = [load[0]+1,load[1]];
          if(floorAt(landing)&&!cargo.some(p=>same(p,landing))&&!actors.some(p=>same(p,landing)))cargo[adjacent]=landing;
        }
      }
      return;
    }
    facing=dir;
    const dest=add(origin,dir);
    if(!floorAt(dest)||actors.some((p,i)=>present.has(i)&&same(p,dest))||options.objects?.some(object=>same(object.cell,dest)))return;
    if(options.pressureGate&&same(dest,options.pressureGate.cell)&&!gateOpen())return;
    const load=cargo.findIndex(p=>same(p,dest));
    if(load>=0){
      const landing=add(dest,dir);
      if(options.rejectPush||active===1||!floorAt(landing)||cargo.some(p=>same(p,landing))||actors.some(p=>same(p,landing)))return;
      cargo[load]=landing;
    }else if(active===1&&secondary==='withdrawal'){
      const behind=add(origin,[-dir[0],-dir[1]]);
      const pulled=cargo.findIndex(p=>same(p,behind));
      if(pulled>=0)cargo[pulled]=origin;
    }
    actors[active]=dest;
    if(options.pressure&&same(dest,options.pressure))pressedAt=revision;
  };
  return { observed, perform, setRoster(indices:number[]) {
    present=new Set(indices);
    if(!present.has(active))active=indices[0]!;
    revision++;
  } };
}

async function study(game: ReturnType<typeof habitat>, secondInk: number, limit=55) {
  const family=createObservedActorComposition();
  const contact=new Set<string>();
  let actions=0, declinedSelections=0;
  while(actions<limit) {
    const before=await game.observed();
    const offer=await family.propose(before.observation,before.packet.frame_rows,[],limit-actions);
    if(!offer)break;
    for(const [i,command] of offer.actions.entries()) {
      const prior=await game.observed();
      const bound=await family.before(offer,i,prior.packet,prior.observation);
      if(!bound.admitted)break;
      game.perform(command);
      actions++;
      const after=await game.observed();
      const result=await family.after(offer,i,prior.observation,after.observation,prior.packet.frame_rows,after.packet.frame_rows);
      await family.record(prior.observation,after.observation,command,prior.packet.frame_rows,after.packet.frame_rows,offer,i,[]);
      if(command.action_ref==='ACTION6'&&result.matched===false)declinedSelections++;
      const role=family.state().roles[secondInk];
      for(const key of Object.keys(role?.effects??{}))contact.add(key);
      if(result.seal_prefix)break;
    }
    if(contact.size)break;
  }
  return {state:family.state(),contact,actions,declinedSelections};
}

const directions: readonly [string,Point][] = [
  ['ACTION1',[0,-1]],['ACTION2',[0,1]],['ACTION3',[-1,0]],['ACTION4',[1,0]],
];
const permuted: readonly [string,Point][] = [
  ['ACTION3',[0,-1]],['ACTION1',[0,1]],['ACTION5',[-1,0]],['ACTION2',[1,0]],
];

for (const fixture of [
  {pitch:3, inks:[6,14] as const, motors:directions, offset:[0,0] as Point},
  {pitch:5, inks:[11,9] as const, motors:permuted, offset:[1,0] as Point},
]) test('plans and measures element tests through the actor interface at pitch '+fixture.pitch, async()=>{
  const makeGame=()=>habitat(fixture.pitch,fixture.inks,fixture.motors,'activation',{offset:fixture.offset});
  const game=makeGame(), entry=await game.observed(), family=createObservedActorComposition();
  const offer=await family.propose(entry.observation,entry.packet.frame_rows,[],20);
  assert.ok(offer);
  const cmd=offer.actions[0]!, observation=entry.observation;
  const key=JSON.stringify([observation.level_epoch,observation.frame_hash,observation.available_action_refs,cmd.action_ref,cmd.data]);
  // Recreate public returns from the same checkpoint with distinct observation revisions.
  const samples=[];
  for(let n=0;n<3;n++){
    const branch=makeGame();
    for(let i=0;i<n;i++)branch.setRoster([0,1]);
    assert.equal((await branch.observed()).observation.frame_hash,observation.frame_hash);
    branch.perform(cmd);
    const result=(await branch.observed()).observation;
    samples.push({reference:result.observation_ref,observation:result.frame_hash,availableAfter:result.available_action_refs});
  }
  family.restore({...family.state(),repeatedTransitions:{[key]:samples}});
  const trial=await family.propose(observation,entry.packet.frame_rows,[],20);
  assert.equal(trial?.offer.battery?.phase,'measure');
  assert.ok(trial.offer.battery.alternatives>0);
  assert.ok(trial.offer.battery.prediction);
  assert.deepEqual(JSON.parse(JSON.stringify(trial.offer.battery)),trial.offer.battery);
  assert.ok((await family.before(trial,0,entry.packet,observation)).admitted);
  game.perform(trial.actions[0]!);
  const after=await game.observed();
  await family.record(observation,after.observation,trial.actions[0]!,entry.packet.frame_rows,after.packet.frame_rows,trial,0,[]);
  const memory=family.state().battery!;
  assert.deepEqual(JSON.parse(JSON.stringify(memory)),memory);
  const row=memory.rows[trial.offer.battery.from]!;
  assert.ok(row.elements.filter(element=>element.startsWith('actor@')).length>=2);
  assert.ok(row.elements.some(element=>element.startsWith('load@')));
  assert.equal(Object.values(row.results)[0]!.evidence,after.observation.observation_ref);
  const resumed=createObservedActorComposition();
  resumed.restore(structuredClone(family.state()));
  assert.deepEqual(resumed.state().battery,memory);
});

for(const fixture of [
  { pitch:3, inks:[6,14] as const, motors:directions, loop:['ACTION1','ACTION2'], across:'ACTION4' },
  { pitch:5, inks:[11,9] as const, motors:permuted, loop:['ACTION3','ACTION1'], across:'ACTION2' },
]) test('recovers a repeated displacement with actor pitch '+fixture.pitch,async()=>{
  const game=habitat(fixture.pitch,fixture.inks,fixture.motors,'activation',{pressure:[3,2]});
  const family=createObservedActorComposition();
  const entry=await game.observed();
  await family.propose(entry.observation,entry.packet.frame_rows,[],40);
  async function apply(action_ref:string){
    const before=await game.observed(),command={action_ref,data:{}};
    game.perform(command);
    const after=await game.observed();
    await family.observePublicOutcome!(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows);
    return family.requestedStopReason!(after.observation);
  }
  await apply(fixture.loop[0]!);
  await apply(fixture.loop[0]!);
  for(let n=0;n<7;n++)assert.equal(await apply(fixture.loop[0]!),null);
  await apply(fixture.loop[1]!);
  await apply(fixture.across);
  for(let n=0;n<5;n++)assert.equal(await apply(fixture.loop[n%2]!),null);
  assert.equal(await apply(fixture.loop[1]!),sicObservedMotionCycle);
  const stopped=await game.observed();
  const recovery=family.stateAfterLevelReset!(entry.observation,entry.packet.frame_rows,undefined,sicObservedMotionCycle);
  assert.ok(recovery);
  assert.equal(family.requestedStopReason!(stopped.observation),sicObservedMotionCycle);
  family.restore(recovery);
  await family.propose(stopped.observation,stopped.packet.frame_rows,[],40);
  for(let n=0;n<6;n++)assert.equal(await apply(fixture.loop[n%2]!),null);
});

test('distinguishes a pushing role from a withdrawal interaction on a differently scaled board', async () => {
  const result=await study(habitat(5,[11,9],permuted,'withdrawal'),9);
  assert.ok(result.state.roles[11]?.capacity>=1);
  assert.ok(result.state.selections[9]);
  assert.ok([...result.contact].some(key=>key.startsWith('test_displacement_on_withdrawal:')));
});

test('discovers the interaction of an independent command for another selectable actor', async () => {
  const result=await study(habitat(3,[9,10],directions,'activation'),10);
  assert.ok(result.state.roles[9]?.capacity>=1);
  assert.ok(result.state.selections[10]);
  assert.ok(result.contact.has('test_unmeasured_command_near_object:ACTION5'), JSON.stringify({actions:result.actions,contact:[...result.contact],roles:result.state.roles, directions:result.state.directions.map(d=>[d.action,d.axis])}));
});

test('a click that fails to transfer the selection never proves a second role', async () => {
  const result=await study(habitat(3,[9,10],directions,'activation',{rejectSelection:true}),10,30);
  assert.ok(result.declinedSelections>0);
  assert.equal(result.state.selections[10],undefined);
  assert.equal(result.contact.size,0);
});


test('equally plausible matches do not establish a unique second actor', async () => {
  const variant=habitat(3,[9,10],directions,'activation',{duplicatePeer:true});
  const {observation,packet}=await variant.observed();
  const family=createObservedActorComposition();
  assert.equal(await family.propose(observation,packet.frame_rows,[],20),null);
});

test('binds three distinct bodies on a cold start without assuming roles for their controls', async () => {
  for (const [pitch, inks] of [[3, [9, 10, 14]], [5, [11, 13, 15]]] as const) {
    const variant = habitat(pitch, inks, directions, 'activation', { offset: [1, -1] });
    const { observation, packet } = await variant.observed();
    const family = createObservedActorComposition();
    const decision = await family.propose(observation, packet.frame_rows, [], 20);
    assert.ok(decision);
    assert.deepEqual(family.state().shape?.inks, inks);
    assert.deepEqual(family.state().roles, {});
    assert.deepEqual(family.state().directions, []);
  }
});

test('an ambiguous body color does not suppress the identifiable active and inactive bodies', async () => {
  const variant = habitat(3, [9, 10, 14], directions, 'activation', { duplicatePeer: true });
  const { observation, packet } = await variant.observed();
  const family = createObservedActorComposition();
  assert.ok(await family.propose(observation, packet.frame_rows, [], 20));
  assert.deepEqual(family.state().shape?.inks, [9, 14]);
});

test('keeps a peer under a verified selection rim and rejects an unrelated rim', async () => {
  const fixture=habitat(3,[9,10],directions,'activation',{loadPositions:[]});
  const family=createObservedActorComposition();
  const entry=await fixture.observed();
  const plan=await family.propose(entry.observation,entry.packet.frame_rows,[],20);
  assert.ok(plan);
  const history=family.state();
  family.restore({...history,relayField:{floor:[],water:[],waterInks:{},plate:null,gates:[],arms:[],goals:[],
    measuredMobileSupport:true}});
  const selection={action_ref:'ACTION6',data:{x:8,y:23}};
  const proposed={...plan,actions:[selection],steps:[{action:selection,from:'2,3' as const,actor:9,select:10}]};
  fixture.perform(selection);
  const selected=await fixture.observed();
  for(const [pigment,matched] of [[10,true],[11,false]] as const){
    const rows=selected.packet.frame_rows.map(row=>row.slice());
    rows[10]![9]=pigment;
    rows[12]![9]=pigment;
    const packet={...selected.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
    const observation=await measureNativeObservation(packet,1,'actor-fixture');
    const verdict=await family.after(proposed,0,entry.observation,observation,entry.packet.frame_rows,rows);
    assert.equal(verdict.matched,matched);
  }
});

test('rebinds a known peer under the active actor rim without a mobile support plan', async () => {
  const fixture=habitat(3,[9,10],directions,'activation',{loadPositions:[]});
  const family=createObservedActorComposition();
  const entry=await fixture.observed();
  await family.propose(entry.observation,entry.packet.frame_rows,[],20);
  const history=family.state();
  assert.deepEqual(history.shape?.inks,[9,10]);
  assert.ok(history.transfer);
  const known={moved:true,contact:false,capacity:0,effects:{}};
  const anchored={...history,shape:{...history.shape!,inks:[9]},
    transfer:{...history.transfer!,roles:{'9':known,'10':known}}};
  const verifiedRoster={colors:['9','10'],observation:entry.observation.observation_ref,boundary:'confirmed-boundary'};
  const cases=[
    {rim:11,duplicate:false,certified:true,review:true,expected:[9]},
    {rim:9,duplicate:false,certified:true,review:true,expected:[9,10]},
    {rim:9,duplicate:true,certified:true,review:true,expected:[9]},
    {rim:9,duplicate:false,certified:false,review:true,expected:[9]},
    {rim:9,duplicate:false,certified:true,review:false,expected:[9]},
  ];
  for(const {rim,duplicate,certified,review,expected} of cases){
    const rows=entry.packet.frame_rows.map(row=>row.slice());
    rows[22]![9]=rim;
    rows[24]![9]=rim;
    if(duplicate){
      for(let y=0;y<3;y++)for(let x=0;x<3;x++)rows[16+y]![13+x]=rows[22+y]![7+x]!;
    }
    const packet={...entry.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
    const observation=await measureNativeObservation(packet,1,'actor-fixture');
    family.restore(structuredClone({...anchored,transfer:{...anchored.transfer,...(certified?{verifiedRoster}:{})},
      rosterReviewAt:review?observation.observation_ref:entry.observation.observation_ref}));
    await family.propose(observation,rows,[],20);
    assert.deepEqual(family.state().shape?.inks,expected);
    assert.equal(family.state().relayField?.measuredMobileSupport,undefined);
  }
});

test('retains the measured mobile support when its substrate is absent from the terrain map', async () => {
  const site=[4,5] as const;
  const support=[14,13,14,13,14,13,14,13,14];
  const fixture=habitat(3,[9,11],directions,'activation',{
    loadPositions:[],objects:[{cell:site,paint:(x,y)=>support[y*3+x]!}],
  });
  const {observation,packet}=await fixture.observed();
  const family=createObservedActorComposition();
  const plan=await family.propose(observation,packet.frame_rows,[],20);
  assert.ok(plan);
  family.restore({...family.state(),relayField:{floor:[],water:[],waterInks:{},plate:null,gates:[],arms:[],goals:[],
    measuredMobileSupport:true,mobileSupportImprint:support.join(',')}});
  const pose={actors:[3*64+2,7*64+2],loads:[],reflectors:[],supports:[site[1]*64+site[0]]};
  const action={action_ref:'ACTION1',data:{}};
  const proposed={...plan,actions:[action],steps:[{action,from:'2,3' as const,actor:9,
    relay:{actor:0,action:'ACTION1',before:pose,after:pose,projected:[]}}]};
  assert.equal((await family.before(proposed,0,packet,observation)).admitted,true);
  const changed=packet.frame_rows.map(row=>row.slice());
  changed[site[1]*3+1]![site[0]*3+1]=2;
  assert.equal((await family.before(proposed,0,{...packet,frame_rows:changed},observation)).admitted,false);
});

test('rebinds verified roles after the same motifs change positions on the next level', async () => {
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  const next=habitat(3,[9,10],directions,'activation',{level:2,offset:[1,-1]});
  const {observation,packet}=await next.observed();
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const proposal=await family.propose(observation,packet.frame_rows,[],45);
  assert.ok(proposal);
  assert.notEqual(proposal.offer.kind,'calibrate_actor_action');
  assert.ok(family.state().roles[9]?.capacity>=1);
  assert.ok(family.state().roles[10]?.effects['test_unmeasured_command_near_object:ACTION5']);
  const guard=await family.before(proposal,0,packet,observation);
  assert.equal(guard.admitted,true);
  next.perform(proposal.actions[0]!);
  const returned=await next.observed();
  assert.notEqual((await family.after(proposal,0,observation,returned.observation,packet.frame_rows,returned.packet.frame_rows)).matched,false);
});
for(const fixture of [{pitch:3,inks:[9,10] as const,motors:directions},
  {pitch:5,inks:[11,9] as const,motors:permuted}])test('a role can disappear and return with pitch '+fixture.pitch,async()=>{
  const {pitch,inks,motors}=fixture;
  const prior=await study(habitat(pitch,inks,motors,'activation'),inks[1]);
  const returnedEvidence=Object.values(prior.state.transfer!.roles[String(inks[1])]!.effects);
  assert.ok(returnedEvidence.length);
  const board=habitat(pitch,inks,motors,'activation',{level:2,offset:[1,-1],idleSolo:pitch===5});
  const family=createObservedActorComposition();
  family.restore(prior.state);
  board.setRoster([0]);
  const first=await board.observed();
  const plan=await family.propose(first.observation,first.packet.frame_rows,[],25);
  assert.ok(plan&&plan.offer.kind!=='calibrate_actor_action');
  assert.equal((await family.before(plan,0,first.packet,first.observation)).admitted,true);
  assert.deepEqual(family.state().shape?.inks,[inks[0]]);
  assert.ok(family.state().roles[inks[0]]?.capacity);
  assert.deepEqual(Object.values(family.state().transfer!.roles[String(inks[1])]!.effects),returnedEvidence);
  board.perform(plan.actions[0]!);
  const moved=await board.observed();
  assert.equal((await family.after(plan,0,first.observation,moved.observation,first.packet.frame_rows,moved.packet.frame_rows)).matched,true);
  board.setRoster([0,1]);
  const reunited=await board.observed();
  await family.propose(reunited.observation,reunited.packet.frame_rows,[],25);
  assert.equal(family.state().shape?.inks.length,2);
  assert.deepEqual(Object.values(family.state().roles[inks[1]]!.effects),returnedEvidence);
  board.setRoster([1]);
  const remaining=await board.observed();
  await family.propose(remaining.observation,remaining.packet.frame_rows,[],25);
  assert.deepEqual(family.state().shape?.inks,[inks[1]]);
  assert.ok(family.state().transfer!.roles[String(inks[0])]?.capacity);
  const replacement=await habitat(pitch,[inks[0],15],motors,'activation',{level:3,offset:[1,-1]}).observed();
  await family.propose(replacement.observation,replacement.packet.frame_rows,[],25);
  assert.ok(family.state().roles[inks[0]]?.capacity);
  assert.ok(!family.state().roles[15]?.contact);
  assert.deepEqual(Object.values(family.state().transfer!.roles[String(inks[1])]!.effects),returnedEvidence);
  const ambiguous=habitat(pitch,inks,motors,'activation',{level:4,duplicatePeer:true});
  ambiguous.setRoster([1]);
  const duplicate=await ambiguous.observed();
  assert.equal(await family.propose(duplicate.observation,duplicate.packet.frame_rows,[],25),null);
});

async function playArrangement(game:ReturnType<typeof habitat>,family:ReturnType<typeof createObservedActorComposition>,until:number,
  expectPreparation=true) {
  for(let trial=0;trial<60;trial++){
    const first=await game.observed();
    const proposal=await family.propose(first.observation,first.packet.frame_rows,[],70);
    assert.ok(proposal);
    assert.equal(proposal.offer.kind,'test_complete_destination_arrangement');
    let executed=0;
    for(const [index,action] of proposal.actions.entries()){
      const before=await game.observed();
      assert.equal((await family.before(proposal,index,before.packet,before.observation)).admitted,true);
      game.perform(action);executed++;
      const after=await game.observed();
      const result=await family.after(proposal,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,proposal,index,[]);
      assert.ok(result.matched);
      if(result.seal_prefix)break;
    }
    assert.ok(executed);
    if(trial===0&&expectPreparation)assert.equal(Object.keys(family.state().arrangements??{}).length,0,'A partial position or a selection is not a set trial');
    if(Object.keys(family.state().arrangements??{}).length===until)return;
  }
  assert.fail('Reachable complete arrangements were not exhausted');
}

test('tries all reachable assignments for two equally sized destination groups',async()=>{
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const game=habitat(3,[9,10],directions,'activation',{
    level:2,loadPositions:[],destinationGroups:[[[3,3],[3,7]],[[4,3],[4,7]]],
  });
  await playArrangement(game,family,4);
  const placements=Object.keys(family.state().arrangements!);
  assert.equal(new Set(placements.map(key=>JSON.parse(key).map(([,cell]:[number,string])=>cell).sort().join('|'))).size,2);
});

test('treats the positions of three known actors as one common criterion',async()=>{
  const first=await study(habitat(5,[9,10],permuted,'activation'),10);
  const additional=await study(habitat(5,[9,14],permuted,'activation'),14);
  first.state.transfer!.roles['14']=additional.state.transfer!.roles['14']!;
  const family=createObservedActorComposition();
  family.restore(first.state);
  const game=habitat(5,[9,10,14],permuted,'activation',{
    level:2,loadPositions:[],destinationGroups:[[[3,3],[3,7],[3,5]]],
  });
  await playArrangement(game,family,1);
  assert.equal(JSON.parse(Object.keys(family.state().arrangements!)[0]!).length,3);
});

test('plans a distant assignment of four actors and verifies each executed leg',async()=>{
  const first=await study(habitat(3,[9,10],directions,'activation'),10);
  for(const ink of [14,15]){
    const additional=await study(habitat(3,[9,ink],directions,'activation'),14);
    first.state.transfer!.roles[String(ink)]=additional.state.transfer!.roles[String(ink)]!;
  }
  const family=createObservedActorComposition();
  family.restore(first.state);
  const destinations=[[8,3],[8,7],[8,5],[8,9]] as const;
  const game=habitat(3,[9,10,14,15],directions,'activation',{
    level:2,loadPositions:[],destinationGroups:[destinations],
  });
  await playArrangement(game,family,1);
  const [result]=Object.keys(family.state().arrangements!);
  assert.deepEqual(JSON.parse(result!).map(([,cell]:[number,string])=>cell).sort(),destinations.map(point=>point.join(',')).sort());
});

const mirroredPresentations = [
  {name:'horizontal reflection, new colors and reordered inputs', flipX:true, flipY:false, colors:3, inputs:[3,5,2,1,4], alternateOccupant:false},
  {name:'vertical reflection, a changed occupant motif and a different interaction command', flipX:false, flipY:true, colors:7, inputs:[5,2,4,3,1], alternateOccupant:true},
] as const;

for(const presentation of mirroredPresentations)test('reuses traction, coordinates reflectors and transports an independent subject with '+presentation.name,async()=>{
  const game=createSs07Backend(),family=createObservedActorComposition();
  let board=await game.dispatch({type:'load',code:'SS07',level:1}), revision=0;
  let inherited=false, rejectedUnchangedMirror=false, rejectedUnseenGate=false, rejectedWrongGate=false;
  let verifiedThird=false, completedBeforeSubject=0, transfers=0, pressedWithSubject=false, rejectedMissingSubjectPreview=false, rejectedStaticSubject=false;
  let verifiedSixth=false, completedBeforeCircuits=0, sawSubjectsBeforeTrial=false, recoveredAfterTrial=false;
  let verifiedSeventh=false, verifiedEighth=false, beforeEighth=0;
  let remoteTrial=false, preparedBridge=false, rejectedMissingPlatform=false;
  const testedControls=new Set<number>();
  const show=async()=>{
    let frame=board.frame.map(row=>[...row]);
    if((board.level===6||board.level===7)&&presentation.alternateOccupant){
      // Change the independent subject's interior and outline, including its
      // visible interior under the pressed marker. Keep the environment real.
      for(let y=2;y<62;y+=3)for(let x=2;x<62;x+=3){
        const inner=[[1,0],[0,1],[1,1],[2,1],[1,2]] as const;
        if(!inner.every(([dx,dy],i)=>frame[y+dy]![x+dx]===(i===2?8:5)))continue;
        const plain=[[0,0],[2,0],[0,2],[2,2]].every(([dx,dy])=>frame[y+dy]![x+dx]===8);
        for(const [i,[dx,dy]] of inner.entries())frame[y+dy]![x+dx]=[5,8,8,15,5][i]!;
        if(plain)frame[y]![x+2]=15;
      }
    }
    frame=frame.map(row=>row.map(value=>(value+presentation.colors)%16));
    if(presentation.flipX)frame=frame.map(row=>row.reverse());
    if(presentation.flipY)frame.reverse();
    const packet={frame_rows:frame,frame_hash:await publicFrameHash(frame),level:board.level,levels_completed:board.levelsCompleted,
      state:board.state,available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
    return {packet,observation:await measureNativeObservation(packet,revision,'withdrawal-campaign')};
  };
  while((!verifiedThird&&board.level<=3||board.level===6&&!verifiedSixth||board.level>=7&&!verifiedEighth)&&revision<530){
    const first=await show(), level=board.level;
    const offer=await family.propose(first.observation,first.packet.frame_rows,[],530-revision);
    assert.ok(offer,`Missing composition at level ${level}, after ${revision} actions`);
    if(level>=2){
      assert.notEqual(offer.offer.kind,'calibrate_actor_action');
      assert.equal(offer.offer.destinations?.length,2);
      inherited ||= Object.values(family.state().roles).some(role=>/:epoch:1:revision:/.test(role.pull??''));
    }
    let issued=0;
    for(const [index,action] of offer.actions.entries()){
      const before=await show(), step=offer.steps[index]!;
      if(!(await family.before(offer,index,before.packet,before.observation)).admitted)break;
      const relay=step.relay, field=family.state().relayField;
      if(level===8&&field?.platforms&&relay){
        const platform=field.platforms.find(mark=>relay.after.actors[relay.actor]===mark.cell
          &&relay.before.actors.some((cell,index)=>index!==relay.actor&&cell===mark.control));
        if(platform&&!rejectedMissingPlatform){
          const rows=before.packet.frame_rows.map(row=>[...row]);
          const {pitch,phase}=family.state().shape!;
          const x=phase[0]+platform.cell%64*pitch,y=phase[1]+Math.floor(platform.cell/64)*pitch;
          const water=family.state().transfer!.support!.medium;
          const ink=Number(water);
          assert.ok(Number.isInteger(ink));
          for(let dy=0;dy<pitch;dy++)for(let dx=0;dx<pitch;dx++)rows[y+dy]![x+dx]=ink;
          assert.equal((await family.before(offer,index,{...before.packet,frame_rows:rows},before.observation)).admitted,false);
          rejectedMissingPlatform=true;
        }
      }
      if(level===7&&relay){
        sawSubjectsBeforeTrial ||= (relay.before.subjects?.length??0)>=2;
        recoveredAfterTrial ||= testedControls.size===2&&sawSubjectsBeforeTrial&&!(relay.before.subjects?.length);
      }
      const subjectLanding=level===6&&relay?.after.subjects?.find(cell=>!relay.before.subjects?.includes(cell));
      const subjectSource=level===6&&relay?.before.subjects?.find(cell=>!relay.after.subjects?.includes(cell));
      if(relay&&typeof subjectLanding==='number'&&typeof subjectSource==='number'){
        assert.equal(offer.offer.kind,'compose_subject_with_linked_control');
        assert.ok(offer.actions.some(action=>action.action_ref==='ACTION'+(presentation.inputs.findIndex(id=>id===5)+1)));
        const rows=before.packet.frame_rows.map(row=>[...row]);
        const {pitch,phase,floor}=family.state().shape!;
        const x=phase[0]+subjectLanding%64*pitch,y=phase[1]+Math.floor(subjectLanding/64)*pitch;
        for(let dy=0;dy<pitch;dy++)for(let dx=0;dx<pitch;dx++)rows[y+dy]![x+dx]=floor;
        assert.equal((await family.before(offer,index,{...before.packet,frame_rows:rows},before.observation)).admitted,false);
        rejectedMissingSubjectPreview=true;
      }
      const slot=Number(action.action_ref.slice(6));
      const point=slot===6?{x:presentation.flipX?63-action.data.x!:action.data.x!,y:presentation.flipY?63-action.data.y!:action.data.y!}:undefined;
      board=await game.dispatch({type:'action',actionId:slot===6?6:presentation.inputs[slot-1]!,...(point?{data:point}:{})});
      revision++;
      issued++;
      const after=await show();
      const verdict=await family.after(offer,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      if(level===8&&relay&&field?.platforms){
        if(step.circuitTrial!==undefined&&offer.offer.kind==='cross_on_held_platforms_and_test_control'){
          assert.equal(verdict.seal_prefix,true);
          assert.ok(field.platforms.some(mark=>relay.before.actors.includes(mark.control)&&relay.after.actors.includes(mark.control)));
          remoteTrial=true;
        }
        if(offer.offer.kind==='release_control_to_build_permanent_crossing'&&relay.after.supports.length>relay.before.supports.length){
          assert.ok(verdict.matched);
          assert.ok(field.platforms.every(mark=>relay.before.loads.includes(mark.cell)&&relay.after.supports.includes(mark.cell)));
          preparedBridge=true;
        }
      }
      if(relay&&typeof subjectLanding==='number'&&typeof subjectSource==='number'){
        assert.ok(verdict.matched,'The predicted independent subject must move and match its landing');
        transfers++;
        if(field?.settleSubjectOnControl&&subjectLanding===field.plate){
          assert.ok(field.gates.some(gate=>relayGateClosed(gate,relay.before,field.plate)&&!relayGateClosed(gate,relay.after,field.plate)));
          pressedWithSubject=true;
        }
        const rows=after.packet.frame_rows.map(row=>[...row]);
        const {pitch,phase}=family.state().shape!;
        const x=phase[0]+subjectSource%64*pitch,y=phase[1]+Math.floor(subjectSource/64)*pitch;
        for(let dy=0;dy<pitch;dy++)for(let dx=0;dx<pitch;dx++)rows[y+dy]![x+dx]=before.packet.frame_rows[y+dy]![x+dx]!;
        const refused=await family.after(offer,index,before.observation,after.observation,before.packet.frame_rows,rows);
        assert.equal(refused.matched,false);
        assert.equal(refused.seal_prefix,true);
        rejectedStaticSubject=true;
      }
      if(level===3&&board.level===3&&verdict.matched&&relay&&field?.linkedControls&&(!rejectedUnseenGate||!rejectedWrongGate)){
        const gate=field.gates.find(gate=>relayGateClosed(gate,relay.before,field.plate)!==relayGateClosed(gate,relay.after,field.plate)
          && ![...relay.after.actors,...relay.after.reflectors,...relay.after.loads,...relay.projected].includes(gate.cell));
        if(gate){
          const {pitch,phase,floor}=family.state().shape!;
          const x=phase[0]+gate.cell%64*pitch,y=phase[1]+Math.floor(gate.cell/64)*pitch;
          for(const missing of [true,false]){
            const rows=after.packet.frame_rows.map(row=>[...row]);
            for(let dy=0;dy<pitch;dy++)for(let dx=0;dx<pitch;dx++)
              rows[y+dy]![x+dx]=missing?floor:before.packet.frame_rows[y+dy]![x+dx]!;
            const refused=await family.after(offer,index,before.observation,after.observation,before.packet.frame_rows,rows);
            assert.equal(refused.matched,false);
            assert.equal(refused.seal_prefix,true);
            if(missing)rejectedUnseenGate=true;
            else rejectedWrongGate=true;
          }
        }
      }
      if(level===2&&!rejectedUnchangedMirror&&verdict.matched&&step.relay&&step.relay.before.reflectors[0]!==step.relay.after.reflectors[0]){
        const {pitch,phase,floor}=family.state().shape!, rows=after.packet.frame_rows.map(row=>[...row]);
        const coords=(cell:number)=>[phase[0]+cell%64*pitch,phase[1]+Math.floor(cell/64)*pitch] as const;
        const [oldX,oldY]=coords(step.relay.before.reflectors[0]!),[newX,newY]=coords(step.relay.after.reflectors[0]!);
        for(let y=0;y<pitch;y++)for(let x=0;x<pitch;x++){
          rows[oldY+y]![oldX+x]=before.packet.frame_rows[oldY+y]![oldX+x]!;
          rows[newY+y]![newX+x]=floor;
        }
        const refused=await family.after(offer,index,before.observation,after.observation,before.packet.frame_rows,rows);
        assert.equal(refused.matched,false);
        assert.equal(refused.seal_prefix,true);
        rejectedUnchangedMirror=true;
      }
      await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,offer,index,[]);
      if(level===7&&step.select!==undefined)family.restore(JSON.parse(v6Canonical(family.state())));
      if(level===7&&step.circuitTrial!==undefined){
        assert.equal(verdict.seal_prefix,true);
        assert.ok(family.state().circuitTrials?.[step.circuitTrial]);
        testedControls.add(step.circuitTrial);
      }
      if(level===2&&board.level===3){
        const traction=Object.values(family.state().roles).find(role=>role.pull)!;
        assert.match(traction.effects.move_reflector_by_withdrawal??'',/:epoch:2:revision:/);
        assert.match(traction.effects.leave_reflector_in_place_by_transfer??'',/:epoch:2:revision:/);
        assert.match(traction.effects.leave_reflector_in_place_by_turning??'',/:epoch:2:revision:/);
      }
      if(level===3&&board.level===4){
        assert.equal(board.levelsCompleted,3);
        const traction=Object.values(family.state().roles).find(role=>role.pull)!;
        assert.match(traction.effects.move_reflector_by_withdrawal??'',/:epoch:3:revision:/);
        assert.match(traction.effects.leave_reflector_in_place_by_transfer??'',/:epoch:3:revision:/);
        verifiedThird=true;
        // Isolate this transfer test from the two intervening puzzle layouts.
        board=await game.dispatch({type:'selectLevel',level:6});
        completedBeforeSubject=board.levelsCompleted;
        break;
      }
      if(level===6&&board.level!==6){
        assert.ok(board.levelsCompleted>completedBeforeSubject);
        verifiedSixth=true;
        board=await game.dispatch({type:'selectLevel',level:7});
        completedBeforeCircuits=board.levelsCompleted;
        break;
      }
      if(level===7&&board.level!==7){
        verifiedSeventh=true;
        board=await game.dispatch({type:'selectLevel',level:8});
        beforeEighth=board.levelsCompleted;
        break;
      }
      if(level===8&&board.levelsCompleted>beforeEighth){
        verifiedEighth=true;
        break;
      }
      if(verdict.seal_prefix)break;
    }
    assert.ok(issued,'The first command must be bound to the current scene');
  }
  assert.ok(verifiedSixth&&board.levelsCompleted>completedBeforeCircuits);
  assert.ok(verifiedThird&&inherited&&rejectedUnchangedMirror&&rejectedUnseenGate&&rejectedWrongGate);
  assert.ok(transfers>=2&&pressedWithSubject&&rejectedMissingSubjectPreview&&rejectedStaticSubject);
  assert.equal(testedControls.size,2);
  assert.ok(recoveredAfterTrial,'Rebind both circuits after the previously occluded actuator changes the occupants');
  assert.deepEqual([verifiedSeventh,verifiedEighth,remoteTrial,preparedBridge,rejectedMissingPlatform],[true,true,true,true,true]);
});

for (const presentation of mirroredPresentations) test('reuses both roles for a joint transfer with '+presentation.name, async () => {
  const game = createSs06Backend();
  const family = createObservedActorComposition();
  let board = await game.dispatch({type:'load',code:'SS06',level:1});
  let revision=0, firstSecondLevelOffer='', joint=false, chain=false, pressure=false, extension=false, sharedCircuit=false;
  let releases=0, missingProjectionChecked=false;
  let heldGate=false, preparedFooting=false, rejectedMissingFooting=false;
  let loadedBoth=false, withheldWithoutPreview=false;
  const show = async () => {
    let frame=board.frame.map(row=>[...row]);
    if(board.level===6&&presentation.alternateOccupant){
      // Change the subject motif while preserving the pressure mark at the corners.
      for(let y=3;y<61;y+=3)for(let x=3;x<61;x+=3){
        if(frame[y]![x]===8&&frame[y-1]![x]===5&&frame[y+1]![x]===5
          &&frame[y]![x-1]===5&&frame[y]![x+1]===5){
          frame[y]![x]=14;
          frame[y]![x+1]=4;
        }
      }
    }
    frame=frame.map(row=>row.map(value=>(value+presentation.colors)%16));
    if(presentation.flipX)frame=frame.map(row=>row.reverse());
    if(presentation.flipY)frame.reverse();
    const packet={frame_rows:frame,frame_hash:await publicFrameHash(frame),level:board.level,
      levels_completed:board.levelsCompleted,state:board.state,available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
    return {packet,observation:await measureNativeObservation(packet,revision,'shifted-campaign')};
  };
  while(board.state!=='WIN' && board.level<=8 && revision<600){
    const {packet,observation}=await show();
    const proposal=await family.propose(observation,packet.frame_rows,[],600-revision);
    assert.ok(proposal,'Missing proposal after '+revision+' actions, level '+board.level);
    if(board.level===2) {
      if (!firstSecondLevelOffer) firstSecondLevelOffer=proposal.offer.kind;
      assert.notEqual(proposal.offer.kind,'calibrate_actor_action');
      joint ||= proposal.offer.kind==='compose_simultaneous_observed_transfers';
    }
    if(board.level===3){
      assert.notEqual(proposal.offer.kind,'calibrate_actor_action');
      chain ||= proposal.offer.kind==='test_reachable_chain_composition';
      pressure ||= proposal.offer.kind==='test_reachable_pressure_composition';
    }
    if(board.level===4)extension ||= proposal.offer.kind==='test_extended_chain_capacity';
    if(board.level===5){
      assert.notEqual(proposal.offer.kind,'calibrate_actor_action');
      sharedCircuit ||= proposal.offer.kind==='execute_joint_transport_through_observed_open_gates';
    }
    if(board.level>=6)assert.notEqual(proposal.offer.kind,'calibrate_actor_action');
    if(board.level===7)heldGate ||= proposal.offer.kind==='hold_relay_gate_with_observed_load';
    if(board.level===8){
      assert.equal(family.state().shape?.inks.length,1);
      assert.equal(Object.keys(family.state().transfer!.roles).length,2);
    }
    let issued=0;
    for(const [index,command] of proposal.actions.entries()){
      const first=await show();
      const binding=await family.before(proposal,index,first.packet,first.observation);
      if(!binding.admitted)break;
      const transfer=proposal.steps[index]!.controlTransfer;
      const relay=proposal.steps[index]!.relay;
      const platform=proposal.steps[index]!.platform;
      const loadedControls=platform?.projected.filter(cell=>platform.after.loads.includes(cell)
        &&family.state().platformField?.platforms.some(mark=>mark.control===cell))??[];
      if(loadedControls.length>1&&!withheldWithoutPreview){
        const {shape,projectionInk}=family.state(), position=loadedControls[0]!;
        const left=shape!.phase[0]+(position%64)*shape!.pitch, top=shape!.phase[1]+Math.floor(position/64)*shape!.pitch;
        const rows=first.packet.frame_rows.map(row=>[...row]);
        for(let y=top;y<top+shape!.pitch;y++)for(let x=left;x<left+shape!.pitch;x++){
          if(rows[y]![x]===projectionInk)rows[y]![x]=shape!.floor;
        }
        const withoutPreview={...first.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
        assert.equal((await family.before(proposal,index,withoutPreview,first.observation)).admitted,false);
        withheldWithoutPreview=true;
      }
      const newFooting=board.level===7?relay?.after.supports.find(cell=>!relay.before.supports.includes(cell)):undefined;
      if(transfer&&!missingProjectionChecked){
        const {shape,projectionInk}=family.state();
        const [x,y]=transfer.destination.split(',').map(Number);
        const [left,top]=[shape!.phase[0]+x!*shape!.pitch,shape!.phase[1]+y!*shape!.pitch];
        const rows=first.packet.frame_rows.map(row=>[...row]);
        for(let j=top;j<top+shape!.pitch;j++)for(let i=left;i<left+shape!.pitch;i++){
          if(rows[j]![i]===projectionInk)rows[j]![i]=shape!.floor;
        }
        const withoutProjection={...first.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
        assert.equal((await family.before(proposal,index,withoutProjection,first.observation)).admitted,false);
        const noEffect=await family.after(proposal,index,first.observation,first.observation,first.packet.frame_rows,first.packet.frame_rows);
        assert.equal(noEffect.matched,false);
        assert.equal(noEffect.seal_prefix,true);
        missingProjectionChecked=true;
      }
      const slot=Number(command.action_ref.slice(6));
      const point=slot===6?{x:presentation.flipX?63-command.data.x!:command.data.x!,y:presentation.flipY?63-command.data.y!:command.data.y!}:undefined;
      board=await game.dispatch({type:'action',actionId:slot===6?6:presentation.inputs[slot-1]!,...(point?{data:point}:{})});
      revision++;
      issued++;
      const second=await show();
      const result=await family.after(proposal,index,first.observation,second.observation,first.packet.frame_rows,second.packet.frame_rows);
      if(transfer&&result.matched)releases++;
      if(loadedControls.length>1&&result.matched)loadedBoth=true;
      if(newFooting!==undefined&&result.matched){
        preparedFooting=true;
        if(!rejectedMissingFooting){
          const {pitch,phase}=family.state().shape!;
          const left=phase[0]+(newFooting%64)*pitch,top=phase[1]+Math.floor(newFooting/64)*pitch;
          const rows=second.packet.frame_rows.map(row=>[...row]);
          for(let y=top;y<top+pitch;y++)for(let x=left;x<left+pitch;x++)rows[y]![x]=first.packet.frame_rows[y]![x]!;
          const withoutFooting=await family.after(proposal,index,first.observation,second.observation,first.packet.frame_rows,rows);
          assert.equal(withoutFooting.matched,false);
          assert.equal(withoutFooting.seal_prefix,true);
          rejectedMissingFooting=true;
        }
      }
      await family.record(first.observation,second.observation,command,first.packet.frame_rows,second.packet.frame_rows,proposal,index,[]);
      if(result.seal_prefix)break;
    }
    assert.ok(issued,'A proposed prefix must admit its first action at level '+board.level+' after '+revision+' commands ('+proposal.offer.kind+')');
  }
  assert.equal(firstSecondLevelOffer,'prepare_transfer_by_moving_reflector');
  assert.ok(joint);
  assert.equal(board.levelsCompleted,8);
  assert.equal(releases,2);
  assert.ok(missingProjectionChecked);
  assert.ok(heldGate&&preparedFooting&&rejectedMissingFooting);
  assert.ok(loadedBoth&&withheldWithoutPreview);
  assert.ok(chain&&pressure&&extension&&sharedCircuit);
});

test('tests an accessible pressure composition even with no recognized destinations', async () => {
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  const pressure:Point=[3,5];
  const game=habitat(3,[9,10],directions,'activation',{level:2,hideGoals:true,pressure});
  const family=createObservedActorComposition();
  family.restore(learned.state);
  const {packet,observation}=await game.observed();
  const proposal=await family.propose(observation,packet.frame_rows,[],30);
  assert.ok(proposal);
  assert.equal(proposal.offer.kind,'test_reachable_pressure_composition');
  assert.equal(family.state().goals.length,0);
  const expected=proposal.offer.test!;
  assert.ok(!family.state().guarded.includes(expected));
  for(const [i,command] of proposal.actions.entries()){
    const before=await game.observed();
    assert.equal((await family.before(proposal,i,before.packet,before.observation)).admitted,true);
    game.perform(command);
    const after=await game.observed();
    await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,proposal,i,[]);
    if(i<proposal.actions.length-1)assert.ok(!family.state().guarded.includes(expected),'Approach must not close the experiment');
  }
  assert.ok(family.state().guarded.includes(expected),'The actual contact closes the experiment');
});

test('invalidates the exact choice that unexpectedly consumed a movable load', async () => {
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  const game=habitat(3,[9,10],directions,'activation',{level:2,hideGoals:true,loadPositions:[[4,3]],objects:[
    {cell:[7,5],paint:()=>13},
  ]});
  const family=createObservedActorComposition();
  assert.ok(learned.state.transfer);
  learned.state.transfer.support={medium:'13',pattern:Array<string>(9).fill('2'),evidence:'observed-support'};
  family.restore(learned.state);
  const {packet,observation}=await game.observed();
  const offer=await family.propose(observation,packet.frame_rows,[],30);
  assert.ok(offer);
  assert.ok((await family.before(offer,0,packet,observation)).admitted);
  const checkpoint=structuredClone(family.state());
  const rows=packet.frame_rows.map(row=>[...row]);
  for(const [x,y] of [[4,3],[7,5]])for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)rows[y!*3+1+dy]![x!*3+1+dx]=2;
  const after=await measureNativeObservation({...packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)},1,'actor-fixture');
  const command=offer.actions[0]!;
  const result=await family.after(offer,0,observation,after,packet.frame_rows,rows);
  assert.deepEqual(result,{matched:false,seal_prefix:true,reason:sicObservedUnplannedMaterialLoss});
  await family.record(observation,after,command,packet.frame_rows,rows,offer,0,[]);
  assert.equal(family.requestedStopReason!(after),sicObservedUnplannedMaterialLoss);
  const recovered=family.stateAfterActionUndo!(checkpoint);
  assert.ok(recovered);
  family.restore(recovered);
  assert.equal((await family.before(offer,0,packet,observation)).admitted,false);
  assert.equal(family.requestedStopReason!(observation),null);
  assert.deepEqual(family.state().transfer,checkpoint.transfer);
});

for (const terminal of [false,true]) test('replans the approach around a refuted movement edge after '+(terminal?'game over':'material loss'), async () => {
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  assert.ok(learned.state.transfer);
  learned.state.transfer.support={medium:'13',pattern:Array<string>(9).fill('2'),evidence:'observed-support'};
  const game=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[[7,8]],
    destinationGroups:[[[6,3],[6,7]]],objects:[{cell:[7,5],paint:()=>13}]});
  const family=createObservedActorComposition();
  family.restore(learned.state);
  const {packet,observation}=await game.observed();
  const offer=await family.propose(observation,packet.frame_rows,[],30);
  assert.ok(offer?.steps[0]?.to);
  const checkpoint=structuredClone(family.state());
  const rows=packet.frame_rows.map(row=>[...row]);
  for(const [x,y] of [[7,8],[7,5]])for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)rows[y!*3+1+dy]![x!*3+1+dx]=2;
  if(terminal)for(const row of rows)for(let x=0;x<row.length;x++)if(row[x]===9||row[x]===10)row[x]=2;
  const after=await measureNativeObservation({...packet,state:terminal?'GAME_OVER':packet.state,
    frame_rows:rows,frame_hash:await publicFrameHash(rows)},1,'actor-fixture');
  const action=offer.actions[0]!;
  const cause=terminal?sicObservedGameOver:sicObservedUnplannedMaterialLoss;
  if(!terminal)assert.equal((await family.after(offer,0,observation,after,packet.frame_rows,rows)).reason,cause);
  await family.record(observation,after,action,packet.frame_rows,rows,offer,0,[]);
  assert.equal(family.requestedStopReason!(after),cause);
  const reset=family.stateAfterLevelReset!(observation,packet.frame_rows,checkpoint,cause);
  assert.deepEqual(Object.values(reset?.rejectedLossRoutes ?? {}),[after.observation_ref]);
  const recovered=terminal?{...checkpoint,rejectedLossRoutes:reset!.rejectedLossRoutes}:family.stateAfterActionUndo!(checkpoint);
  assert.ok(recovered);
  delete recovered.rejectedLossChoices;
  family.restore(recovered);
  assert.equal((await family.before(offer,0,packet,observation)).admitted,false);
  const alternative=await family.propose(observation,packet.frame_rows,[],30);
  assert.ok(alternative);
  assert.notDeepEqual(alternative.actions[0],action);
});

test('tests each visible object instance with no mirror, pressure control or known objective', async () => {
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  const game=habitat(3,[9,10],directions,'activation',{level:2,hideGoals:true,loadPositions:[],objects:[
    {cell:[4,3],paint:()=>13},
    {cell:[5,3],paint:()=>13},
    {cell:[4,7],paint:(x,y)=>x===0||y===0&&x===1?14:2},
  ]});
  const family=createObservedActorComposition();
  family.restore(learned.state);
  const tested=new Set<string>();
  const knownCapacity=learned.state.transfer!.roles['9']!.capacity;
  let rejectedMissingObject=false;
  for(let i=0;i<110&&tested.size<3;i++){
    const first=await game.observed();
    const plan=await family.propose(first.observation,first.packet.frame_rows,[],110-i);
    if(!plan)break;
    for(const [index,action] of plan.actions.entries()){
      const before=await game.observed();
      assert.ok((await family.before(plan,index,before.packet,before.observation)).admitted);
      const step=plan.steps[index]!;
      const probe=plan.offer.kind==='test_observed_object_interaction'&&step.contact&&['4,3','5,3','4,7'].includes(step.contact);
      if(probe&&!rejectedMissingObject){
        const {pitch,phase,floor}=family.state().shape!;
        const [x,y]=step.contact!.split(',').map(Number);
        const rows=before.packet.frame_rows.map(row=>[...row]);
        for(let dy=0;dy<pitch;dy++)for(let dx=0;dx<pitch;dx++)
          rows[phase[1]+y!*pitch+dy]![phase[0]+x!*pitch+dx]=floor;
        assert.equal((await family.before(plan,index,{...before.packet,frame_rows:rows},before.observation)).admitted,false);
        assert.ok(!family.state().guarded.includes(plan.offer.test!));
        rejectedMissingObject=true;
      }
      game.perform(action);
      const after=await game.observed();
      await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,plan,index,[]);
      if(probe){
        assert.ok(family.state().guarded.includes(plan.offer.test!));
        assert.ok(plan.sicLocalDecision.need.subjects.includes('object@'+step.contact));
        tested.add(step.contact!);
      }else if(plan.offer.kind==='test_observed_object_interaction'&&!step.contact){
        assert.ok(!family.state().guarded.includes(plan.offer.test!));
      }
      if((await family.after(plan,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows)).seal_prefix)break;
    }
  }
  assert.deepEqual([...tested].sort(),['4,3','4,7','5,3']);
  assert.ok(rejectedMissingObject);
  assert.equal(family.state().roles[9]?.capacity,knownCapacity);
});

const accessTrials=[{pitch:3,ink:10,motors:directions,rejectPush:false},
  {pitch:5,ink:14,motors:permuted,rejectPush:false},{pitch:3,ink:10,motors:directions,rejectPush:true}];
for(const {pitch,ink,motors,rejectPush} of accessTrials)test('a guarded cargo experiment at pitch '+pitch+' '+
  (rejectPush?'keeps the blocked goal after a stationary return':'opens an access prefix verified by its return'), async()=>{
  const prior=await study(habitat(pitch,[9,ink],motors,'activation'),ink);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const walls:Point[]=[[3,4],[3,5],...[1,2,6,7,8,9].map((y):Point=>[4,y])];
  const game=habitat(pitch,[9,ink],motors,'activation',{level:2,walls,rejectPush,
    loadPositions:[[2,2],[4,3]],destinationGroups:[[[6,5],[6,7]]],
  });
  const first=await game.observed();
  const noBudget=await family.propose(first.observation,first.packet.frame_rows,[],2);
  assert.equal(noBudget?.offer.testsAccessTo,undefined);
  const proposal=await family.propose(first.observation,first.packet.frame_rows,[],30);
  assert.ok(proposal);
  assert.equal(proposal.offer.kind,'test_observed_object_interaction');
  assert.equal(proposal.offer.target,'4,3');
  assert.deepEqual(proposal.offer.testsAccessTo?.map(trial=>trial.goal).sort(),['6,5','6,7']);
  for (const [index,action] of proposal.actions.entries()){
    const before=await game.observed();
    assert.ok((await family.before(proposal,index,before.packet,before.observation)).admitted);
    game.perform(action);
    const after=await game.observed();
    await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,proposal,index,[]);
  }
  const next=await game.observed();
  const resume=await family.propose(next.observation,next.packet.frame_rows,[],25);
  if(rejectPush) {
    assert.equal(family.state().accessTrials,undefined);
    assert.notEqual(resume?.offer.kind,'test_complete_destination_arrangement');
  }else{
    assert.equal(family.state().accessTrials?.['6,5']?.reference,next.observation.observation_ref);
    assert.equal(resume?.offer.kind,'test_complete_destination_arrangement');
    assert.ok(resume?.offer.evidence?.includes(next.observation.observation_ref));
  }
});

for(const delay of [0,1,2,Infinity])test('a pressure experiment keeps the holder fixed across a gate response at '+delay,async()=>{
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const game=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[],
    pressure:[2,4],pressureGate:{cell:[4,7],delay},
    walls:[1,2,3,4,5,6,8,9].map((y):Point=>[4,y]),
    destinationGroups:[[[6,6],[6,8]]]});
  const before=await game.observed();
  const proposal=await family.propose(before.observation,before.packet.frame_rows,[],30);
  assert.ok(proposal);
  assert.equal(proposal.offer.kind,'test_reachable_pressure_composition');
  assert.equal(proposal.offer.target,'2,4');
  assert.deepEqual(proposal.offer.gateTrial,{cell:'4,7',accent:7});
  assert.ok(proposal.offer.testsAccessTo?.every(trial=>trial.actor===10));
  assert.equal(proposal.actions.length,1);
  const action=proposal.actions[0]!;
  assert.ok((await family.before(proposal,0,before.packet,before.observation)).admitted);
  game.perform(action);
  const after=await game.observed();
  await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,proposal,0,[]);
  let ready=after;
  const closedSamples=[after.observation.observation_ref];
  if(delay!==0){
    assert.equal(family.state().accessTrials?.['6,6'],undefined);
    const measure=await family.propose(after.observation,after.packet.frame_rows,[],29);
    assert.equal(measure?.offer.kind,'observe_gate_after_holding_pressure');
    assert.ok(measure?.offer.evidence?.includes(after.observation.observation_ref));
    assert.ok((await family.before(measure!,0,after.packet,after.observation)).admitted);
    const alternative=createObservedActorComposition(), withoutPhase=structuredClone(family.state());
    delete withoutPhase.pendingGate;
    alternative.restore(withoutPhase);
    assert.notEqual((await alternative.propose(after.observation,after.packet.frame_rows,[],29))?.offer.kind,measure?.offer.kind);
    assert.equal((await alternative.before(measure!,0,after.packet,after.observation)).admitted,false);
    const select=measure!.actions[0]!;
    const observer=createObservedActorComposition();
    observer.restore(family.state());
    game.perform(select);
    ready=await game.observed();
    await family.record(after.observation,ready.observation,select,after.packet.frame_rows,ready.packet.frame_rows,measure!,0,[]);
    await observer.observePublicOutcome!(after.observation,ready.observation,select,after.packet.frame_rows,ready.packet.frame_rows);
    assert.deepEqual(observer.state().accessTrials,family.state().accessTrials);
    assert.deepEqual(observer.state().pendingGate,family.state().pendingGate);
    if(delay>=2){
      closedSamples.push(ready.observation.observation_ref);
      assert.equal(family.state().accessTrials?.['6,6'],undefined);
      const approach=await family.propose(ready.observation,ready.packet.frame_rows,[],28);
      assert.equal(approach?.offer.kind,'observe_gate_after_holding_pressure');
      assert.equal(approach?.steps[0]?.to,'3,7');
      assert.ok((await family.before(approach!,0,ready.packet,ready.observation)).admitted);
      const previous=ready, approachStep=approach!.actions[0]!;
      game.perform(approachStep);
      ready=await game.observed();
      await family.record(previous.observation,ready.observation,approachStep,previous.packet.frame_rows,ready.packet.frame_rows,approach!,0,[]);
    }
  }
  const access=family.state().accessTrials?.['6,6'];
  if(delay===Infinity){
    assert.equal(access,undefined);
    const fallback=await family.propose(ready.observation,ready.packet.frame_rows,[],27);
    assert.notEqual(fallback?.offer.kind,'observe_gate_after_holding_pressure');
  }
  else {
    assert.equal(family.state().pendingGate,undefined);
    assert.deepEqual(access,{actor:10,cleared:'4,7',reference:ready.observation.observation_ref,holder:{ink:9,cell:'2,4'},
      ...(delay?{phase:closedSamples}:{})});
    const resume=await family.propose(ready.observation,ready.packet.frame_rows,[],29);
    assert.equal(resume?.offer.kind,'bring_actor_through_measured_gate');
    assert.ok(resume?.offer.evidence?.includes(access.reference));
    assert.ok(resume?.offer.steps.some(step=>step.to==='4,7'&&step.roster?.[0]?.cell==='2,4'));
    const closed=ready.packet.frame_rows.map(row=>[...row]);
    for(let y=22;y<25;y++)for(let x=13;x<16;x++)closed[y]![x]=before.packet.frame_rows[y]![x]!;
    assert.equal((await family.before(resume!,0,{...ready.packet,frame_rows:closed},ready.observation)).admitted,false);
    assert.ok((await family.before(resume!,0,ready.packet,ready.observation)).admitted);
    if(delay===0){
      const selection=resume!.actions[0]!;
      game.perform(selection);
      ready=await game.observed();
      await family.record(after.observation,ready.observation,selection,after.packet.frame_rows,ready.packet.frame_rows,resume!,0,[]);
    }
    const path=await family.propose(ready.observation,ready.packet.frame_rows,[],28);
    assert.equal(path?.offer.kind,'bring_actor_through_measured_gate');
    assert.ok(path?.offer.evidence?.includes(access.reference));
    if(delay)assert.ok(closedSamples.every(sample=>path?.offer.evidence?.includes(sample)));
    let crossed=false;
    for(const [index,action] of path!.actions.entries()){
      const prior=await game.observed();
      assert.ok((await family.before(path!,index,prior.packet,prior.observation)).admitted);
      game.perform(action);
      const outcome=await game.observed();
      assert.ok((await family.after(path!,index,prior.observation,outcome.observation,prior.packet.frame_rows,outcome.packet.frame_rows)).matched);
      await family.record(prior.observation,outcome.observation,action,prior.packet.frame_rows,outcome.packet.frame_rows,path!,index,[]);
      crossed ||= path!.steps[index]?.to==='4,7';
    }
    assert.ok(crossed);
  }
});

for(const withControls of [false,true])test('reuses a measured push to compose access through two sequential obstacles '+
  (withControls?'beside an unrelated pressure gate':'on a different level'),async()=>{
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  const family=createObservedActorComposition();
  family.restore(learned.state);
  const firstWall:Point[]=[[3,4],[3,5],...[1,2,6,7,8,9].map((y):Point=>[4,y])];
  const training=habitat(3,[9,10],directions,'activation',{level:2,walls:firstWall,
    loadPositions:[[4,3]],destinationGroups:[[[6,5],[6,7]]]});
  const first=await training.observed();
  const probe=await family.propose(first.observation,first.packet.frame_rows,[],30);
  assert.ok(probe?.offer.testsAccessTo?.length);
  for(const [i,action] of probe!.actions.entries()){
    const b=await training.observed();
    assert.ok((await family.before(probe!,i,b.packet,b.observation)).admitted);
    training.perform(action);
    const a=await training.observed();
    await family.record(b.observation,a.observation,action,b.packet.frame_rows,a.packet.frame_rows,probe!,i,[]);
  }
  const acquired=family.state().roles[9]?.verifiedPush;
  assert.ok(acquired);
  const walls:Point[]=[...firstWall,[5,4],[5,6],...[1,2,3,4,7,8,9].map((y):Point=>[6,y])];
  const target=habitat(3,[9,10],directions,'activation',{level:3,walls,
    ...(withControls?{pressure:[8,9] as Point,pressureGate:{cell:[8,1] as Point}}:{}),
    loadPositions:[[4,3],[6,5]],destinationGroups:[[[7,6],[7,8]]]});
  const withoutPush=createObservedActorComposition();
  const memory=structuredClone(family.state());
  for(const role of [...Object.values(memory.roles),...Object.values(memory.transfer!.roles)])delete role.verifiedPush;
  withoutPush.restore(memory);
  const initial=await target.observed();
  const unproven=await withoutPush.propose(initial.observation,initial.packet.frame_rows,[],45);
  assert.ok(!unproven?.steps.some(step=>step.relay));
  let result=false, movedLoads=0;
  for(let attempt=0;attempt<20&&!result;attempt++){
    const b=await target.observed();
    const plan=await family.propose(b.observation,b.packet.frame_rows,[],45);
    assert.ok(plan);
    if(attempt===0){
      assert.ok(plan.offer.evidence?.includes(acquired));
      if(withControls){
        assert.ok(family.state().plates.includes('8,9'));
        assert.equal(family.state().gates['8,1']?.open,false);
        assert.ok(!family.state().relayField?.floor.includes(8+9*64));
        assert.ok(!family.state().relayField?.floor.includes(8+64));
      }
      const obstructed=b.packet.frame_rows.map(row=>[...row]);
      for(let y=10;y<13;y++)for(let x=16;x<19;x++)obstructed[y]![x]=3;
      assert.equal((await family.before(plan,0,{...b.packet,frame_rows:obstructed},b.observation)).admitted,false);
    }
    for(const [i,action] of plan.actions.entries()){
      const current=await target.observed();
      assert.ok((await family.before(plan,i,current.packet,current.observation)).admitted);
      target.perform(action);
      const a=await target.observed();
      const matched=await family.after(plan,i,current.observation,a.observation,current.packet.frame_rows,a.packet.frame_rows);
      assert.equal(matched.matched,true);
      await family.record(current.observation,a.observation,action,current.packet.frame_rows,a.packet.frame_rows,plan,i,[]);
      const movement=plan.steps[i]?.relay;
      if(movement&&movement.before.loads.some((load,index)=>load!==movement.after.loads[index]))movedLoads++;
      result=!!Object.keys(family.state().arrangements??{}).length;
      if(matched.seal_prefix)break;
    }
  }
  assert.equal(movedLoads,2);
  assert.ok(result);
});

test('tests visible role-specific destinations before other assignments and reopens the alternatives',async()=>{
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const game=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[],
    destinationGroups:[[[6,7]],[[6,3]]],destinationColors:[9,10]});
  await playArrangement(game,family,2);
  const tried=Object.keys(family.state().arrangements??{}).map(key=>JSON.parse(key));
  assert.deepEqual(tried,[[[9,'6,7'],[10,'6,3']],[[9,'6,3'],[10,'6,7']]]);
  const ambiguous=createObservedActorComposition();
  ambiguous.restore(prior.state);
  const extra=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[],
    destinationGroups:[[[6,7],[7,7]],[[6,3]]],destinationColors:[9,10]});
  const view=await extra.observed();
  await ambiguous.propose(view.observation,view.packet.frame_rows,[],30);
  assert.equal(ambiguous.state().destinationsByInk,undefined);
  assert.equal(Object.hasOwn(ambiguous.state(),'destinationsByInk'),false);
});

test('tests an isolated destination with either actor without counting different spare positions as new outcomes',async()=>{
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const game=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[],destinationGroups:[[[6,3]]],destinationColors:[12]});
  await playArrangement(game,family,2,false);
  const tried=Object.keys(family.state().arrangements??{}).map(key=>JSON.parse(key));
  assert.deepEqual(tried,[[[9,'6,3']],[[10,'6,3']]]);
  assert.equal(family.state().transfer?.goalColor,prior.state.transfer?.goalColor);
});

test('composes a cargo placement after the observed actor placement left the objective open',async()=>{
  const prior=await study(habitat(3,[9,10],directions,'activation'),10);
  assert.ok(prior.state.roles[9]?.verifiedPush);
  const family=createObservedActorComposition();
  family.restore(prior.state);
  const game=habitat(3,[9,10],directions,'activation',{level:2,loadPositions:[[6,5]],
    destinationGroups:[[[6,3]]],destinationColors:[12]});
  await playArrangement(game,family,1,false);
  const [rejected]=Object.values(family.state().arrangements!);
  const b=await game.observed();
  const control=createObservedActorComposition(), memory=structuredClone(family.state());
  delete memory.arrangements;
  control.restore(memory);
  const without=await control.propose(b.observation,b.packet.frame_rows,[],45);
  assert.equal(without?.offer.cargoDestinations,undefined);
  let moved=false;
  for(let attempt=0;attempt<8&&!family.state().cargoDestinationTrials?.['["6,3"]'];attempt++){
    const observation=await game.observed();
    const offer=await family.propose(observation.observation,observation.packet.frame_rows,[],45);
    assert.deepEqual(offer?.offer.cargoDestinations,['6,3']);
    assert.ok(offer?.offer.evidence?.includes(rejected!));
    for(const [index,command] of offer!.actions.entries()){
      const before=await game.observed();
      assert.ok((await family.before(offer!,index,before.packet,before.observation)).admitted);
      game.perform(command);
      const after=await game.observed();
      const matched=await family.after(offer!,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      assert.equal(matched.matched,true);
      await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,offer!,index,[]);
      const shift=offer!.steps[index]?.relay;
      moved ||= !!shift?.after.loads.some((cell,i)=>cell!==shift.before.loads[i]);
      if(matched.seal_prefix)break;
    }
  }
  assert.ok(moved);
  assert.ok(family.state().cargoDestinationTrials?.['["6,3"]']);
  const done=await game.observed();
  assert.equal((await family.propose(done.observation,done.packet.frame_rows,[],30))?.offer.cargoDestinations,undefined);
});

test('a refused longer row does not overwrite an observed lower bound or consume other poses', async () => {
  const learned=await study(habitat(3,[9,10],directions,'activation'),10);
  const retained=learned.state.transfer!.roles['9']!;
  retained.capacity=2;
  const game=habitat(3,[9,10],directions,'activation',
    {level:2,hideGoals:true,loadPositions:[[3,3],[4,3],[5,3]]});
  const family=createObservedActorComposition();
  family.restore(learned.state);
  const first=await game.observed();
  const proposal=await family.propose(first.observation,first.packet.frame_rows,[],20);
  assert.ok(proposal);
  assert.equal(proposal.offer.kind,'test_extended_chain_capacity');
  assert.equal(proposal.actions.length,1);
  assert.equal((await family.before(proposal,0,first.packet,first.observation)).admitted,true);
  game.perform(proposal.actions[0]!);
  const next=await game.observed();
  await family.record(first.observation,next.observation,proposal.actions[0]!,first.packet.frame_rows,next.packet.frame_rows,proposal,0,[]);
  const memory=family.state();
  assert.equal(memory.roles[9]?.capacity,2);
  assert.ok(memory.guarded.includes(proposal.offer.test!));
  const alternate=await family.propose(next.observation,next.packet.frame_rows,[],19);
  assert.ok(alternate);
  assert.notEqual(alternate.offer.test,proposal.offer.test);
});
