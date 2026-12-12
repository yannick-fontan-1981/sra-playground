// Scorer only. Every dispatch is fixed before the observer is created.
import assert from 'node:assert/strict';
import {packets} from '../BCA-02b/flux.mjs';
import {analyse,id} from '../BCA-02b/indices.mjs';
import {veille} from './veille.mjs';

async function prefix(name) {
  const grids=[],points=[];
  for await(const {rows,xy} of packets(new URL('../BCA-02/recus/'+name+'-all.jsonl.gz',import.meta.url))) {
    if(rows) grids.push(rows);
    else points.push(xy);
    if(grids.length===9) break;
  }
  assert.equal(points.length,8);
  return {grids,points};
}
function replay({grids,points}) {
  const o=veille(grids[0]),out=[o.before()];
  for(const [i,xy] of points.entries()) {
    o.sent(xy);
    o.returned(grids[i+1]);
    out.push(o.before());
  }
  return out;
}

function warp(index,ink) {
  function point([x,y]) {
    for(let i=0;i<index%4;i++) [x,y]=[63-y,x];
    return [index<4?x:63-x,y];
  }
  function grid(rows) {
    const copy=structuredClone(rows);
    for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
      const [u,v]=point([x,y]);
      copy[v][u]=ink(rows[y][x]);
    }
    return copy;
  }
  function box([l,t,r,b]) {
    const [x,y]=point([l,t]),[u,v]=point([r,b]);
    return [Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)];
  }
  function centre(rect) {
    const [x,y,u,v]=box(rect);
    return [Math.floor((x+u)/2),Math.floor((y+v)/2)].join(',');
  }
  return {point,grid,box,centre};
}

const inks=[x=>x,x=>(5*x+3)%16,x=>15-x];
const hits=[],faults=[],details=[];
const reads=[
  {i:0,control:[2,45,19,58],emblem:[50,17,58,27]},
  {i:5,control:[44,45,61,58],emblem:[4,17,14,27]}
];
const back=[19,50,44,61],gate=[24,45,39,60];
function test(name,input,isometry,palette) {
  const t=warp(isometry,inks[palette]);
  const grids=input.grids.map(t.grid),points=input.points.map(t.point);
  const plans=replay({grids,points});
  const checks={},key={name,isometry,palette};
  for(const {i,control,emblem} of reads) {
    const row=plans[i],next=plans[i+1],suffix='A'+(i+1);
    const source=analyse(grids[i]).objects.find(p=>String(p.bbox)===String(t.box(emblem))).key;
    const fact=next.plan.facts.find(f=>f.source===source);
    checks['link'+suffix]=row.plan.read?.source===source && row.plan.read.control===t.centre(control);
    checks['read'+suffix]=row.action.kind==='read' && row.action.control===t.centre(control);
    checks['proof'+suffix]=!!fact && fact.prior===id(grids[i]) && fact.returned===id(grids[i+1]) &&
      String(fact.command)===String(points[i]) && String(fact.patch)===String(t.box([22,29,40,47])) &&
      plans[8].plan.facts.some(f=>id(f)===id(fact));
    checks['backAfter'+suffix]=next.action.kind==='back' && next.action.control===t.centre(back);
  }
  const last=plans[8];
  checks.openAfterA8=last.action.kind==='open' && last.action.control===t.centre(gate);
  const failures=Object.keys(checks).filter(k=>!checks[k]);
  if(failures.length) faults.push({...key,failures});
  hits.push(checks);
  details.push([key,id(plans),checks]);
}

// Only the latest image is edited. A1 and A6 are readouts. For A8,
// both earlier witnesses must stay byte-identical.
function contrasts(name,input) {
  const baseline=replay(input),trials={};
  function score(label,copy) {
    const results=replay(copy),p=results.at(-1);
    assert.deepEqual(results.slice(0,-1),baseline.slice(0,results.length-1));
    const expected=structuredClone(baseline[results.length-1].plan.facts);
    if(results.length<9) expected.at(-1).returned=id(copy.grids.at(-1));
    assert.deepEqual(p.plan.facts,expected);
    const {kind,control,why}=p.action;
    trials[label]={phase:p.phase,centres:p.candidates.map(c=>c.control),kind,control,why};
    return p;
  }
  function rearrange(end,n) {
    const copy=structuredClone({grids:input.grids.slice(0,end+1),points:input.points.slice(0,end)});
    const rows=copy.grids[end];
    for(let y=50;y<64;y++) {
      const glyph=rows[y].slice(19,45);
      rows[y].fill(0,19,45);
      for(const x of [3,35].slice(0,n)) rows[y].splice(x,glyph.length,...glyph);
    }
    return copy;
  }
  for(const n of [0,1,2]) score(['hidden','moved','twice'][n],rearrange(1,n));
  score('twiceAfterLearning',rearrange(6,2));
  for(const x of [15,47]) {
    const copy=rearrange(6,2);
    copy.grids[6][55][x]^=1;
    score('changedAt'+x,copy);
  }
  const fixed=structuredClone(input);
  for(let y=45;y<=62;y++) fixed.grids[8][y].splice(24,16,...input.grids[5][y].slice(24,40));
  score('static',fixed);
  const blink=structuredClone(fixed);
  blink.grids[8][53][31]^=1;
  const p=score('blink',blink);
  // Fixed intervention at the centre. The stipulated passive
  // lamp yields the same grid. Check plans before the intervention.
  const copy=structuredClone(blink);
  copy.points.push([31,52]);
  copy.grids.push(blink.grids[8]);
  const after=replay(copy);
  assert.deepEqual(after[8],p);
  assert.deepEqual(after[9].plan.facts,p.plan.facts);
  trials.blink.afterInert=after[9].action;
  return {name,trials};
}

const variants=[];
for(const name of ['A','B']) {
  const input=await prefix(name);
  for(let i=0;i<8;i++) for(const palette of inks.keys()) test(name,input,i,palette);
  variants.push(contrasts(name,input));
}
const passed=Object.fromEntries(Object.keys(hits[0]).map(k=>[k,hits.filter(row=>row[k]).length]));
console.log(JSON.stringify({cases:hits.length,passed,faults,digest:id(details),variants},null,2));
