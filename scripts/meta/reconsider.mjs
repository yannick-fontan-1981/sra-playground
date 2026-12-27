import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {defaults,examine,observeCentre,reconsider} from '../../src/gsa/grid-inquiry.mjs';
import landmark from '../../src/gsa/grid-landmark.json' with {type:'json'};
import {project,projections} from '../hid/strategy-views.mjs';

const archive=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
const book={...defaults,rules:[...defaults.rules,landmark]};
const actions=[1,2,3,4].map(i=>'ACTION'+i);
const pairs=actions.flatMap((a,i)=>actions.slice(i+1).map(b=>[a,b]));
const results=[];
for(const view of ['native',...projections]){
  const rows=[];
  for(const {code,before,branches} of archive){
    if(branches.length!==4)continue;
    const raw={send:async req=>req.type==='load'?before:branches.find(b=>b.action===req.actionId).observation};
    const env=view==='native'?raw:project(raw,view);
    const start=await env.send({type:'load'});
    const plan=examine(start.frame,actions,book);
    if(!plan.anchor)continue;
    async function measure(command){
      const after=await env.send({type:'action',actionId:Number(command.at(-1))});
      return observeCentre(plan,command,after.frame,after.levelsCompleted>start.levelsCompleted);
    }
    const first=plan.selected??actions[0];
    const t={command:first,observed:await measure(first)};
    const update=reconsider(plan,[t]);
    const second=update.next??update.options[0].command;
    const chosen=[first,second];
    const outcomes={};
    for(const a of actions)outcomes[a]=await measure(a);
    function score(commands,source=plan){
      const trials=commands.map(command=>({command,observed:outcomes[command]}));
      const revision=reconsider(source,trials);
      const held=revision.options.filter(o=>!['unreadable','boundary'].includes(outcomes[o.command]));
      const count=f=>held.filter(f).length;
      return {commands,read:held.length,issued:count(o=>o.prediction),
        right:count(o=>o.prediction===outcomes[o.command]),
        ground:count(o=>plan.candidates.find(c=>c.command===o.command).predictions.ground===outcomes[o.command]),
        unresolved:!!revision.next};
    }
    const legacy={...plan,candidates:plan.candidates.map(c=>{
      const {landmark,...predictions}=c.predictions;
      return {...c,predictions,pairs:c.pairs.filter(q=>!q.forecasts[0].includes('landmark'))};
    })};
    rows.push({code,first:t,next:update.next,chosen:score(chosen),withdraw:score(chosen,legacy),
      fixed:pairs.map(pair=>score(pair)),...(view==='native'?{outcomes,update,revision:reconsider(plan,chosen.map(command=>({command,observed:outcomes[command]})))}:{})});
  }
  const stats=f=>Object.fromEntries(['read','issued','right','ground','unresolved'].map(k=>[k,rows.reduce((n,r)=>n+Number(f(r)[k]),0)]));
  const summary={view,openings:rows.length,redirect:rows.filter(r=>r.next&&r.next!==r.update?.options[0].command&&
    r.next!==actions.find(a=>a!==r.first.command)).length,chosen:stats(r=>r.chosen),withdraw:stats(r=>r.withdraw),
    fixed:pairs.map((_,i)=>stats(r=>r.fixed[i]))};
  assert(rows.every(r=>new Set(r.chosen.commands).size===2));
  console.log(view,summary.redirect,summary.chosen,summary.withdraw.right,summary.fixed.map(t=>t.right));
  results.push({summary,rows});
}
writeFileSync('docs/meta/M02.json',JSON.stringify(results)+'\n');
