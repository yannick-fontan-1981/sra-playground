import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { planConditionalAccess } from '../src/sic/access-policy.ts';

// Each experiment receives a public model with two live explanations.
// The executor holds a separate choice of which explanation is real.
const histories = {
  superposition: {
    legal: [['couple'], ['press', 'reflect', 'uncover'], ['press', 'reflect']],
    change(state, action, spec) {
      const { phase, law } = state;
      if (action === 'couple' && phase === 0) return [1, 'same composite', 0];
      if (action === 'uncover' && phase === 1) return [2, law ? 'optical role visible' : 'contact role visible', 0];
      if ((action === 'press' || action === 'reflect') && (phase === 1 || phase === 2)) {
        return action === (law ? 'reflect' : 'press') ? [3, 'access', 0] : [4, 'support lost', 0];
      }
    },
  },
  temporal: {
    legal: [['arm'], ['wait', 'observe phase', 'cross'], ['wait', 'observe phase', 'cross']],
    change(state, action, spec) {
      const { phase, law, ticks } = state;
      if (action === 'arm' && phase === 0) return [1, 'armed', 0];
      if (phase !== 1 && phase !== 2) return;
      const first = spec.delay + law * spec.interval, last = first + spec.window;
      if (action === 'wait' && ticks < last) return [1, ticks+1 >= last ? 'expired' : 'same phase view', ticks+1];
      if (action === 'observe phase' && ticks < last) {
        return [2, ticks >= first ? 'opening confirmed' : 'still closed', ticks];
      }
      if (action === 'cross') {
        return ticks >= first && ticks < last ? [3, 'access', ticks] : [4, 'crossing refused', ticks];
      }
    },
  },
  handoff: {
    legal: [['hold'], ['test owner', 'transfer left', 'transfer right', 'release'],
      ['take reserve', 'transfer left', 'transfer right'], ['transfer left', 'transfer right', 'release'],
      ['release']],
    change(state, action, spec) {
      const { phase, law, ticks } = state;
      if (phase===0 && action==='hold') return [1, 'support occupied', spec.reserve];
      if (phase===1 && action==='test owner' && ticks>=spec.cost) {
        return [2, law ? 'right role responds' : 'left role responds', ticks-spec.cost];
      }
      if (phase===2 && action==='take reserve' && ticks>=spec.reserveUse) return [3,'reserve intact',ticks-spec.reserveUse];
      if (phase===4 && action==='release') return [5,'access preserved',ticks];
      if (phase===1 && action==='release') return [6,'support lost',ticks];
      if ((phase===1 || phase===2 || phase===3) && action===('transfer '+(law?'right':'left'))) {
        if (!spec.requiresReserve || phase===3) return [4,'transfer confirmed',ticks];
      } else if (action.startsWith('transfer')) {
        return [6,'transfer refused',ticks];
      }
    },
    goal: 5,
    failed: 6,
  },
};

const referenceURL = process.argv[2];
if (!referenceURL) throw new Error('Usage: node scripts/sic-public-reasoning-pilot.mjs <reference access-policy.ts> [--active-probe]');
const { planConditionalAccess: reference } = await import(pathToFileURL(resolve(referenceURL)).href);
const activeProbe = process.argv.includes('--active-probe');
const worlds = 2;
const families = {
  superposition: [{}],
  temporal: Array.from({length:3}, (_, i) => i+1).flatMap(delay =>
    [1, 2, 3].flatMap(interval => [1, 2, 4].map(window => ({delay,interval,window})))),
  handoff: [1,2,3].flatMap(reserve => [1,2].flatMap(cost =>
    [1,2].flatMap(reserveUse => [false,true].map(requiresReserve => ({reserve,cost,reserveUse,requiresReserve}))))),
};

function compare(stages, coupling, plan, budget, enableProbe = false) {
  const goal=stages.length;
  const initial = Array.from({length: worlds},(_, law)=>{
    const first= {law, stage: 0, phase:0, ticks:0};
    const options = coupling==='unknown' ? [0,1] : [coupling==='invert' ? 1-law : law];
    return options.map(nextLaw=>({...first,nextLaw}));
  }).flat();
  // This key is for the belief, never the identity of the physical world.
  const worldKey = ({law,nextLaw,stage,phase,ticks}) => [law,nextLaw,stage,phase,ticks].join('/');
  const key = states => states.map(worldKey).join(';');
  const advance=(current,action)=>{
    const next=stages[current.stage];
    if(!next)return null;
    const outcome=next.machine.change(current,action,next.spec);
    if(!outcome)return null;
    const [phase,observation,ticks]=outcome;
    if(phase===(next.machine.failed??4)) return {observation,state:{...current,stage:-1}};
    if(phase===(next.machine.goal??3)) {
      return {observation,state:{...current,law:current.nextLaw,stage:current.stage+1,phase:0,ticks:0}};
    }
    return {observation,state:{...current,phase,ticks}};
  };
  function* choices(states, preserveAccess) {
    const current=states[0];
    if(!current)return;
    for(const action of stages[current.stage]?.machine.legal[current.phase]??[]){
      const effects=states.map(model=>advance(model,action));
      if(effects.some(effect=>!effect || (preserveAccess && effect.state.stage < 0)))continue;
      yield {action,outcomes:effects.map(effect=>({observation:effect.observation,state:[effect.state]}))};
    }
  }
  const resolve = (belief, remaining, probe = false) => plan({
    initial: belief,
    key,
    budget: remaining,
    choices: states => choices(states, probe),
    goal: states => states.every(state => state.stage === goal) || (probe && states.length < belief.length),
    mergeIndistinguishable: successors => successors.flat().sort((a,b) => a.law-b.law || a.nextLaw-b.nextLaw),
  });
  const result = resolve(initial, budget);
  const replay = initial.map(world=>{
    let current=world, policy=result.policy, commands=0, invalid=false;
    let secondTests=0;
    let belief = initial, remainingStates = budget.states - result.discovered;
    let canRetryFullPlan = false, probePlans = 0;
    const replan = probe => {
      const planned = resolve(belief, {commands: budget.commands - commands, states: remainingStates}, probe);
      remainingStates -= planned.discovered;
      return planned.policy;
    };
    while (commands < budget.commands && (!enableProbe || !belief.every(model => model.stage === goal))) {
      if (!policy && enableProbe && remainingStates > 0) {
        if (canRetryFullPlan) policy = replan(false);
        if (!policy && belief.length > 1 && remainingStates > 0) {
          policy = replan(true);
          if (policy) {
            canRetryFullPlan = true;
            probePlans++;
          }
        }
      }
      if (!policy) break;
      if(current.stage===1&&['uncover','observe phase','test owner'].includes(policy.action))secondTests++;
      const effect=advance(current,policy.action);
      commands++;
      if(!effect||effect.state.stage===-1){invalid=true;break;}
      if(!Object.hasOwn(policy.branches,effect.observation)){invalid=true;break;}
      if (enableProbe) {
        // Reconstruct the remaining explanations exclusively from the public
        // command and returned observation. The actual world stays in the executor.
        const compatible = belief.map(model => advance(model, policy.action))
          .filter(outcome => outcome?.observation === effect.observation).map(outcome => outcome.state);
        belief = [...new Map(compatible.map(model => [worldKey(model), model])).values()];
      }
      current=effect.state;
      policy=policy.branches[effect.observation];
    }
    return {won:current.stage===goal,invalid,commands,secondTests,probePlans};
  });
  if (result.policy !== null && plan === planConditionalAccess) assert.ok(replay.every(run => run.won));
  return { replay, status: result.status };
}

function recordPaired(row, stages, coupling, budget) {
  const { replay: old } = compare(stages, coupling, reference, budget);
  const { replay: next, status } = compare(stages, coupling, planConditionalAccess, budget, activeProbe);
  assert.equal(old.length, next.length);
  row.conditions++;
  row.worlds += next.length;
  for (const [index, candidate] of next.entries()) {
    const baseline = old[index];
    row.old += Number(baseline.won);
    row.new += Number(candidate.won);
    row.inadmissibleOld += Number(baseline.invalid);
    row.inadmissibleNew += Number(candidate.invalid);
    row.commandsOld += baseline.commands;
    row.commandsNew += candidate.commands;
    row.gained += Number(candidate.won && !baseline.won);
    if (baseline.won && !candidate.won) {
      row.lost++;
      if (status === 'state-budget') row.lossStateBudget++;
      if (status === 'no-policy') row.lossNoPolicy++;
    }
    row.secondTests += candidate.secondTests;
    row.probePlans += candidate.probePlans;
    if (candidate.won && baseline.won) {
      row.commonWinCommandsOld += baseline.commands;
      row.commonWinCommandsNew += candidate.commands;
    }
    assert.ok(!candidate.invalid);
  }
}

const emptyComparison = () => ({
  conditions: 0, worlds: 0, old: 0, new: 0, inadmissibleOld: 0, inadmissibleNew: 0,
  gained: 0, lost: 0, lossStateBudget: 0, lossNoPolicy: 0, secondTests: 0, probePlans: 0,
  commandsOld: 0, commandsNew: 0, commonWinCommandsOld: 0, commonWinCommandsNew: 0,
});

const report = {};
for (const [name, variants] of Object.entries(families)) {
  const row = report[name] = emptyComparison();
  for (const spec of variants) {
    recordPaired(row, [{machine: histories[name], spec}], 'same', {commands: 12, states: 192});
  }
}
const compositions = {};
for (const [firstName, firstSpecs] of Object.entries(families)) {
  for (const [secondName, secondSpecs] of Object.entries(families)) {
    if (firstName === secondName) continue;
    for (const coupling of ['same', 'invert', 'unknown']) {
      const row = compositions[firstName+' → '+secondName+' / '+coupling] = emptyComparison();
      for (const first of firstSpecs) for (const second of secondSpecs) {
        const stages = [{machine: histories[firstName], spec: first}, {machine: histories[secondName], spec: second}];
        recordPaired(row, stages, coupling, {commands: 16, states: 256});
      }
    }
  }
}
console.log(JSON.stringify({families: report, compositions}));
