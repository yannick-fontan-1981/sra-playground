// In every cell the only public condition of the student is its training
// packet and a fresh anonymous frame. Never send a law, seed or scene.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {save,read,digest,sum} from './harness.mjs';
import {prepare,board,instruction} from './novel-evaluation.mjs';
import {laws,views,budget,compose,materialize,uniform} from './contact-scenes.mjs';

const expected={ahead:[[1,0],[2,0]],behind:[[-1,0],[0,0]],flank:[[0,-1],[1,-1]]};
const dataset=()=>digest(['contact-scenes','contact-evaluation','novel-evaluation'].map(
  n=>readFileSync('scripts/unified/'+n+'.mjs','utf8').replaceAll('\r\n','\n')));
export async function variants(edition='conditions'){
  if(edition==='identity'){
    // The controller always has the simulator. Intervene on the old
    // packet and the new identity lesson independently.
    const names=['neutralallat','neutralonlyidentityat','neutralexceptidentityat',''];
    const result=await Promise.all(names.map(async(prefix,i)=>{
      const pilot=await prepare('factored'+prefix+'tracking');
      return {...pilot,joint:true,learned:!!(i%2),identity:i>=2};
    }));
    assert.equal(new Set(result.map(t=>t.memory)).size,4);
    assert.equal(new Set(result.map(t=>t.settings)).size,1);
    return result;
  }
  const result=[];
  for(const joint of [false,true])for(const learned of [false,true]){
    const name=learned?'factored'+edition:'factoredneutralallat'+edition;
    const pilot=await prepare(name,{withoutJointMotion:!joint});
    result.push({...pilot,joint,learned});
  }
  assert.equal(result[0].memory,result[2].memory);
  assert.equal(result[1].memory,result[3].memory);
  assert.notEqual(result[0].memory,result[1].memory);
  assert.equal(result[0].settings,result[1].settings);
  assert.equal(result[2].settings,result[3].settings);
  assert.notEqual(result[0].settings,result[2].settings);
  return result;
}

export function play(controller,simulation){
  const pilot=controller.open();
  pilot.boundary();
  let s=simulation.observe(),b=board(s,1);
  const start=b.o.frame_hash,events=[];
  while(s.left&&!s.won){
    const choice=pilot.decide(b);
    if(!choice)break;
    const command=instruction(choice),q=choice.modeling?.question,p=q?.dependent;
    const forecast=p?{pattern:p.pattern,stride:p.stride,horizon:p.future.length,
      positions:p.future[0],expected:p.future.length===1}:undefined;
    s=simulation.send(command);
    b=board(s,events.length+2);
    pilot.feedback(b);
    const record={command,after:b.o.frame_hash,reason:q?.relation};
    if(forecast){
      const at=q.hypotheses.findIndex(t=>t.relation==='jointPositions');
      assert(at>=0);
      record.plan={...forecast,matched:pilot.last.observed[at].matched??null};
    }
    events.push(record);
  }
  return {start,won:s.won,events};
}
// External reading of the three centres from the visible pigments. An
// internal agreement can concern a different object or have no verdict.
function pixels(scene,view,frame){
  const stride=view==='small'?3:5,offset=(stride-1)/2;
  const items=[];
  let actor;
  for(let v=1;v<=5;v++)for(let u=1;u<=5;u++){
    const x=scene.x+u*stride+offset,y=scene.y+v*stride+offset;
    if(frame[y][x]===scene.inks[4])items.push([x,y]);
    if(frame[y][x]===scene.inks[5])actor=[x,y];
  }
  assert(actor&&items.length===2);
  return [actor,items];
}
export function review(scene,cell,result){
  const experiment=materialize(scene,cell.law,cell.view);
  let frame=experiment.observe(),contacts=0,changed=0,first,aligned=0,diverged=0;
  assert.equal(result.start,digest(frame.rows));
  for(const [i,e]of result.events.entries()){
    // Count displacement directly on the public raster. Undo and reset
    // restore a situation and cannot constitute a contact experiment.
    const before=frame.rows;
    frame=experiment.send(e.command);
    assert.equal(digest(frame.rows),e.after);
    if(e.plan){
      assert.equal(e.plan.expected,e.plan.horizon===1);
      if(digest(e.plan.positions)===digest(pixels(scene,cell.view,frame.rows)))aligned++;
      else diverged++;
    }
    if(!Number.isInteger(e.command.d))continue;
    if(digest(before)!==e.after)changed++;
    const pigment=scene.inks[4];
    if(before.some((row,y)=>row.some((v,x)=>(v===pigment)!==(frame.rows[y][x]===pigment)))){
      contacts++;
      first??=i+1;
    }
  }
  assert.equal(frame.won,result.won);
  assert.equal(budget-frame.left,result.events.length);
  if(frame.won)assert(result.events.length>=scene.lengths[laws.indexOf(cell.law)]);
  return {contacts,changed,aligned,diverged,...first&&{first}};
}

export function trial(seed,pilots){
  const scene=compose(seed);
  const rates=laws.map(law=>uniform(scene,law));
  const cells=[];
  for(const view of views){
    const start=[];
    for(const [li,law]of laws.entries()){
      const cell={view,law,distance:scene.lengths[li],chance:rates[li]};
      const attempts=pilots.map((controller,j)=>{
        const sim=materialize(scene,law,view);
        const t=process.cpuUsage();
        const result=play(controller,sim);
        const elapsed=process.cpuUsage(t);
        const check=review(scene,cell,result);
        if(!controller.joint)assert(!result.events.some(t=>t.plan));
        const opening=[result.start,result.events[0]?.command];
        if(li===0)start[j]=opening;
        assert.deepEqual(opening,start[j]);
        return {...result,check,cpuUs:elapsed.user+elapsed.system};
      });
      cells.push({...cell,attempts});
    }
  }
  return {seed,design:digest(scene),cells};
}

const wins=rows=>rows.filter(t=>t.won).length;
const delta=a=>a[3]-a[2]-a[1]+a[0];
const correct=(p,law)=>digest(p.pattern)===digest(expected[law]);
function metrics(cells,j){
  const episodes=cells.map(t=>t.attempts[j]),steps=episodes.flatMap(r=>r.events);
  const plans=steps.filter(t=>t.plan);
  const decided=cells.filter(t=>t.attempts[j].events.some(e=>e.plan&&correct(e.plan,t.law)));
  return {won:wins(episodes),gestures:steps.length,cpuUs:sum(episodes,t=>t.cpuUs),
    undo:steps.filter(t=>t.command.d==='undo').length,reset:steps.filter(t=>t.command.d==='reset').length,
    contacts:episodes.filter(t=>t.check.contacts).length,planned:episodes.filter(t=>t.events.some(e=>e.plan)).length,
    recognized:decided.length,forecasts:plans.length,
    aligned:sum(episodes,t=>t.check.aligned),diverged:sum(episodes,t=>t.check.diverged),
    yes:plans.filter(e=>e.plan.matched===true).length,no:plans.filter(e=>e.plan.matched===false).length,
    unknown:plans.filter(e=>e.plan.matched==null).length,
    expected:plans.filter(e=>e.plan.expected).length,
    anticipated:wins(episodes.filter(t=>t.events.at(-1)?.plan?.expected))};
}
export function summarize(samples){
  assert(samples.length&&new Set(samples.map(t=>t.seed)).size===samples.length);
  const cells=samples.flatMap(t=>t.cells);
  function report(subset){
    const metricsByPilot=[0,1,2,3].map(j=>metrics(subset,j));
    const effects=[0,1,2].map(i=>{
      const pairs=subset.map(({attempts:a})=>Number(a[3].won)-Number(a[i].won));
      return {gains:pairs.filter(t=>t>0).length,losses:pairs.filter(t=>t<0).length};
    });
    const counts=subset.map(c=>c.attempts.map(t=>Number(t.won)));
    return {tasks:subset.length,random:sum(subset,t=>t.chance),metricsByPilot,effects,
      interaction:delta(metricsByPilot.map(t=>t.won)),
      onlyTogether:counts.filter(a=>a.join('')==='0001').length,
      onlyWithout:counts.filter(a=>a.join('')==='1110').length};
  }
  return {all:report(cells),...Object.fromEntries([
    ...laws.map(l=>[l,report(cells.filter(c=>c.law===l))]),
    ...views.map(v=>[v,report(cells.filter(c=>c.view===v))])]),
    paired:samples.map(({seed,cells})=>({seed,won:[0,1,2,3].map(i=>wins(cells.map(c=>c.attempts[i])))}))};
}

export function verify(data){
  assert.equal(data.budget,budget);
  const treatment=data.pilots[0].identity!=null?'identity':'joint';
  assert.deepEqual(data.pilots.map(p=>[p[treatment],p.learned]),[[false,false],[false,true],[true,false],[true,true]]);
  if(treatment==='identity'){
    assert(data.pilots.every(p=>p.joint));
    assert.equal(new Set(data.pilots.map(t=>t.settings)).size,1);
    assert.equal(new Set(data.pilots.map(t=>t.memory)).size,4);
  }else{
    for(const i of [0,1])assert.equal(data.pilots[i].memory,data.pilots[i+2].memory);
    for(const i of [0,2])assert.equal(data.pilots[i].settings,data.pilots[i+1].settings);
  }
  for(const s of data.samples){
    const scene=compose(s.seed);
    assert.equal(s.design,digest(scene));
    const rates=laws.map(law=>uniform(scene,law));
    assert.equal(s.cells.length,laws.length*views.length);
    for(const [k,cell]of s.cells.entries()){
      const j=k%laws.length;
      assert.equal(cell.view,views[Math.floor(k/laws.length)]);
      assert.equal(cell.law,laws[j]);
      assert.equal(cell.distance,scene.lengths[j]);
      assert.equal(cell.chance,rates[j]);
      assert.equal(cell.attempts.length,4);
      for(const [i,t]of cell.attempts.entries()){
        const first=s.cells[k-j].attempts[i];
        if(!data.pilots[i].joint)assert(!t.events.some(e=>e.plan));
        assert.equal(t.start,first.start);
        assert.deepEqual(t.events[0]?.command,first.events[0]?.command);
        assert.deepEqual(t.check,review(scene,cell,t));
      }
    }
  }
  assert.deepEqual(data.summary,summarize(data.samples));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,which,edition]=process.argv.slice(2);
  if(which==='verify'){
    const data=read(out);verify(data);console.log(data.summary.all);
  }else{
    const source=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim();
    const pilots=await variants(edition),protocol=dataset(),samples=[];
    for(const seed of which.split(',').map(Number)){
      const s=trial(seed,pilots);samples.push(s);
      console.log(seed,summarize([s]).paired[0].won);
    }
    assert.equal(protocol,dataset());
    const data={source,protocol,pilots:pilots.map(({open,...v})=>v),budget,samples,summary:summarize(samples)};
    verify(data);save(out,data);console.log(data.summary.all);
  }
}
