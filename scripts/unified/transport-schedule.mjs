import assert from 'node:assert/strict';
import {createPicoBackend} from '../../src/games/pico/backend.ts';
import {signature} from '../hid/guided.mjs';
import {begin,act,target} from './transport-teacher.mjs';
import {openingMeasure,question} from './transport-instrument.mjs';
import {read,digest,sum} from './harness.mjs';

// The scheduling pass binds authored questions to the teacher trace.
// It consults only the current frame and previous commands. The native
// HID run subsequently rechecks the binding before revealing each return.
export function schedule(source){
  const g=createPicoBackend();
  let b=begin(g),j=0;
  const rows=[];
  for(const run of source.runs){
    const roles=[],risks=[],peaks=[];
    let measure,prior,pushes=0,losses=0;
    for(let k=0;k<run.actions;k++){
      const {action,level,after}=source.steps[j++];
      assert.equal(b.level,level);
      const p={frame:b.frame,grid:b.enginePerceptions.grid,before:signature(b),command:[action],menu:b.availableActionIds};
      measure??=openingMeasure(p);
      const {facts,role}=question(p,prior,measure);
      const selected=facts.options.find(t=>t.d===action);
      if(selected.push)pushes++;
      if(selected.difference<0)losses++;
      for(const t of facts.options)if(t.deficit)risks.push([k+1,t.d,t.cut]);
      if(facts.amount>=(peaks.at(-1)?.[1]??-1)+1)peaks.push([k+1,facts.amount]);
      roles.push(role);
      prior={action:p.command,facts};
      b=act(g,action);
      assert.equal(signature(b),after);
    }
    rows.push({level:run.level,roles,risks,peaks,pushes,losses});
  }
  return rows;
}
if(import.meta.main){
  const r=read(target+'teacher.json.gz'),rows=schedule(r);
  const counts={};
  for(const {roles} of rows)for(const t of roles)counts[t]=(counts[t]??0)+1;
  console.log(r.hash,digest(rows.map(t=>t.roles)),counts);
  console.table(rows.map(t=>({at:t.level,steps:t.roles.length,pushes:t.pushes,losses:t.losses,risks:t.risks.length,collective:t.risks.filter(([, ,q])=>q.targets.length).length,
    initial:t.peaks[0][1],first:t.peaks[1]?.[0],last:t.peaks.at(-1)[0]})));
  console.log(sum(rows,t=>t.pushes),sum(rows,t=>t.losses));
}
