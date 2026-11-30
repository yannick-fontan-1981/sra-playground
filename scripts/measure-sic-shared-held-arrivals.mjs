import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { linkedSpec, mirrorLinkedSpec, programAt } from './sic-linked-cascade-worlds.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { openSyntheticWorld, originalRuleKernel, roleGlyph } from './sic-source-rule-kernels.mjs';
import { checkpoints } from './sic-ordered-checkpoints.mjs';

const [mode, output, sealFile, caseId, reference, profilePath] = process.argv.slice(2);
assert.ok(output && ['seal', 'native', 'course', 'cold'].includes(mode));
const budget = { actions: 80, activeTimeMs: 70000, source: 'matched_comparison' };
const hash = value => createHash('sha256').update(value).digest('hex');
const stamp = frame => hash(JSON.stringify(frame));
const save = value => writeFile(output, JSON.stringify(value, null, 2) + '\n');

const locations = [
  { start: [7, 2], landing: [8, 2], goal: [9, 2], direction: 'E', reverse: 'W', onward: 4 },
  { start: [12, 1], landing: [12, 2], goal: [12, 3], direction: 'S', reverse: 'N', onward: 2 },
  { start: [17, 2], landing: [16, 2], goal: [15, 2], direction: 'W', reverse: 'E', onward: 3 },
];

function fixture(roles, { seed, depth, side, mirror }) {
  const program = programAt(seed);
  const base = linkedSpec({ ...program, layers: program.layers.slice(0, depth) }, side);
  const rows = base.rows.map(row => [...row]);
  const placed = (point, value) => { rows[point[1]][point[0]] = value; };
  const at = ([x, y]) => ({ x, y });
  const controller = roles[0];
  const recipients = roles.slice(1).map((role, i) => ({ role, ...locations[i] }));
  placed([3, 1], roleGlyph[controller]);
  // Every goal opens into the same transverse chamber. Its approach still
  // needs a distinct gated landing, before the holder can leave the plate.
  for (let x = 9; x <= (recipients.length === 2 ? 12 : 15); x++) placed([x, 3], '.');
  const gates = base.gates.filter(gate => gate.circuit !== 'arrival');
  for (const peer of recipients) {
    placed(peer.start, roleGlyph[peer.role]);
    placed(peer.landing, '.');
    placed(peer.goal, 'g');
    gates.push({ circuit: 'arrival', at: at(peer.start), direction: peer.direction, closedWhen: 'pressed' },
      { circuit: 'arrival', at: at(peer.landing), direction: peer.reverse, closedWhen: 'released' });
  }
  const spec = { ...base, rows: rows.map(row => row.join('')), gates };
  const map = ([x,y]) => mirror ? [19-x,y] : [x,y];
  const direction = action => mirror ? action === 3 ? 4 : action === 4 ? 3 : action : action;
  return { spec: mirror ? mirrorLinkedSpec(spec) : spec, controller, recipients,
    site: { start: map([3,1]), goal: map([3,2]), plate: map([side ? 4 : 2,2]) },
    lane: peer => ({ start: map(peer.start), landing: map(peer.landing), goal: map(peer.goal), action: direction(peer.onward) }),
    activate: direction(side ? 4 : 3), release: direction(side ? 3 : 4) };
}

const atPoint = ({ x, y }, [column, row]) => x === column && y === row;
const nextRoom = entry => ({ ...entry, seed: entry.seed + 4451, side: 1 - entry.side, mirror: !entry.mirror });
function proof(core, board) {
  const model = core.compileLevel(board.spec);
  const start = core.initialState(model);
  const player = (state, role) => state.heroes.find(actor => actor.kind === role);
  const select = (state, role) => {
    const pixel = core.cellToPixel(player(state, role).at);
    return core.stepDetailed(model, state, 6, { x: pixel.x + 1, y: pixel.y + 1 }).state;
  };
  const move = (state, action) => core.stepDetailed(model, state, action).state;
  const entry = move(select(start, board.controller), 2);
  const idle = move(entry, board.release);
  assert.ok(board.recipients.every(peer => atPoint(player(idle, peer.role).at, board.lane(peer).start)));
  let progress = move(entry, board.activate);
  assert.ok(atPoint(player(progress, board.controller).at, board.site.plate));
  assert.ok(board.recipients.every(peer => atPoint(player(progress, peer.role).at, board.lane(peer).landing)));
  const consumed = [];
  let restoredOnEarlyRelease = 0;
  for (const peer of board.recipients) {
    const lane = board.lane(peer);
    progress = move(select(progress, peer.role), lane.action);
    assert.ok(atPoint(player(progress, peer.role).at, lane.goal));
    consumed.push(peer.role);
    if (consumed.length === 1) {
      const released = move(select(progress, board.controller), board.release);
      restoredOnEarlyRelease = board.recipients.filter(other => !consumed.includes(other.role)
        && atPoint(player(released, other.role).at, board.lane(other).start)).length;
      assert.equal(restoredOnEarlyRelease, board.recipients.length - 1);
      assert.equal(released.complete, false);
    }
  }
  assert.ok(move(select(progress, board.controller), board.release).complete);
  return { recipients: board.recipients.length, restoredOnEarlyRelease,
    witnessActions: 5 + 2 * board.recipients.length };
}

const cases = [
  { id: 'trio16-left', game: 16, seed: 39217, depth: 2, side: 0, mirror: false, offset: 0 },
  { id: 'trio17-right-reflected', game: 17, seed: 71519, depth: 4, side: 1, mirror: true, offset: 5 },
  { id: 'trio19-bard', game: 19, seed: 61119, depth: 3, side: 0, mirror: false, offset: 11 },
  { id: 'quartet22-right', game: 22, seed: 64319, depth: 3, side: 1, mirror: false, offset: 0 },
  { id: 'quartet23-left-reflected', game: 23, seed: 91229, depth: 5, side: 0, mirror: true, offset: 7 },
  { id: 'quartet25-aura', game: 25, seed: 119123, depth: 6, side: 1, mirror: true, offset: 3 },
];

async function prepare(entry) {
  const kernel = await originalRuleKernel(entry.game);
  // The family may sort roles differently from the order in the type union.
  const draft = fixture(kernel.roles, entry);
  const initial = kernel.core.initialState(kernel.core.compileLevel(draft.spec));
  const selected = initial.heroes[initial.active].kind;
  const roles = [selected, ...kernel.roles.filter(role => role !== selected)];
  return { ...kernel, board: fixture(roles, entry) };
}

function publicCanvas(base, offset) {
  const recolor=frame=>frame.map(row=>row.map(ink=>(ink+offset)%16));
  const observe=board=>({...board,frame:recolor(board.frame),frames:board.frames.map(recolor),
    palette:board.palette?.map((_,i)=>board.palette[(i-offset+16)%16])});
  return { recolor, world:{observe:()=>observe(base.observe()),step:(id,data)=>observe(base.step(id,data)),
    undo:()=>observe(base.undo()),reset:()=>observe(base.reset())} };
}

if (mode === 'seal') {
  const measured = [];
  for (const entry of cases) {
    try {
      const { core, board, digest, Session } = await prepare(entry);
      const positive = proof(core, board);
      const opposite = await prepare({ ...entry, side: 1 - entry.side });
      assert.equal(stamp(openSyntheticWorld(Session, board.spec).observe().frame),
        stamp(openSyntheticWorld(Session, opposite.board.spec).observe().frame));
      measured.push({ ...entry, kernel: digest, ...positive });
    } catch (error) {
      console.log(JSON.stringify({ id: entry.id, failure: String(error.message).slice(0, 120) }));
    }
  }
  assert.ok(measured.length);
  await save({ budget, measured });
  console.log(JSON.stringify(measured.map(({ id, recipients, restoredOnEarlyRelease }) => ({ id, recipients, restoredOnEarlyRelease }))));
} else {
  const raw = await readFile(sealFile);
  const seal = JSON.parse(raw);
  assert.deepEqual(seal.budget, budget);
  const entry = seal.measured.find(item => item.id === caseId);
  assert.ok(entry);
  const activeEntry = mode === 'cold' ? nextRoom(entry) : entry;
  const { core, board, Session, digest } = await prepare(activeEntry);
  assert.equal(digest, entry.kernel);
  if(mode==='course'){
    const next=nextRoom(entry);
    const following=await prepare(next);
    proof(core,following.board);
    const session=new Session([board.spec,following.board.spec],'LAB0');
    const {world}=publicCanvas({observe:()=>session.observe(),step:(id,data)=>session.action(id,data),
      undo:()=>session.undo(),reset:()=>session.reset()},entry.offset);
    const result=await executePublicWorld(world,await loadNative(reference),budget,{recovery:true,targetLevels:2});
    const levels=Array.from({length:2},(_,i)=>{
      const steps=result.issued.filter(step=>step.level===i+1);
      const start=result.issued.findIndex(step=>step.level===i+1);
      return {level:i+1,commands:steps.length,completed:steps.some(step=>step.levelsCompleted>=i+1),
        heldArrival:steps.flatMap((step,j)=>step.strategy==='consume_observed_held_arrival'?[start+j+1]:[]),
        firstDecisions:steps.slice(0,12).map(({id,family,strategy})=>({id,family,strategy}))};
    });
    const receipt={fixture:caseId,seal:hash(raw),reference:reference??null,budget,
      second:{seed:next.seed,side:next.side,mirror:next.mirror},won:result.won,
      levelsCompleted:result.levelsCompleted,operations:result.operations,reason:result.reason,trace:result.trace,levels};
    await save(receipt);
    console.log(JSON.stringify(receipt));
    process.exit(0);
  }
  const {recolor,world}=publicCanvas(openSyntheticWorld(Session,board.spec),entry.offset);
  const result = await executePublicWorld(world, await loadNative(reference), budget, { recovery: true });
  const model = core.compileLevel(board.spec), trail = [];
  let state = core.initialState(model), recovery = 0;
  const reverse = [];
  const recover = index => {
    while (result.recoveries[recovery]?.at === index) {
      const item = result.recoveries[recovery++];
      assert.equal(stamp(recolor(core.renderWorld(model,state))), item.before);
      if (item.method === 'undo') state = reverse.pop() ?? state;
      else { state = core.initialState(model); reverse.length = 0; }
      assert.equal(stamp(recolor(core.renderWorld(model,state))), item.after);
    }
  };
  for (const [index, command] of result.issued.entries()) {
    recover(index);
    assert.equal(stamp(recolor(core.renderWorld(model,state))), command.before);
    const reply = core.stepDetailed(model, state, command.id, command.data ?? undefined);
    if (JSON.stringify(state) !== JSON.stringify(reply.state) && !reply.blockedMirrorIndices?.length) reverse.push(state);
    state = reply.state;
    assert.equal(stamp(recolor(core.renderWorld(model,state))), command.after);
    const at = role => state.heroes.find(actor => actor.kind === role).at;
    trail.push({ turn: index + 1, command: command.id, family: command.family, kind: command.strategy,
      control: atPoint(at(board.controller),board.site.plate),
      arrivals: board.recipients.filter(peer => atPoint(at(peer.role),board.lane(peer).landing)).length,
      consumed: board.recipients.filter(peer => atPoint(at(peer.role),board.lane(peer).goal)).length });
  }
  recover(result.issued.length);
  assert.equal(recovery, result.recoveries.length);
  assert.equal(state.complete, result.won);
  const receipt = { fixture: caseId, seal: hash(raw), reference: reference ?? null, budget, won: result.won,
    operations: result.operations, recoveries: result.recoveries.length, trace: result.trace, reason: result.reason, trail,
    ...(mode==='cold'?{cold:{seed:activeEntry.seed,side:activeEntry.side,mirror:activeEntry.mirror}}:{}) };
  await save(receipt);
  if(profilePath&&result.won){
    const observerCore={...core,renderWorld:(world,state)=>recolor(core.renderWorld(world,state))};
    const {states}=checkpoints(observerCore,model,result.issued,result.recoveries);
    await writeFile(profilePath,JSON.stringify({receipt,states})+'\n');
  }
  console.log(JSON.stringify({ fixture: caseId, won: result.won, operations: result.operations, reason: result.reason,
    maximumArrivals: Math.max(0,...trail.map(step => step.arrivals)), maximumConsumed: Math.max(0,...trail.map(step => step.consumed)) }));
}
