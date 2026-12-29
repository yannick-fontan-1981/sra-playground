// A shared experimental design for conditional applicability. Build a
// decision tree once for the family, then instantiate each leaf with
// the typed relations of each source. No copy of the source archive
// or identifier can cross into the live learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save,evidence,read} from './harness.mjs';
import {exercises} from './widening-examples.mjs';
import {investigate} from './widening-inquiry.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {basis,ConditionalPosterior} from '../../src/gsa/factors/conditional-posterior.mjs';

function required(bits,arity){
  for(let j=0;j<arity;j++){
    let essential=false;
    for(let i=0;i<1<<arity;i++)if(((bits>>i)^(bits>>(i^(1<<j))))&1){essential=true;break}
    if(!essential)return false;
  }
  return true;
}
export function laws(b){
  const forms=[];
  for(const {axes,cells}of b.sets){
    for(let table=0;table<1<<(1<<axes.length);table++){
      if(!required(table,axes.length))continue;
      const values=new Uint8Array(b.size);
      for(let x=0;x<b.size;x++)values[x]=(table>>cells[x])&1;
      forms.push({axes,table,values});
    }
  }
  assert.equal(forms.length,b.count);
  return forms;
}
// Independent reading, with neither a precomputed cell nor a table
// of predictions as input.
function hidden(law,x){
  let m=0;
  for(let i=law.axes.length-1;i>=0;i--)
    m=2*m+Math.floor(x/(2**law.axes[i]))%2;
  return Math.floor(law.table/(2**m))%2;
}
function splitter(choices,n,offset){
  let point,best=0;
  for(let j=0;j<n;j++){
    const x=(offset+683*j)%n;
    let ones=0;
    for(const t of choices)ones+=t.values[x];
    const worth=Math.min(ones,choices.length-ones);
    if(worth>best){best=worth;point=x}
    if(best===Math.floor(choices.length/2)||best&&j>=23)break;
  }
  return point;
}
export function design(b){
  const rows=laws(b),schedule=[];
  let queries=0,maxQueries=0,checked=0,depthSum=0;
  // Split using predictions of all still-compatible laws. Both replies
  // are explored. A leaf with two indistinguishable laws is an error.
  function visit(group,seen,seed){
    if(group.length===1){
      const [t]=group,available=[[],[]];
      for(let x=0;x<b.size;x++){
        if(seen.includes(x))continue;
        const q=t.values[x];
        if(hidden(t,x)!==q)throw Error('Held-out prediction mismatch');
        available[q].push(x);checked++;
      }
      assert(available[0].length||available[1].length);
      // Retain the novel, cheapest representative of each predicted
      // outcome. Empty groups remain explicit rather than imputed.
      const options=available.filter(g=>g.length)
        .map(g=>g[(seed+g.length*5)%g.length]);
      if(seed%2)options.reverse();
      schedule.push({law:t,seen,options});
      depthSum+=seen.length;
      maxQueries=Math.max(maxQueries,seen.length);
      return;
    }
    const x=splitter(group,b.size,seed);
    assert(x!==undefined&&!seen.includes(x));
    const parts=[[],[]];
    for(const t of group)parts[t.values[x]].push(t);
    queries++;
    for(let i=0;i<2;i++)visit(parts[i],seen.concat(x),(seed*17+331+29*i)%b.size);
  }
  visit(rows,[],0);
  assert.equal(schedule.length,b.count);
  assert.equal(checked+depthSum,b.count*b.size);
  // The supports include every individual test. Therefore different
  // inputs give distinct prediction vectors for the full family.
  for(let i=0;i<b.width;i++)assert(rows.some(t=>t.axes.length===1&&t.axes[0]===i&&t.table===2));
  return {schedule,queries,maxQueries,checked,depthSum};
}
function scoreFormula({origin,contract,samples,expected},schedule,idx){
  const options=samples.map(t=>derive(contract.formula,t.values,t.law));
  assert.deepEqual(options,expected);
  assert.notDeepEqual(...options);
  const r={origin,contract,models:schedule.length,checks:0,preferences:0,passed:0,
    unavailable:0,noContrast:0,crosscheck:0};
  for(const [j,{law,seen,options:held}]of schedule.entries()){
    const projections=held.map(x=>options[law.values[x]]);
    for(const [i,x]of held.entries()){
      assert(!seen.includes(x));
      const actual=hidden(law,x);
      if(projections[i]!==options[actual])throw Error('Mistaken projection');
      r.checks++;
    }
    if(held.length===1){
      r.unavailable++;r.noContrast++;
      continue;
    }
    for(let target=0;target<=1;target++){
      r.preferences++;
      const slot=investigate(contract.method,projections,options[1-target],options[target],j+idx+target);
      if(slot!==undefined&&hidden(law,held[slot])===target&&
        methods.verify({predicted:projections[slot],observed:expected[target]})===true)r.passed++;
    }
  }
  // Verify the implicit online learner on a different path for every
  // source. It receives effects through a typed equality test only.
  const m=new ConditionalPosterior({noise:0,balanced:false});
  const {law,seen,options:held}=schedule[(Math.floor(schedule.length/2)+idx*683)%schedule.length];
  for(const x of seen){
    const result=expected[hidden(law,x)];
    m.observe(x,Number(methods.verify({observed:result,predicted:options[1]})));
  }
  for(const x of held){
    const q=m.forecast(x);
    assert.equal(q.remaining,1);assert.equal(q.probability,hidden(law,x));r.crosscheck++;
  }
  return r;
}
export function measure(rows=exercises()){
  const b=basis();
  const {schedule,...shared}=design(b);
  const reference=rows.map((t,i)=>scoreFormula(t,schedule,i));
  const totals={};
  for(const k of ['models','checks','preferences','passed','unavailable','noContrast','crosscheck'])
    totals[k]=reference.reduce((v,r)=>v+r[k],0);
  return {scope:'shared synthetic conditional law design, two typed results per source, given preferences',
    subjects:digest(rows),width:b.width,sets:b.sets.length,situations:b.size,functions:b.count,
    shape:b.sizes,shared,programs:digest(schedule.map(t=>[t.law.axes,t.law.table,t.seen,t.options])),
    complete:reference.filter(t=>t.preferences>0&&t.passed===t.preferences).length,
    totals,rows:reference};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=measure();
  console.log(JSON.stringify({...result,rows:result.rows.length}));
  const path=evidence+'U355a-programs.json';
  assert.equal(result.rows.length,207);
  if(process.argv.includes('--save'))save(path,result);
  else assert.deepEqual(read(path),result);
}
