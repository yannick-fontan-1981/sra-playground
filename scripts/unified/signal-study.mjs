// Evaluator. Reconstruct every click from the display in which the
// decision was made. The observer sees a command, never the skill's plan.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {checked} from './campaign.mjs';
import {inspect,pathFor} from './panel.mjs';
import {evidence,read,save,digest} from './harness.mjs';
import {facing,inBasis} from './world-replay.mjs';
import {replay} from './replay.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {SiteInquiry} from '../../src/gsa/site-inquiry.mjs';
import {sameSites} from '../../src/gsa/site-patterns.mjs';

const count=(list,criterion)=>list.filter(criterion).length;
const defined=x=>typeof x==='boolean';
const clean=v=>JSON.parse(JSON.stringify(v));
export function report(games){
  const events=games.flatMap(t=>t.evaluations);
  const measure=key=>{
    const tagged=events.filter(t=>t[key]);
    const scored=tagged.filter(t=>defined(t[key].correct));
    const attempted=scored.filter(t=>t[key].transfer);
    const sequences=tagged.filter(t=>defined(t[key].pair));
    const reached=scored.filter(t=>t[key].observed.length);
    const classify=(a)=>({n:a.length,right:count(a,t=>t[key].correct),
      stationary:count(a,t=>sameSites(t[key].observed,t[key].previous)),
      empty:count(a,t=>!t[key].observed.length)});
    return {contacts:tagged.length,created:count(tagged,t=>t[key].created),
      retired:count(tagged,t=>t[key].retired),
      repeat:count(tagged,t=>t[key].coherences.includes('C11')),
      joined:count(tagged,t=>t[key].coherences.includes('C05')),
      sets:classify(scored),nonempty:classify(reached),transfer:classify(attempted),
      unmeasured:count(tagged,t=>t[key].expected&&!defined(t[key].correct)),
      changed:count(scored,t=>t[key].status==='layout-changed'),
      branches:tagged.reduce((sum,t)=>sum+t[key].branches,0),
      chains:sequences.length,both:count(sequences,t=>t[key].pair),
      issuedGames:games.filter(t=>t.evaluations.some(e=>e[key]?.expected)).map(t=>t.code)};
  };
  return {games:games.length,clickGames:count(games,t=>t.clicks),clicks:games.reduce((s,t)=>s+t.clicks,0),
    local:measure('local'),transfer:measure('transfer')};
}
const visible=v=>v?{at:v.at,marks:v.marks,sites:v.sites,spacing:v.spacing,
  rules:v.created?.rules,coherences:v.questions.map(t=>t.program[1]),expected:v.plan?.expected,
  transfer:v.plan?.transfer,then:v.plan?.then,continuation:v.continuation?.expected}:null;
const extract=(q,r)=>!q?null:({
  at:q.at,sites:q.sites,previous:q.marks,
  coherences:q.questions.map(t=>t.program[1]),created:q.created?.rules,
  retired:r.retired,transfer:q.plan?.transfer,expected:q.plan?.expected,
  status:r.status,observed:r.actual,correct:r.exact,
  branches:q.plan?.then?.length??0,pair:r.pair,
});
export const observers=()=>[false,true].map(transfer=>new SiteInquiry(new Knowledge(),{transfer}));

export async function grade(packet,row,agents=observers(),live=false){
  const r=packet.receipt,ds=r.unified.decisions;
  const evaluations=[];
  let scope,clicks=0;
  const result=await replay(row,(b,a,i,s)=>{
    const d=ds[i],{exchange:x,receipt:y}=d;
    if(!i||ds[i-1].receipt.credit){
      scope='scene/'+s.level;
      for(const observer of agents)observer.boundary();
    }
    const rows=facing(b.frame,d),source=x.source;
    const [action_ref,coords]=x.command.split(':');
    let data;
    if(action_ref==='ACTION6'){
      const [u,v]=coords.split(',').map(Number);
      assert(Number.isSafeInteger(u)&&Number.isSafeInteger(v));
      data={x:u,y:v};
      assert.equal(s.action,6);clicks++;
    }
    const before={rows,o:{frame_hash:source.split(':frame:').at(-1),observation_ref:source}};
    const trial={source,command:x.command,action:{action_ref,...(data?{data}:{})},author:x.author};
    const questions=agents.map(agent=>agent.issue(before,trial,scope));
    if(live)assert.deepEqual(clean(visible(questions.at(-1))),clean(visible(x.expectations.world.siteInquiry)));
    // Every question has already been issued. Only now inspect the return.
    const credit=a.levelsCompleted>b.levelsCompleted;
    assert.equal(credit,!!y.credit);
    const after={rows:inBasis(a.frame,d.reference),o:{observation_ref:y.after}};
    if(!credit)assert(y.after.endsWith(':frame:'+digest(after.rows).slice(0,16)));
    const answers=agents.map(agent=>agent.settle({before,after,trial,credit}));
    const scores=questions.map((q,j)=>extract(q,answers[j]));
    if(live){
      const liveScore=extract(x.expectations.world.siteInquiry,y.subscribers.world.siteInquiry);
      const stable=q=>clean(q&&{...q,retired:!!q.retired});
      assert.deepEqual(stable(scores.at(-1)),stable(liveScore));
    }
    if(scores.some(Boolean))evaluations.push({step:i+1,level:s.level,author:x.author,
      local:scores[0],transfer:scores.at(-1)});
  });
  if(row.physical)assert.equal(result.physical,row.physical);
  return {code:r.code,receipt:row.receipt,clicks,physical:result.physical,gestures:result.count,
    won:result.won,evaluations};
}

export async function panelStudy(id,agents=observers,live=false){
  const campaign=checked(id+'-native'),packets=read(evidence+id+'-learning-receipts.json.gz');
  const games=[];
  assert.equal(packets.length,campaign.rows.length);
  for(const [i,row]of campaign.rows.entries()){
    const p=packets[i],actual=inspect(p);
    for(const k of ['code','fingerprint','source','audit','hash','receipt'])assert.equal(row[k],actual[k]);
    const item=await grade(p,row,agents(),live);
    games.push(item);
    console.log(i+1,item.code,item.clicks,item.evaluations.length);
  }
  return clean({id,source:digest(packets),summary:report(games),
    development:report(games.filter(g=>g.code==='CAVA')),
    outside:report(games.filter(g=>g.code!=='CAVA')),games});
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,op,root]=process.argv.slice(2);
  const name=evidence+id+'-signals';
  let data;
  if(id==='U32l'){
    const p=root?read(pathFor(root,'counted-reliable-readsignals','native','CAVA')):read(name+'-receipt.json.gz');
    const row=inspect(p);
    const target=checked('U59w-native').rows.find(t=>t.code===row.code);
    const proof=await grade(p,row,observers(),true);
    assert.equal(proof.physical,target.physical);
    assert.equal(proof.won,target.won);
    data=clean({id,policy:row.policy,source:row.source,fingerprint:row.fingerprint,
      cpuUs:row.cpuUs,ms:row.ms,summary:report([proof]),games:[proof]});
    if(op==='--write')save(name+'-receipt.json.gz',p);
  }else data=await panelStudy(id,observers,op==='--verify-live');
  if(op==='--write')save(name+'.json.gz',data);
  assert.deepEqual(data,read(name+'.json.gz'));
  console.log(JSON.stringify(data.summary));
}
