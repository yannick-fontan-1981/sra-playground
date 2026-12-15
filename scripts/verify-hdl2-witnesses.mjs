#!/usr/bin/env node
// A single continuous HDL2 campaign, using only its public commands.
// The public backend receives the identical commands to verify delivered frames
// and animation durations. No solver, state injection or intermediate reset.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const [modulesArgument, witnessArgument, reportArgument] = process.argv.slice(2);
if (!modulesArgument || !witnessArgument || !reportArgument) {
  console.error('Usage: node verify-hdl2-witnesses.mjs <hdl2-modules-directory> <witnesses.json> <report.json>');
  process.exit(2);
}
const modulesDirectory = path.resolve(modulesArgument);
const witnessPath = path.resolve(witnessArgument);
const reportPath = path.resolve(reportArgument);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const copy = value => JSON.parse(JSON.stringify(value));
const sameCell = (a, b) => a.x === b.x && a.y === b.y;
const report = {
  schema: 'hdl2.public-replay-report.v1',
  verified: false,
  mode: 'continuous-campaign',
  startLevel: 1,
  commandSource: 'Recorded ACTION1–ACTION6 commands; no intermediate resets or state injection',
  backendMirror: 'Identical public commands verify the delivered frame and duration contract',
  intermediateResets: 0,
  blockedActions: 0,
  modulesSha256: {},
  levels: [],
  milestones: [],
  closedGateHandleOverlaps: [],
  frameContract: { width: 64, height: 64, palette: [0,15], checkedFrames: 0, stableFramesChecked: 0, animatedObservations: 0, transientDurationMs: 160, stableDurationMs: 0 },
};
const frameDigest = createHash('sha256');
const started = performance.now();

function checkFrames(native, delivered, game, label) {
  assert(Array.isArray(native.frame) && native.frame.length > 0, label + ': native frames are present');
  for (const grid of native.frame) {
    assert.equal(grid.length, 64, label + ': frame height');
    for (const row of grid) {
      assert.equal(row.length, 64, label + ': frame width');
      for (const color of row) assert(Number.isInteger(color) && color >= 0 && color <= 15, label + ': indexed ARC color');
    }
    report.frameContract.checkedFrames += 1;
    frameDigest.update(JSON.stringify(grid));
  }
  const stable = native.frame.at(-1);
  assert.deepEqual(stable, game.render(), label + ': last frame is the current stable native rendering');
  report.frameContract.stableFramesChecked += 1;
  assert.equal(delivered.framesOnly, true, label + ': backend presents native frames only');
  assert.deepEqual(delivered.frames, native.frame, label + ': backend preserves every native frame');
  assert.deepEqual(delivered.frame, stable, label + ': backend stable frame');
  assert.equal(delivered.frameDurationsMs.length, native.frame.length, label + ': one duration per frame');
  assert.deepEqual(delivered.frameDurationsMs, native.frame.map((_, index) => index === native.frame.length - 1 ? 0 : 160), label + ': bounded intermediate durations and persistent stable frame');
  assert.equal(delivered.levelsCompleted, native.levels_completed, label + ': backend credits');
  assert.equal(delivered.state, native.state, label + ': backend status');
  assert.equal(delivered.level, game.engine.state.levelIndex + 1, label + ': backend current level');
  if (native.frame.length > 1) report.frameContract.animatedObservations += 1;
}

function checkMilestone(milestone, game, beforeState, beforeGrips, action) {
  const state = game.engine.state;
  const level = game.engine.level;
  const plate = level.plates.find(item => item.x === 2 && item.y === 2);
  assert(plate, 'L1 replacement plate remains present');
  const weight = state.crates.find(crate => sameCell(crate, plate));
  let exchangeEvidence;
  if (milestone.key === 'plate-replacement') {
    assert(weight && weight.id === 'g2', 'Extra pulling crate replaces the plate actor');
    assert(weight.handles.every(handle => handle.type === 'pull'), 'Extra crate keeps its pulling handles');
    assert(!state.actors.some(actor => sameCell(actor, plate)), 'No actor must remain on the plate');
    const frame=game.render(), x=2+5*weight.x, y=1+5*weight.y;
    for(let dy=1;dy<=3;dy++)for(let dx=1;dx<=3;dx++)assert.equal(frame[y+dy][x+dx],0,'Complete white 3x3 goal mark');
    for(const [dx,dy] of [[0,0],[4,0],[0,4],[4,4]])assert.equal(frame[y+dy][x+dx],plate.color,'Plate association remains visible on the goal crate');
  } else if (milestone.key === 'both-actors-left') {
    assert(weight && weight.id === 'g2', 'Weight continues holding the plate');
    assert.equal(state.actors.length, 2, 'Two actors are present');
    assert(state.actors.every(actor => actor.y >= 7), 'Both actors have actually left the upper chamber');
    assert(!state.actors.some(actor => sameCell(actor, plate)), 'Neither actor is the pressure weight');
  } else if (milestone.key === 'single-actor-exchange') {
    assert.equal(action, 5, 'Solo exchange is caused by ACTION5');
    const moved = state.actors.filter(actor => !sameCell(actor, beforeState.actors.find(previous => previous.id === actor.id)));
    assert.equal(moved.length, 1, 'Exactly one actor changes position during solo exchange');
    const actor = moved[0];
    const previous = beforeState.actors.find(item => item.id === actor.id);
    assert(level.mechanisms.some(item => item.kind === 'exchange' && sameCell(item, previous)), 'Actor starts on an exchange station');
    assert(level.mechanisms.some(item => item.kind === 'exchange' && sameCell(item, actor)), 'Actor arrives on the other exchange station');
    const departureGrips = beforeGrips.filter(grip => grip.actorId === actor.id);
    assert.equal(Boolean(previous.released), false, 'Actor has not released its handle before Space');
    assert(departureGrips.length > 0, 'Actor still grips a crate handle when solo exchange starts');
    for (const grip of departureGrips) {
      const crate = beforeState.crates.find(item => item.id === grip.crateId);
      assert(!level.mechanisms.some(item => item.kind === 'exchange' && sameCell(item, crate)), 'Held crate remains outside the exchange stations');
    }
    assert.equal(actor.released, true, 'Successful solo exchange automatically releases the actor');
    assert(!state.crates.some(crate => game.engine.getGrips(crate).some(grip => grip.actorId === actor.id)), 'Actor arrives without holding a crate handle');
    assert.deepEqual(state.crates, beforeState.crates, 'No crate is exchanged in the solo transfer');
    assert.deepEqual(state.actors.filter(item => item.id !== actor.id), beforeState.actors.filter(item => item.id !== actor.id), 'Other actors remain unchanged during the solo transfer');
    exchangeEvidence = {
      actorId: actor.id,
      departure: { x: previous.x, y: previous.y, released: Boolean(previous.released), grips: departureGrips },
      arrival: { x: actor.x, y: actor.y, released: actor.released },
      automaticRelease: true,
      stationaryCratesUnchanged: true,
      stationaryCrates: copy(state.crates),
    };
  } else throw new Error('Unknown milestone: ' + milestone.key);
  report.milestones.push({ level: 1, key: milestone.key, afterAction: milestone.afterAction, verified: true, actors: copy(state.actors), pressureCrate: weight?.id ?? null, ...(exchangeEvidence && { exchangeEvidence }) });
}

try {
  const witnessBytes = fs.readFileSync(witnessPath);
  report.witnessSha256 = sha256(witnessBytes);
  const witness = JSON.parse(witnessBytes);
  assert.equal(witness.schema, 'hdl2.public-witnesses.v1');
  for (const filename of ['engine.mjs','levels.mjs','render.mjs','campaign.mjs','backend.ts']) {
    report.modulesSha256[filename] = sha256(fs.readFileSync(path.join(modulesDirectory, filename)));
  }
  const [{ default: HDL2Game }, { default: levels }, { createHdl2Backend }, { default: HDL2Engine, gateOpen }] = await Promise.all([
    import(pathToFileURL(path.join(modulesDirectory, 'campaign.mjs')).href),
    import(pathToFileURL(path.join(modulesDirectory, 'levels.mjs')).href),
    import(pathToFileURL(path.join(modulesDirectory, 'backend.ts')).href),
    import(pathToFileURL(path.join(modulesDirectory, 'engine.mjs')).href),
  ]);
  const {handleCell}=HDL2Engine;
  assert.equal(levels.length, 8, 'This delivery has eight authored levels');
  assert.equal(witness.levels.length, levels.length, 'One witness for every authored level');
  const game = new HDL2Game(levels);
  const backend = createHdl2Backend();
  const loaded = backend.dispatch({ type: 'load', code: 'HDL2', level: 1 });
  assert.equal(game.mode, 'campaign');
  assert.equal(game.engine.state.levelIndex, 0);
  checkFrames(game.observe(), loaded, game, 'initial observation');
  const creditProgression = [];
  let totalActions = 0;

  for (let index = 0; index < levels.length; index += 1) {
    const entry = witness.levels[index];
    assert.equal(entry.level, index + 1);
    assert.equal(entry.id, levels[index].id);
    assert.equal(entry.actionCount, entry.actions.length);
    const counts = { movements: 0, clicks: 0, space: 0, undo: 0, resets: 0 };
    const beforeFrames = report.frameContract.checkedFrames;
    let lateralExits = 0;
    for (let offset = 0; offset < entry.actions.length; offset += 1) {
      assert.equal(game.engine.state.levelIndex, index, 'No premature or manual level change');
      assert.equal(game.status, 'NOT_FINISHED', 'Campaign continues until the final winning action');
      const command = entry.actions[offset];
      const action = typeof command === 'number' ? command : command.action;
      assert(Number.isInteger(action) && action >= 1 && action <= 6, 'Witness uses only ACTION1–ACTION6');
      const data = action === 6 ? { x: command.x, y: command.y } : {};
      if (action <= 4) counts.movements += 1;
      else if (action === 5) counts.space += 1;
      else counts.clicks += 1;
      const beforeState = copy(game.engine.state);
      const beforeGrips = beforeState.crates.flatMap(crate => game.engine.getGrips(crate).map(grip => ({
        actorId: grip.actorId, crateId: crate.id, side: grip.side, type: grip.type, x: grip.x, y: grip.y,
      })));
      const native = game.step(action, data);
      const delivered = backend.dispatch({ type: 'action', actionId: action, data });
      totalActions += 1;
      if (game.lastEvent.blocked) report.blockedActions += 1;
      assert.equal(game.lastEvent.blocked, false, `L${index + 1} action ${offset + 1}: ${game.lastEvent.reason}`);
      if (game.lastEvent.lateralExit) {
        lateralExits += 1;
        assert.deepEqual(game.engine.state.crates,beforeState.crates,'Lateral exit leaves every crate in place');
      }
      if(game.engine.state.levelIndex===index) {
        const state=game.engine.state, level=game.engine.level;
        for(const gate of level.gates||[])if(!gateOpen(gate,state,level)) {
          for(const crate of state.crates)for(const handle of crate.handles)if(sameCell(handleCell(crate,handle),gate)) {
            if(!report.closedGateHandleOverlaps.some(o=>o.level===index+1&&o.crate===crate.id&&sameCell(o.gate,gate)))
              report.closedGateHandleOverlaps.push({level:index+1,afterAction:offset+1,crate:crate.id,handle:handle.side,gate:{x:gate.x,y:gate.y},blocked:false});
          }
        }
      }
      assert.equal(native.action_input.id, action, 'Observed action is the submitted public command');
      assert.deepEqual(native.action_input.data, data, 'Observed action data matches');
      assert.equal(native.full_reset, false, 'No reset occurs during the witness');
      checkFrames(native, delivered, game, `L${index + 1} action ${offset + 1}`);
      for (const milestone of entry.milestones || []) if (milestone.afterAction === offset + 1) checkMilestone(milestone, game, beforeState, beforeGrips, action);
      if (offset < entry.actions.length - 1) assert.equal(native.levels_completed, index, 'A level is credited on its final recorded command');
      else {
        assert.equal(native.levels_completed, index + 1, 'Final command credits this level');
        assert.equal(game.lastEvent.completedLevel, index, 'Native completion identifies the room just finished');
        creditProgression.push(native.levels_completed);
        if (index < levels.length - 1) {
          assert.equal(game.lastEvent.advanced, true, 'Native engine automatically advances');
          assert.equal(game.engine.state.levelIndex, index + 1);
          assert.equal(native.state, 'NOT_FINISHED');
        } else assert.equal(native.state, 'WIN');
      }
    }
    report.levels.push({ level: index + 1, id: entry.id, title: levels[index].title, actionCount: entry.actions.length, counts, lateralExits, frames: report.frameContract.checkedFrames - beforeFrames, completed: true });
  }
  assert.deepEqual(creditProgression, [1,2,3,4,5,6,7,8]);
  assert.equal(game.status, 'WIN');
  assert.equal(game.completed.size, 8);
  assert.equal(game.totalActions, totalActions);
  assert.deepEqual(game.levelActions, witness.levels.map(entry => entry.actionCount));
  assert.equal(report.milestones.length, 3, 'All three L1 liberation milestones are witnessed');
  for (const result of report.levels.slice(4)) assert(result.lateralExits >= 2, `L${result.level}: both heavy side porters actually leave laterally`);
  assert(report.closedGateHandleOverlaps.some(o=>o.level===7&&o.crate==='m1'),'L7 accepts a brown handle over a closed floor gate');
  report.finalState = game.observe().state;
  report.levelsCompleted = game.completed.size;
  report.creditProgression = creditProgression;
  report.totalActions = totalActions;
  // Separate reachable L7 diagnostic requested by the user: a free handle
  // enters an already closed gate, while an actor body is still rejected.
  const focus=new HDL2Game(levels);
  focus.practice(6);
  const approach=[1,3,1,4,4,4,1,4,2,2,5,3,2,4,4,1,4,2];
  for(const action of approach){focus.step(action);assert.equal(focus.lastEvent.blocked,false);}
  const gate=focus.engine.level.gates.find(g=>g.x===10&&g.y===7);
  const crate=focus.engine.state.crates.find(c=>c.id==='g1');
  assert.equal(gateOpen(gate,focus.engine.state,focus.engine.level),false);
  assert.deepEqual(handleCell(crate,crate.handles.find(h=>h.side==='S')),{x:10,y:7});
  assert.equal(focus.lastEvent.changed,true);
  assert(![...focus.engine.state.actors,...focus.engine.state.crates].some(body=>sameCell(body,gate)));
  const actorApproach=[3,2,3,2,2,4,4];
  for(const action of actorApproach){focus.step(action);assert.equal(focus.lastEvent.blocked,false);}
  const unchanged=copy(focus.engine.state);
  focus.step(1);
  assert.equal(focus.lastEvent.blocked,true);
  assert.deepEqual(focus.engine.state.actors,unchanged.actors);
  assert.deepEqual(focus.engine.state.crates,unchanged.crates);
  report.focusedGateChecks={level:7,approach,actorApproach,rejectedActorAction:1,closedGate:{x:10,y:7},freeHandleEntryAccepted:true,actorEntryRejected:true};
  report.nativeFramesSha256 = frameDigest.digest('hex');
  report.elapsedMs = Math.round(performance.now() - started);
  report.verified = true;
  console.log(`HDL2: WIN, 8/8, ${totalActions} public actions; levels ${game.levelActions.join(', ')}; zero blocked actions or intermediate resets.`);
} catch (error) {
  report.error = error instanceof Error ? error.message : String(error);
  report.elapsedMs = Math.round(performance.now() - started);
  process.exitCode = 1;
  console.error('HDL2 replay verification failed: ' + report.error);
} finally {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  console.log(reportPath);
}
