import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { families, worldSpec, physicalGrammar, playWorld, certify, verified, physicalReturns } from './sic-independent-worlds.mjs';
import { createHash } from 'node:crypto';
import { loadNative, executePublicWorld } from './sic-public-world-replay.mjs';

const budget={actions:36,activeTimeMs:180000,source:'matched_comparison'};
const searchCap=160000;
const [mode,split,output,limitText='2',sealedPlan,reference]=process.argv.slice(2);
const limit=Number(limitText);
assert.ok(['certify','native','grammar','challenge'].includes(mode) && ['development','reserve'].includes(split) && output && Number.isInteger(limit) && limit>=1);
const seed=split==='development'?20261130:7214723;
const sha = data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
if(reference) assert.ok(sealedPlan);
const native = mode==='native' || mode==='challenge' ? await loadNative(reference) : null;
const execute = spec => executePublicWorld(playWorld(spec),native,budget);

// The native process can replay a sealed list of fixtures. The session and the
// controller exchange observations and commands; route certificates are discarded.
async function replayPlan() {
  assert.equal(mode,'native');
  const plan=JSON.parse(await readFile(sealedPlan,'utf8'));
  assert.equal(plan.split,split);
  assert.equal(plan.mode,'certify');
  assert.deepEqual(plan.budget,budget);
  assert.equal(plan.seed,seed);
  for(const [name,family] of Object.entries(families)) {
    if(family.split!==split)continue;
    assert.equal(plan.rows.filter(row=>row.name===name&&row.status==='certified').length,limit);
  }
  const rows=[];
  for(const row of plan.rows) {
    if(row.status!=='certified'){rows.push(row);continue;}
    assert.equal(families[row.name]?.split,split);
    const spec=worldSpec(row.name,row.i,seed);
    assert.equal(sha([spec.rows,spec.circuits,spec.gates]),row.fixture);
    assert.equal(sha(playWorld(spec).observe().frame),row.firstView);
    const outcome=await execute(spec);
    const physical=physicalReturns(spec,outcome.issued);
    assert.equal(physical.completed,outcome.won);
    rows.push({...row,outcome,physical});
  }
  return rows;
}

async function generate() {
  const rows=[];
  for(const [name,definition] of Object.entries(families)) {
    if(definition.split!==split)continue;
    let accepted=0;
    const fingerprints=new Set();
    for(let i=0;i<20 && accepted<limit;i++) {
      const spec=worldSpec(name,i,seed);
      const shape=sha([spec.rows,spec.circuits,spec.gates]);
      if(fingerprints.has(shape))continue;
      fingerprints.add(shape);
      const full=certify(spec,budget.actions,searchCap);
      if(full.status!=='solved'){rows.push({name,i,status:full.status,expanded:full.expanded});continue;}
      assert.ok(verified(spec,full),'Independent level certificate failed on public game backend');
      const withoutWater=definition.terrain==='water'?certify(spec,budget.actions,searchCap,{noSinking:true}).status:null;
      const withoutGate=definition.circuit?certify(spec,budget.actions,searchCap,{noGateChange:true}).status:null;
      if((withoutWater && withoutWater!=='unreachable_in_budget')||(withoutGate && withoutGate!=='unreachable_in_budget')){
        rows.push({name,i,status:'causal_requirement_unverified',withoutWater,withoutGate,minimum:full.actions.length});
        continue;
      }
      accepted++;
      const outcome=mode==='native'?await execute(spec):null;
      rows.push({name,i,status:'certified',minimum:full.actions.length,expanded:full.expanded,withoutWater,withoutGate,
        firstView:sha(playWorld(spec).observe().frame),fixture:shape,outcome,oracleEffects:physicalReturns(spec,full.actions)});
    }
  }
  return rows;
}

async function publish(rows) {
  await writeFile(output,JSON.stringify({split,mode,budget,seed,rows})+'\n');
  for(const row of rows) console.log(row.name,row.i,row.status,row.minimum??'',row.outcome?.won??'',row.outcome?.actions??'',row.outcome?.reason??'',row.outcome?.families??'');
}

function expandPhysicalGrammar() {
  const rows=[];
  for(const {spec,substrate,topology,closedWhen,truth,index} of physicalGrammar(seed)) {
    const rule=JSON.stringify([substrate,truth]);
    const full=certify(spec,budget.actions,searchCap);
    const label={name:[substrate,topology,...closedWhen].join('/'),index,rule,status:full.status,expanded:full.expanded};
    if(full.status!=='solved'){rows.push(label);continue;}
    assert.ok(verified(spec,full));
    const mandatory=[];
    const unresolved=[];
    const effects=substrate==='water'?[['convert_cargo',{noSinking:true}]]:[];
    for(const i of spec.gates.keys()) effects.push(['change_gate_'+i,{frozenGate:i}]);
    for(const [effect,restriction] of effects) {
      const result=certify(spec,budget.actions,searchCap,restriction).status;
      if(result==='unreachable_in_budget')mandatory.push(effect);
      if(result==='state_cap')unresolved.push(effect);
    }
    rows.push({...label,minimum:full.actions.length,mandatory,unresolved,oracleEffects:physicalReturns(spec,full.actions)});
  }
  return rows;
}

async function replayNewRules() {
  const plan=JSON.parse(await readFile(sealedPlan,'utf8'));
  assert.equal(plan.mode,'grammar');
  assert.equal(plan.seed,seed);
  assert.deepEqual(plan.budget,budget);
  const worldByKey=new Map([...physicalGrammar(seed)].map(({substrate,topology,closedWhen,index,spec})=>
    [[substrate,topology,...closedWhen,index].join('/'),spec]));
  const rules=new Set();
  const rows=[];
  for(const row of plan.rows) {
    if(rules.size===limit)break;
    const [substrate,truth]=JSON.parse(row.rule);
    const first=truth[0], last=truth.at(-1);
    // Choose certified worlds with cargo conversion and two gates that move in
    // opposite directions under an all-input change. Use one layout per rule.
    if(substrate!=='water'||row.mandatory?.length!==3||first.length!==2||first[0]===first[1]||first.some((value,i)=>value===last[i])||rules.has(row.rule))continue;
    const spec=worldByKey.get([row.name,row.index].join('/'));
    assert.ok(spec);
    const outcome=await execute(spec);
    const physical=physicalReturns(spec,outcome.issued);
    assert.equal(physical.completed,outcome.won);
    rows.push({...row,outcome,physical});
    rules.add(row.rule);
  }
  assert.equal(rules.size,limit);
  return rows;
}

if(mode==='grammar') {
  const rows=expandPhysicalGrammar();
  await writeFile(output,JSON.stringify({split,mode,budget,seed,rows})+'\n');
  console.log(JSON.stringify({layouts:rows.length,rules:new Set(rows.map(row=>row.rule)).size,
    solved:rows.filter(row=>row.status==='solved').length,stateCaps:rows.filter(row=>row.status==='state_cap').length,
    mandatoryPatterns:[...new Set(rows.filter(row=>row.status==='solved').map(row=>row.mandatory.join('+')))]}));
} else if(mode==='challenge') await publish(await replayNewRules());
else await publish(sealedPlan ? await replayPlan() : await generate());
