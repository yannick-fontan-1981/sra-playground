import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

function summarize(row, target, cap, time) {
  assert.equal(row.authority, row.actions);
  assert.ok(['paused','stopped','timeout'].includes(row.status) || row.reason === 'level_wall_time_budget');
  assert.equal(row.target,target);
  assert.equal(row.levelStats.length, Math.min(target,row.levels+1));
  for (const [i,level] of row.levelStats.entries()) {
    assert.equal(level.level,i+1);
    assert.equal(level.won,i<row.levels);
    assert.equal(level.budget.source,'matched_comparison');
    assert.equal(level.budget.actions,cap);
    assert.equal(level.budget.activeTimeMs,time);
    assert.ok(level.actions<=cap);
  }
  assert.equal(row.levelStats.reduce((n,l)=>n+l.actions,0),row.actions);
  return { levels:row.levels, actions:row.actions, authority:row.authority, reason:row.reason,
    stages:row.levelStats.map(l=>({won:l.won, actions:l.actions, prefixHash:l.prefixHash})) };
}

export function replayPhaseFinalist(receipt, games, output, cap, time, handoff=false) {
  const locked = readFileSync(receipt);
  const training = JSON.parse(locked);
  if (!training.accepted) throw new Error('The finalist has not passed transfer qualification');
  if(handoff)assert.equal(training.reason,'transfer_gate_passed','Use the completed structural curriculum');
  const measured={before:'both',after:'both',capture:'both'};
  const arms = handoff?{reference:false,finalist:true}:{reference:training.reference ?? training.population[0].policy, finalist:training.selected};
  const cases = games.split(',').map(value => {
    const match = /^([A-Z0-9]+):([1-9]|10)$/.exec(value);
    assert.ok(match && !/^SS(?:0[9]|1\d|2[0-5])$/.test(match[1]),'Invalid or sealed development game');
    return [match[1], Number(match[2])];
  });
  for (const value of [cap,time]) assert.ok(Number.isSafeInteger(value)&&value>0);
  assert.equal(new Set(cases.map(([game])=>game)).size,cases.length);
  assert.ok(!existsSync(output),'Use a fresh destination');
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  const sha=git('rev-parse','HEAD');
  assert.equal(git('status','--porcelain','--','src','scripts'),'','Commit the engine and runner before comparing');
  const results={ sha, trainingHash:createHash('sha256').update(locked).digest('hex'), arms,
    budget:{actions:cap,activeTimeMs:time},games:{} };
  for (const [game,target] of cases) {
    const pair = {};
    for (const [arm, policy] of Object.entries(arms)) {
      const file = resolve(output+'.'+game+'.'+arm+'.jsonl');
      assert.ok(!existsSync(file)&&!existsSync(file+'.phase'),'Use a fresh result prefix');
      execFileSync(process.execPath,['scripts/check-sic-chronological.mjs',game,String(target),file,'1','sic'],
        {stdio:'inherit',env:{...process.env,SIC_RESUME_PEER:handoff&&policy?'1':'0', SIC_PHASE_RESUME_POLICY:JSON.stringify(handoff?measured:policy),
          SIC_COMPARISON_ACTION_CAP:String(cap),SIC_COMPARISON_TIME_CAP_MS:String(time)}});
      const row=JSON.parse(readFileSync(file,'utf8').trim());
      assert.equal(row.code,game);
      pair[arm]=summarize(row,target,cap,time);
    }
    results.games[game]=pair;
  }
  assert.equal(git('rev-parse','HEAD'),sha);
  assert.equal(git('status','--porcelain','--','src','scripts'),'');
  writeFileSync(output,JSON.stringify(results,null,2)+'\n',{flag:'wx'});
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {values}=parseArgs({options:{training:{type:'string'},games:{type:'string'},out:{type:'string'},
    handoff:{type:'boolean',default:false},actions:{type:'string',default:'160'},ms:{type:'string',default:'180000'}}});
  if(!values.training||!values.games||!values.out)throw new Error('Supply --training, --games and --out');
  replayPhaseFinalist(values.training,values.games,values.out,Number(values.actions),Number(values.ms),values.handoff);
}
