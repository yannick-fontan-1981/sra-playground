// The factory and all oracle labels for scoring stay outside the pilot.
// Both interventions use one fixed packet across all tasks and begin
// with fresh memory in every cell.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {prepare,board,instruction} from './novel-evaluation.mjs';
import {make,materialize,laws,views,budget} from './inventory-scenes.mjs';
import {readDisplay} from './inventory-audit.mjs';
import {sum,digest,save,read} from './harness.mjs';

const protocol=()=>digest(['inventory-scenes','inventory-evaluation','inventory-audit','novel-evaluation'].map(
  k=>readFileSync('scripts/unified/'+k+'.mjs','utf8').replaceAll('\r\n','\n')));
export async function participants(base='tracking',full='capacity'){
  const pilots=[];
  for(const edition of [base,full])for(const prefix of ['factoredneutralallat','factored']){
    pilots.push(await prepare(prefix+edition));
  }
  assert.equal(pilots[0].memory,pilots[2].memory);
  assert.equal(pilots[1].memory,pilots[3].memory);
  assert.notEqual(pilots[0].memory,pilots[1].memory);
  assert.equal(pilots[0].settings,pilots[1].settings);
  assert.equal(pilots[2].settings,pilots[3].settings);
  assert.notEqual(pilots[0].settings,pilots[2].settings);
  return pilots;
}
export function run(c,world){
  const pilot=c.open();
  pilot.boundary();
  let current=world.observe(),b=board(current,1);
  const start=b.o.frame_hash,steps=[];
  while(current.left&&!current.won){
    const chosen=pilot.decide(b);
    if(!chosen)break;
    const command=instruction(chosen),q=chosen.modeling?.question,z=q?.projection;
    const claim=q?.hypotheses?.some(t=>t.relation==='allObligations'&&t.expect===true);
    const prediction=z?.slots&&{slots:z.slots,values:z.values,expected:z.prediction,done:!!claim,horizon:z.path.length};
    current=world.send(command);
    b=board(current,steps.length+2);
    pilot.feedback(b);
    const observations=pilot.last?.inventory;
    const revision=observations?.results?.find(t=>t.revised)?.revised;
    const rejected=observations?.results?.some(t=>t.refuted);
    steps.push({command,after:b.o.frame_hash,tests:q?.inventory?.length??0,
      ...prediction&&{prediction,...z.model.selected[3]&&{binding:z.model.selected[3]},
        ...z.supported!=null&&{support:[z.supported,z.model.alternatives.length]}},
      ...revision&&{revised:revision},...rejected&&{rejected:true}});
  }
  return {start,won:current.won,steps};
}
export function check(world,attempt){
  let before=world.observe(),first=before.rows;
  assert.equal(digest(first),attempt.start);
  let hit=0,wrong=0,unknown=0,announced=0,confirmed=0;
  for(const t of attempt.steps){
    const next=world.send(t.command);
    assert.equal(digest(next.rows),t.after);
    const p=t.prediction;
    if(p){
      assert(t.tests&&p.horizon>=1);
      const prior=readDisplay(first,before.rows,p.slots);
      if(prior)assert.deepEqual(prior,p.values);
      const seen=readDisplay(first,next.rows,p.slots);
      if(!seen)unknown++;
      else if(seen.join()===p.expected.join())hit++;
      else wrong++;
      if(p.done){announced++;if(next.won)confirmed++}
    }
    before=next;
  }
  assert.equal(attempt.won,before.won);
  return {hit,wrong,unknown,announced,confirmed};
}
export function trial(seed,pilots){
  const t=make(seed),cells=[];
  for(const view of views)for(const [j,law] of laws.entries()){
    const plays=pilots.map(controller=>{
      const time=process.cpuUsage();
      const z=run(controller,materialize(t,view,law));
      const cpu=process.cpuUsage(time);
      return {...z,cpuUs:cpu.user+cpu.system,review:check(materialize(t,view,law),z)};
    });
    cells.push({view,law,...t.stats[j],plays});
  }
  return {seed,design:digest(t),cells};
}
export function tally(cells){
  const metrics=[0,1,2,3].map(j=>{
    const a=cells.map(c=>c.plays[j]),steps=a.flatMap(t=>t.steps);
    const sumOf=key=>sum(a,r=>r.review[key]);
    return {won:a.filter(t=>t.won).length,gestures:steps.length,cpuUs:sum(a,t=>t.cpuUs),
      undo:steps.filter(t=>t.command.d==='undo').length,reset:steps.filter(t=>t.command.d==='reset').length,
      tested:a.filter(t=>t.steps.some(s=>s.tests)).length,
      rejected:a.filter(t=>t.steps.some(s=>s.rejected)).length,
      planned:a.filter(t=>t.steps.some(s=>s.prediction)).length,
      hit:sumOf('hit'),wrong:sumOf('wrong'),unknown:sumOf('unknown'),
      announced:sumOf('announced'),confirmed:sumOf('confirmed')};
  });
  const paired=[1,2].map(j=>{
    const deltas=cells.map(c=>Number(c.plays[3].won)-Number(c.plays[j].won));
    return {gains:deltas.filter(t=>t>0).length,losses:deltas.filter(t=>t<0).length};
  });
  const [none,prior,alone,both]=metrics.map(t=>t.won);
  return {tasks:cells.length,uniform:sum(cells,t=>t.probability),metrics,paired,
    interaction:both-alone-prior+none};
}
export function summarize(samples){
  const cells=samples.flatMap(t=>t.cells);
  const groups=[...laws.map(l=>[l,tally(cells.filter(c=>c.law===l))]),
    ...views.map(v=>[v,tally(cells.filter(c=>c.view===v))])];
  const blocks=samples.map(t=>tally(t.cells).metrics.map(m=>m.won));
  return {all:tally(cells),...Object.fromEntries(groups),blocks};
}
export function verify(data){
  assert.equal(data.budget,budget);
  assert.equal(new Set(data.samples.map(s=>s.seed)).size,data.samples.length);
  assert(data.samples.length);
  const [a,b,c,d]=data.pilots;
  assert.equal(data.pilots.length,4);
  assert.equal(a.memory,c.memory);assert.equal(b.memory,d.memory);
  assert.notEqual(a.memory,b.memory);
  assert.equal(a.settings,b.settings);assert.equal(c.settings,d.settings);
  assert.notEqual(a.settings,c.settings);
  for(const s of data.samples){
    const t=make(s.seed);
    assert.equal(s.design,digest(t));
    assert.equal(s.cells.length,views.length*laws.length);
    for(const [k,cell] of s.cells.entries()){
      const j=k%laws.length;
      assert.equal(cell.law,laws[j]);
      assert.equal(cell.view,views[Math.floor(k/laws.length)]);
      assert.equal(cell.distance,t.stats[j].distance);
      assert.equal(cell.probability,t.stats[j].probability);
      assert.equal(cell.plays.length,4);
      for(const [i,w] of cell.plays.entries()){
        const initial=s.cells[k-j].plays[i];
        assert.equal(w.start,initial.start);
        assert.deepEqual(w.steps[0]?.command,initial.steps[0]?.command);
        assert.deepEqual(check(materialize(t,cell.view,cell.law),w),w.review);
      }
    }
  }
  assert.deepEqual(summarize(data.samples),data.summary);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,seeds,base,full]=process.argv.slice(2);
  if(seeds==='verify'){
    const data=read(out);verify(data);console.log(data.summary.all);
  }else{
    const source=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim();
    const pilots=await participants(base,full),samples=[],id=protocol();
    for(const seed of seeds.split(',').map(Number)){
      const s=trial(seed,pilots);
      samples.push(s);
      console.log(seed,JSON.stringify(summarize([s]).blocks[0]));
    }
    assert.equal(id,protocol());
    const data={source,protocol:id,pilots:pilots.map(({open,...p})=>p),budget,samples,summary:summarize(samples)};
    verify(data);save(out,data);console.log(data.summary.all);
  }
}
