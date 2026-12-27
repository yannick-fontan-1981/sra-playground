// Retrospective only. First reproduce all public frames of a recorded
// path from level one. Restore each counterfactual from its public prefix.
// The acting pilot has neither the path nor access to this bench.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {bench,send,signature,pixels} from './interventions.mjs';
import {digest,evidence,read,reference,save,sum,joint} from './harness.mjs';
import {scan,key,at} from '../../src/gsa/factors/scene.mjs';
import {wireBoards,interleavedBoards} from '../../src/gsa/factors/lattice-chart.mjs';
import {footprints,compasses} from '../../src/gsa/factors/lattice-controls.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
const totals=(a,f)=>a.filter(f).length;
const records=prefix=>prefix.steps.map(t=>({action:t.id,...t.id===6&&{point:t.data}}));
async function witness(code,moves,h,seed){
  const {opening,levels}=reference.get(code);
  let s=await h.send({type:'load',code,level:1});
  assert.equal(signature(s),opening);
  const steps=[],starts=[];
  for(const [i,level]of moves.entries()){
    assert(level.length&&s.level===i+1);
    starts.push({i:steps.length,grid:pixels(s)});
    for(const m of level){
      const grid=pixels(s);
      assert(s.availableActionIds.includes(m.action));
      s=await send(h,m);
      steps.push({...m,level:i+1,grid,after:signature(s)});
    }
    assert.equal(s.levelsCompleted,i+1);
  }
  assert.equal(s.state,'WIN');
  assert.equal(s.levelsCompleted,levels);
  return {code,opening,seed,steps,starts};
}
const decode=r=>scan(r.match(/.{64}/g).map(q=>[...q].map(x=>parseInt(x,16))));
const area=t=>sum(t.phases,h=>h.sites.size);
function phaseField(start){
  const frames=[...interleavedBoards(decode(start.grid))].sort((a,b)=>area(b)-area(a));
  assert(frames.length&&(!frames[1]||area(frames[0])>area(frames[1])));
  const {pitch,phases}=frames[0];
  const points=phases.flatMap(t=>[...t.sites.values()]);
  const bounds=[0,1].map(j=>[Math.min(...points.map(p=>p[j]))-Math.floor(pitch/2),
    Math.max(...points.map(p=>p[j]))+Math.ceil(pitch/2)]);
  const clip=f=>f.slice(...bounds[1]).flatMap(r=>r.slice(...bounds[0])).join(',');
  return {pitch,phases,clip};
}
const site=(m,p)=>!!m.locate(p)&&m.has(m.locate(p));
function choices(field,p,i){
  const {phases,pitch:k}=field;
  const j=phases.findIndex(m=>site(m,p));
  assert(j>=0);
  const select=(m,v)=>{
    const options=v.map(d=>at(p,d)).filter(t=>site(m,t));
    assert(options.length);
    return options[i%options.length];
  };
  return {phase:j,other:select(phases[1-j],[[k,0],[0,k],[-k,0],[0,-k]]),
    same:select(phases[j],phases[j].axes),inside:at(p,[i%2?-1:1,0])};
}
async function contrasts(m,b){
  let s=await b.prefix(0);
  const rows=[],fields=m.starts.map(phaseField);
  for(const [i,t]of m.steps.entries()){
    const f=fields[t.level-1],p=[t.point.x,t.point.y],{phase,...alts}=choices(f,p,i);
    const before=f.clip(s.frame);
    assert.equal(pixels(s),t.grid);
    const events=[];
    for(const [mode,q]of Object.entries(alts)){
      const n=await b.call(click(q));
      const credit=n.levelsCompleted>=t.level;
      const {state,restoration}=await b.restore(i,n,credit,i===m.starts[t.level-1].i);
      events.push({mode,q,credit,same:signature(n)===t.after,changed:credit||f.clip(n.frame)!==before,
        observed:signature(n),restoration});
      s=state;
      assert.equal(pixels(s),t.grid);
    }
    s=await b.advance(i);
    const credit=s.levelsCompleted>=t.level;
    const changed=credit||f.clip(s.frame)!==before;
    rows.push({i,p,level:t.level,phase,credit,changed,events});
  }
  const summary=Object.entries(Object.groupBy(rows.flatMap(t=>t.events),t=>t.mode)).map(([mode,t])=>({
    mode,count:t.length,same:totals(t,e=>e.same),changed:totals(t,e=>e.changed),credit:totals(t,e=>e.credit)}));
  return {shapes:fields.map(({pitch,phases})=>({pitch,sizes:phases.map(q=>q.sites.size)})),
    summary,second:totals(rows,t=>t.phase===1),changed:totals(rows,t=>t.changed),rows};
}
function wireField(scene){
  const a=[...wireBoards(scene)].sort((a,b)=>b.observed-a.observed);
  assert(a.length&&(!a[1]||a[0].observed>a[1].observed));
  const [board]=a,controls=[...compasses(scene,board)];
  assert.equal(controls.length,1);
  const [source]=controls;
  const locate=s=>{
    const own=footprints(s,board,source).filter(t=>t.ink===source.actor);
    if(own.length===1)return own[0].p;
  };
  return {board,source,locate};
}
async function displacements(m,b){
  const rows=[],fields=m.starts.map(t=>wireField(decode(t.grid)));
  for(const t of m.steps)assert(fields[t.level-1].locate(decode(t.grid)));
  for(const [j,o]of m.starts.entries()){
    const {board,source,locate}=fields[j];
    const scene=decode(o.grid),origin=locate(scene);
    // Select only an empty register. The marker at the centre is
    // covered when an instruction has already been placed on top.
    if(scene.label(origin).color!==source.actor)continue;
    let s=await b.prefix(o.i);
    for(const t of source.labels){
      assert.equal(pixels(s),o.grid);
      const expected=t.step&&at(origin,t.step);
      const edited=await b.call(click(t.p));
      assert.deepEqual(locate(scan(edited.frame)),origin);
      const n=await b.call({action:5});
      const credit=n.levelsCompleted>j;
      const to=credit?null:locate(scan(n.frame));
      const {state,restoration}=await b.restore(o.i,n,credit,true,true);
      const path=n.frames.map(a=>locate(scan(Array.isArray(a)?a:a.frame))??null);
      const first=path.find(p=>p&&key(p)!==key(origin));
      const onBoard=!!expected&&site(board.map,expected);
      const reached=!!expected&&!!first&&key(first)===key(expected);
      const q={level:j+1,point:t.p,origin,expected:expected??null,actual:to??null,
        onBoard,reached,film:digest(n.frames),path,
        movement:to?board.map.difference(origin,to):null,edited:signature(edited),observed:signature(n),
        predicted:!!expected,exact:!!expected&&!!to&&key(expected)===key(to),
        unchanged:!!to&&key(origin)===key(to),credit,restoration};
      rows.push(q);
      s=state;
    }
  }
  return {shapes:fields.map(({board:t,source})=>({basis:t.map.basis,sites:t.field.length,intact:t.observed,
    controls:source.labels.length,withoutCorners:totals(t.field,q=>!q.corners)})),
    summary:{experiments:rows.length,predicted:totals(rows,t=>t.predicted),exact:totals(rows,t=>t.exact),
      inDomain:totals(rows,t=>t.onBoard),reached:totals(rows,t=>t.reached),
      boundary:totals(rows,t=>t.predicted&&!t.onBoard&&t.unchanged&&!t.path.some(p=>p&&key(p)!==key(t.origin))),
      returned:totals(rows,t=>t.reached&&t.unchanged),
      stationary:totals(rows,t=>!t.predicted&&t.unchanged),reference:m.steps.length},rows};
}
async function experiment(spec){
  const {code,moves,kind}=spec;
  const seed=joint.witnesses.find(t=>t.code===code).joint.seed;
  assert(Number.isSafeInteger(seed));
  const h=dispatcher(seed);
  try{
    const m=await witness(code,moves,h,seed);
    const b=bench(h,m);
    const trial=kind==='parity'?await contrasts(m,b):await displacements(m,b);
    const frames=digest(m.steps.map(t=>t.grid));
    return {...spec,seed:m.seed,opening:m.opening,frames,proof:digest(m.steps),costs:b.costs,...trial};
  }finally{h.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,kind,code,dir='../hid08-complete']=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  assert(['parity','wire'].includes(kind));
  const out=evidence+'U201b-'+kind+'.json';
  const tapes=op==='--write'?read(join(dir,code+'.json.gz')):undefined;
  const spec=tapes?{kind,code,moves:tapes.map(records)}:read(out);
  const result=await experiment({kind,code:spec.code,moves:spec.moves});
  if(tapes){
    assert.equal(digest(tapes.flatMap(t=>t.steps.map(u=>u.grid))),result.frames);
    save(out,result);
  }else assert.deepEqual(result,spec);
  console.log(result.code,result.costs);
  console.log(JSON.stringify(result.summary),result.second,result.changed);
}
