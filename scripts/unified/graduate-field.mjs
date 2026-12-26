// Frozen, off-policy contrasts. Neither the game identity nor the
// archive is passed to a skill. The change of stroke is an input
// perturbation. Stop the replay on the first incompatible decision.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,evidence,read,digest,game} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {perimeter,onEdge,underStroke} from '../../src/gsa/factors/perimeter.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {scopeTest,discriminate} from '../../src/gsa/factors/scope.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {parts} from '../../src/gsa/factors/facets.mjs';
const study='SS05';
const names=['passive','push','pull','swap','enclosed','inside','beyond','diamond'];
function score(rows){
  const controls=rows.filter(t=>t.matches);
  const decisive=controls.filter(t=>t.matches.length===1);
  const exact=controls.filter(t=>t.matches.includes('enclosed'));
  return {moves:rows.length,compared:controls.length,
    attached:controls.filter(t=>t.follows===true).length,
    detached:controls.filter(t=>t.follows===false).length,
    supports:controls.filter(t=>t.evidence>0).length,
    refutes:controls.filter(t=>t.evidence<0).length,
    indecisive:controls.filter(t=>!t.evidence&&t.matches.length).length,
    missed:controls.filter(t=>!t.matches.length).length,
    retrospective:controls.filter(t=>!t.matches.length&&t.reconstruction).length,
    unique:decisive.filter(t=>t.matches[0]==='enclosed').length,
    fits:Object.fromEntries(names.map(k=>[k,controls.filter(t=>t.matches.includes(k)).length])),
    paired:Object.fromEntries(names.filter(k=>k!=='enclosed').map(k=>[k,
      [exact.filter(t=>!t.matches.includes(k)).length,
       controls.filter(t=>t.matches.includes(k)&&!t.matches.includes('enclosed')).length]])),
    passengers:Object.fromEntries(['inner','edge','outside'].map(k=>{
      const edits=controls.flatMap(t=>t.apparent.filter(q=>q.band===k));
      return [k,{count:edits.length,moved:edits.filter(t=>t.shift).length,still:edits.filter(t=>t.still).length}];
    }))};
}
// A disappearance and a gain must involve distinct, initially vacant
// destinations. Do not infer the identity of a particular body in a train.
function effects(g,old,state,d,r){
  const [x,y]=g.cells[old.agents[old.turn]].p;
  const all=s=>s.crates.concat(s.threats,s.bridges,s.mirrors,s.agents);
  const result=[];
  for(const k of ['crates','bridges','threats'])for(const u of old[k]){
    const [i,j]=g.cells[u].p,distance=Math.max(Math.abs(i-x),Math.abs(j-y));
    const v=g.step[d][u];
    if(v<0||all(old).includes(v)||all(old).includes(g.step[d%2?d+1:d-1][u]))continue;
    const band=distance===r?'edge':distance<r?'inner':'outside';
    const shift=!state[k].includes(u)&&(state[k].includes(v)||k==='crates'&&state.bridges.includes(v));
    result.push({k,u,v,distance,band,shift,still:state[k].includes(u),relative:[i-x,j-y]});
  }
  return result;
}
function alternative(g,state,d,frame){
  const forecasts=scopeTest(g,state,d,g.frame.outline.radius),r=readOccupants(g,scan(frame));
  if(!forecasts||!r)return {};
  const shift=state.agents[state.turn]!==r.state.agents[state.turn];
  return {...discriminate(forecasts,r.state),
    follows:shift?r.outline?.radius===g.frame.outline.radius&&r.outline.tone===g.frame.outline.tone:undefined,
    apparent:effects(g,state,r.state,d,g.frame.outline.radius)};
}
function change(s,m,q,style){
  const output=s.rows.map(row=>row.slice());
  const tone=style.endsWith('-new')?Array.from({length:16},(_,i)=>i).find(i=>!s.rows.some(r=>r.includes(i))):q.tone;
  assert(tone!=null);
  const [l,t]=q.bounds;
  let pixels=0;
  for(const cell of m.cells){
    const lines=underStroke(cell,q);
    // Only edit homogeneous visible backgrounds, preserving all objects
    // that occlude the stroke and all non-perimeter pixels.
    if(!lines||new Set(lines.flat()).size!==1)continue;
    for(let j=0;j<m.stride;j++)for(let i=0;i<m.stride;i++){
      if(!onEdge(q,cell,i,j))continue;
      const x=cell.x+i,y=cell.y+j,h=x-l+y-t;
      const draw=style.startsWith('line')||style.startsWith('dash')&&h%5<3||style.startsWith('point')&&h%2===0;
      const value=draw?tone:lines[j][i];
      if(value!==output[y][x])pixels++;
      output[y][x]=value;
    }
  }
  return {rows:output,pixels};
}
function follow(series,variant,bank){
  const x=new Relative(bank);
  let previous,credits=0,steps=0,start=0,read=0;
  for(const [i,t]of series.entries()){
    if(i===start)x.boundary();
    const s=previous??scan(t[variant]);
    const p=x.propose(s,t.menu,game.get(study).budgets[credits]-(i-start));
    if(p?.proof?.perimeter)read++;
    if(p?.command.d!==t.d)break;
    previous=t.credit?undefined:scan(series[i+1][variant]);
    x.observe(s,previous,p.command,t.credit,p);
    if(t.credit){credits++;start=i+1}
    steps++;
  }
  return {steps,credits,read};
}
export function field(){
  const row=sources.find(t=>t.code===study),entry=read(archive).cases.find(t=>t.code===study);
  reviewCase(row,entry.trace,entry.audit);
  const memory=['U141','U142'].flatMap(v=>read(evidence+v+'-inferences.json.gz').folds
    .find(f=>f.test.includes(study)).models.inferences);
  const policy=new Relative(memory),source=entry.trace.events;
  const series=[],rows=[],styles=['line','dash','line-new','dash-new','point-new','missing'];
  const pixels=Object.fromEntries(styles.map(t=>[t,0]));
  let l=0,start=0;
  for(const [i,event] of source.entries()){
    const {d,menu,credit,w}=event;
    const {before,forks}=entry.audit.rows[i];
    if(i===start){policy.boundary();l++}
    const s=scan(decode(event.frame,w));
    const p=policy.propose(s,menu,game.get(study).budgets[l-1]-(i-start));
    assert.equal(p?.command.d,d);
    const {scene:g,state}=policy;
    const m=tiles(s,g.m.stride,g.m.phase);
    const actor=m.cells[state.agents[state.turn]];
    parts(actor);
    const outline=perimeter(m,actor,g.frame.outline);
    assert(outline);
    const t={d,menu,credit};
    for(const style of styles){
      const out=change(s,m,outline,style);t[style]=out.rows;pixels[style]+=out.pixels;
    }
    series.push(t);
    for(const {kind,command:{action},frame,result} of forks){
      if(!move(action))continue;
      const internal=result.won===before.won&&result.state==='NOT_FINISHED';
      rows.push({i,l,d:action,kind,...internal&&alternative(g,state,action,decode(frame,w))});
    }
    const n=credit?null:scan(decode(source[i+1].frame,w));
    const seen=move(d)&&{i,l,d,kind:'observed',...!credit&&alternative(g,state,d,n.rows)};
    const actual=policy.observe(s,n,p.command,credit,p);
    if(seen){
      if(!credit)assert.deepEqual(actual.contest?.matches,seen.matches);
      rows.push({...seen,revealed:actual.revealed,reconstruction:actual.reconstruction});
    }
    if(credit)start=i+1;
  }
  const variants=Object.fromEntries(styles.map(k=>[k,{pixels:pixels[k],...follow(series,k,memory)}]));
  return {source:row.hash,proof:digest(rows),rows,variants,
    observed:score(rows.filter(t=>t.kind==='observed')),counterfactual:score(rows.filter(t=>t.kind!=='observed'))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const t=field();
  save(process.argv[2]??evidence+'U148d-field.json.gz',t);
  console.log(t.variants,JSON.stringify(t.observed),JSON.stringify(t.counterfactual));
}
