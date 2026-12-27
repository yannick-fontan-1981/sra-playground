import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { project, projections } from '../hid/strategy-views.mjs';
import { Inquiry } from '../../src/gsa/investigation.mjs';
import { defaults, observeCentre, revise } from '../../src/gsa/grid-inquiry.mjs';

const archive = JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
const variants = {
  full: defaults,
  withoutC13: {...defaults, strategy:null},
  withoutSurface: {...defaults, rules:defaults.rules.filter(r=>r.then!=='uncertain')},
  substitute: {...defaults, rules:defaults.rules.map(r=>r.id==='obstacle'?{...r,then:'step'}:r)},
};
function decide(before,book) {
  const inputs = [1,2,3,4].map(i=>({action_ref:'ACTION'+i}));
  const b = {rows:before.frame,inputs,left:1,o:{frame_hash:'opening'}};
  const agent = new Inquiry(book);
  agent.begin([],b,{parts:[]},new Map(),[]);
  const proposal = agent.suggest(b,{command:inputs[0]},null,true);
  const plan = agent.context.grid;
  const command = proposal?.p.command.action_ref ?? inputs[0].action_ref;
  agent.issue(command,'waiting');
  return {plan,command,agent};
}
const results = [];
for (const view of ['native',...projections]) {
  const rows = [];
  const start = performance.now();
  for (const {code,before,branches,claim} of archive) {
    if (branches.length!==4) continue;
    const raw = { send:async req=>req.type==='load'?before:branches.find(x=>x.action===req.actionId).observation };
    const env = view==='native'?raw:project(raw,view);
    const opening = await env.send({type:'load'});
    const {plan,command,agent} = decide(opening,defaults);
    if(view==='native')assert.deepEqual(plan.anchor?.centre,claim?.center);
    if(!plan.anchor) continue;
    const controls = {};
    for (const [name,book] of Object.entries(variants)) {
      const trial = decide(opening,book);
      controls[name] = {selected:trial.plan.selected??null,issued:trial.command};
    }
    const observation = async cmd=>env.send({type:'action',actionId:Number(cmd.slice(-1))});
    const first = await observation(command);
    const credit = first.levelsCompleted>opening.levelsCompleted;
    const {grid} = agent.review({rows:first.frame},credit?'credit':'change',null);
    const outcomes = {};
    for (const c of plan.candidates) {
      const after = await observation(c.command);
      outcomes[c.command] = observeCentre(plan,c.command,after.frame,after.levelsCompleted>opening.levelsCompleted);
    }
    function assess(cmd) {
      const review = revise(plan,cmd,outcomes[cmd]);
      const held = (review.remaining??[]).filter(x=>x.prediction && ['step','stay','other'].includes(outcomes[x.command]));
      return {status:review.status,scored:held.length,correct:held.filter(x=>x.prediction===outcomes[x.command]).length,
        free:held.filter(x=>outcomes[x.command]==='step').length,
        ground:held.filter(x=>plan.candidates.find(c=>c.command===x.command).predictions.ground===outcomes[x.command]).length};
    }
    rows.push({code,controls,outcomes,grid,chosen:assess(command),fixed:assess('ACTION1')});
  }
  const sum = f=>rows.reduce((n,r)=>n+Number(f(r)),0);
  const totals = {view,read:rows.length,proposed:sum(r=>!!r.grid.plan.selected),
    changed:sum(r=>r.controls.full.issued!=='ACTION1'),restricted:sum(r=>r.chosen.status==='restricted'),
    fixed:sum(r=>r.fixed.status==='restricted'),gap:sum(r=>r.chosen.status==='gap'),suspended:sum(r=>r.chosen.status==='suspended'),
    scored:sum(r=>r.chosen.scored),correct:sum(r=>r.chosen.correct),free:sum(r=>r.chosen.free),ground:sum(r=>r.chosen.ground)};
  for(const name of Object.keys(variants).slice(1))assert(rows.every(r=>!r.controls[name].selected));
  console.log(JSON.stringify(totals),Math.round(performance.now()-start));
  results.push({totals,rows:view==='native'?rows:rows.map(({code,controls,chosen,fixed})=>({code,command:controls.full.issued,chosen,fixed}))});
}
writeFileSync('docs/meta/M01.json',JSON.stringify(results,null,2)+'\n');
