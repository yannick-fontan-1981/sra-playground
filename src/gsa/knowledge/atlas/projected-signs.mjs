// A drawing can be a participant or a consequence of a different
// participant's position. Keep their forecasts disjoint: the two
// appearances alone need not establish the direction of the relation.
import {transferEffect} from './role-reception.mjs';
import { terrain } from '../../factors/terrain.mjs';
import { publicOperation, RoleDynamics } from '../../factors/role-dynamics.mjs';
import { indexWorld, images } from '../../factors/processes.mjs';
import { surveys } from '../../factors/grounds.mjs';
import { phaseSignals } from '../../factors/phase.mjs';
import { axis } from '../../factors/tiling.mjs';

const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const structure=g=>JSON.stringify([g.tones,g.sites,g.floor,g.border,g.base.agents,
  g.base.mirrors,g.base.threats,g.base.bridges,g.conditions.map(c=>[c.plates,c.linked.map(t=>t.i)])]);

function coverage(g,i) {
  return g.step.slice(1).filter(axis=>{
    const t=g.cells[axis[i]];
    return t?.flat&&t.center===g.cells[i].center;
  }).length;
}

function appearances(world,choices,choice) {
  return images(world,world.base,true)
    .filter(p=>world.base.crates.includes(p.from)&&
      choices.some(t=>t!==choice&&t.pieces.some(c=>c.i===p.to)))
    .map(p=>({...p,source:coverage(world,p.from),landing:coverage(world,p.to)}));
}

export function competingImages(m,q,budget,settings,limit) {
  const {g}=m;
  if(!g.frame||!m.surface||g.frame.options.length<2||g.frame.options.length>8||g.count>1024)return;
  const choices=g.frame.options;
  if(q.cost.branches+choices.length>limit||
     budget.tests<g.count*(choices.length-1)+choices.length)return;
  const trace=[],worlds=[];
  for(const [j,choice] of choices.entries()){
    q.cost.branches++;
    budget.tests-=j?g.count+1:1;
    const world=j?indexWorld(terrain({...g.frame,options:[choice]})):g;
    const stable=structure(world)===structure(g);
    const tests=stable?appearances(world,choices,choice):[];
    trace.push({material:choice.ink,stable,tests,group:world.base.crates});
    worlds.push(world);
  }
  const provenance={candidates:trace,retains:['frame','control','destination','dependencies'],
    changes:'carrier',refute:'unpredicted-occupancy',expires:'boundary-or-participant-change'};
  if(settings.preferSupport){
    // Simpler visible-material control. A centre reproducing adjacent
    // uniform cells is a possible sample of the background.
    const possible=worlds.filter((t,j)=>trace[j].stable&&t.base.crates.length&&
      t.base.crates.every(i=>coverage(t,i)===0));
    if(possible.length!==1)return;
    const chosen=possible[0],other=chosen===g?m:new RoleDynamics(chosen,{separate:true,calibrate:true});
    other.surface={...m.surface,distinction:{...provenance,basis:'exposed-centre',selected:chosen.ink}};
    return {primary:other};
  }
  const alternatives=[];
  for(const [j,t]of worlds.entries()){
    if(!j||!trace[j].stable)continue;
    const reciprocal=trace[j].tests.some(a=>trace[0].tests.some(b=>
      a.to===b.from&&a.from===b.to&&a.i===b.i));
    if(!reciprocal&&!settings.anyAssignment)continue;
    alternatives.push(new RoleDynamics(t,{separate:true,calibrate:true}));
  }
  if(!alternatives.length)return;
  m.surface={...m.surface,distinction:{...provenance,basis:settings.anyAssignment?'co-presence':'reciprocal',
    live:[g.ink,...alternatives.map(t=>t.g.ink)]}};
  return {primary:m,alternatives};
}

// The primary pays for planning. Each competing account pays for just
// the effective action and learns from the same public return.

// Credible independent contrast: a previously unmarked place should
// acquire the disputed material before that command returns. The
// prediction refers to visible parts, independent of either parser's
// name for the object. A pre-existing mark cannot settle the question.
function predictMark(primary,model,states,budget,rows) {
  const g=model.g,hue=primary.g.ink;
  const fixed=new Set(primary.state.crates.concat(g.base.crates,primary.g.base.crates));
  return novelMark(g,hue,fixed,states,budget,rows);
}

export function novelMark(g,hue,fixed,states,budget,rows) {
  const cost=states.length*g.reflectors.length*2*Math.max(g.w,g.h);
  if(!states.length||!cost||cost>budget.tests)return;
  budget.tests-=cost;
  let common;
  for(const state of states){
    const visible=images(g,state,true).filter(p=>!fixed.has(p.to)&&
      !state.agents.includes(p.to)&&!state.crates.includes(p.to)&&!state.mirrors.includes(p.to));
    common=common?common.filter(p=>visible.some(t=>t.to===p.to&&t.from===p.from&&t.i===p.i)):visible;
  }
  if(common?.length!==1)return;
  const [{i,from,to}]=common;
  const {x,y,lines}=g.cells[to];
  const test={via:i,from,site:to,hue,x,y,d:lines.length,feature:'ends'};
  const before=markAt(test,rows);
  if(before&&!before.uniform)return {...test,before};
}

export function markAt(test,rows) {
  if(!test||!rows)return;
  const {x,y,d,hue}=test,half=(d-1)>>1;
  if(!Number.isInteger(d)||d<3||x<0||y<0||x+d>rows[0].length||y+d>rows.length)return;
  const values=[rows[y][x+half],rows[y+d-1][x+half],rows[y+half][x],rows[y+half][x+d-1]];
  const uniform=values.every(z=>z===hue);
  const contrast=[rows[y][x],rows[y+d-1][x+d-1],rows[y+d-1][x],rows[y][x+d-1],rows[y+half][x+half]]
    .some(z=>z!==hue);
  return {site:test.site,expected:hue,values,uniform,contrast,matches:uniform&&contrast};
}

export function measureMark(test,rows) {
  if(!test?.before||test.before.uniform!==false)return;
  return markAt(test,rows);
}
// A previously marked target can provide independent evidence when
// the *other* material replaces that mark and vacates its old position.
// Predict both samples before issuing the command. Never conclude from
// a disappearing source alone.
export function anticipateConversion(primary,model,states,budget,rows){
  const {state:s,g}=model,hue=g.ink,other=primary.g.ink;
  if(!states.length||other===hue||budget.tests<states.length+4)return;
  budget.tests-=states.length+4;
  const incoming=states[0].bridges.filter(k=>!s.bridges.includes(k));
  const departed=s.crates.filter(k=>!states[0].crates.includes(k));
  if(incoming.length!==1||departed.length!==1)return;
  const site=incoming[0],origin=departed[0];
  if(!primary.state.crates.includes(site)||transferEffect(s,states,origin,site)!=='installed')return;
  const test=(site,hue)=>{
    const {x,y,lines}=g.cells[site];
    return {site,hue,x,y,d:lines.length};
  };
  const departure=test(origin,hue),arrival=test(site,hue);
  const before=markAt(departure,rows),image=markAt(test(site,other),rows);
  if(!before?.matches||!image?.matches)return;
  return {departure,arrival,before,image};
}

export function checkConversion(trial,rows){
  if(!trial?.before?.matches||!trial.image?.matches)return;
  const after=markAt(trial.departure,rows),installed=markAt(trial.arrival,rows);
  if(!after||!installed)return;
  const clear=after.values.every(x=>x!==after.expected);
  return {after,installed,matches:clear&&installed.matches};
}

export function previewReadings(primary,models,command,budget,q,limit,rows,settings={}){
  if(!models?.length||q.cost.branches+models.length>limit)return;
  const previews=[];
  for(const model of models){
    const {g,state:s}=model;
    const op=publicOperation(g,s,command);
    if(op==null)return;
    const cost=op>=1&&op<=4?model.candidates[s.turn].length:1;
    if(budget.edges<cost)return;
    budget.edges-=cost;
    q.cost.branches++;
    const forecast=model.forecast(s,op);
    const live=forecast.indices.map(i=>forecast.projections[i].state);
    const mark=predictMark(primary,model,live,budget,rows);
    const conversion=settings.traceConversion&&anticipateConversion(primary,model,live,budget,rows);
    previews.push({model,forecast,proof:{material:g.ink,op,live,...(mark&&{mark}),...(conversion&&{conversion})}});
  }
  return previews;
}

export function compareReadings(previews,current,previous,primary,actual,result,settings){
  const options=[],outcomes=[];
  let incomplete=false;
  const witnessed=new Set();
  for(const {model,forecast,proof}of previews){
    const other=model.read(current,previous);
    const measured=other&&other.state.turn===actual.state.turn&&same(other.state.agents,actual.state.agents);
    const receipt=measured?model.receive(forecast,other):undefined;
    const check=measureMark(proof.mark,current.rows);
    const agrees=!!receipt?.explained;
    const conversion=checkConversion(proof.conversion,current.rows);
    if(check?.matches||conversion?.matches)witnessed.add(model);
    if(!measured)incomplete=true;
    if(agrees)options.push(model);
    outcomes.push({material:proof.material,measured:!!measured,agrees,check,...(conversion&&{conversion}),...(measured&&{reading:other.state})});
  }
  const review={outcomes,primary:primary.g.ink,agrees:result.explained,reading:actual.state};
  if(result.scope||result.revealed||incomplete)return {review:{...review,status:'out-of-scope'}};
  if(result.explained)return {review:{...review,status:options.length?'retain':'supported'},options};
  if(options.length!==1||settings.ignoreEvidence)
    return {review:{...review,status:options.length===1?'withdrawn':'inconclusive'}};
  const selected=options[0];
  if(!witnessed.has(selected)&&!settings.relaxMark)
    return {review:{...review,status:'unconfirmed'}};
  selected.surface={...primary.surface,revision:{material:selected.g.ink,from:primary.g.ink}};
  return {review:{...review,status:'revised',selected:selected.g.ink},selected};
}

export function proposeFrame(scene,q,budget,settings,limit) {
  const {w,h}=scene;
  const scales=[...new Set(scene.objects.filter(t=>t.a>=3&&t.a===t.b&&t.a*3<=Math.min(w,h)).map(t=>t.a))];
  if(scales.length>8||!scales.length||q.cost.branches+scales.length>limit)return;
  const offers=[];
  for(const d of scales){
    const n=Math.floor(w/d)*Math.floor(h/d);
    if(budget.tests<n+2*d)return;
    budget.tests-=2*d;
    q.cost.branches++;
    const scores=[0,1].map(k=>phaseSignals(scene,k,d).map(mask=>mask.toString(2).split('1').length-1));
    const phase=scores.map(xs=>xs.indexOf(Math.max(...xs)));
    if(scores.some((xs,i)=>xs.lastIndexOf(xs[phase[i]])!==phase[i]))continue;
    const prior=[0,1].map(k=>axis(scene,k,d).offset);
    if(phase.every((x,i)=>x===prior[i]))continue;
    budget.tests-=n;
    const possible=[...surveys(scene,undefined,{d,phase,tones:[]})];
    if(possible.length===1)offers.push({view:possible[0],revision:{prior,d,phase,scores,
      reason:'absent-frame',change:'origin',retains:['pitch','marks'],refute:'unreadable-motion'}});
  }
  if(offers.length===1)return offers[0];
}
