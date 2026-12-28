// A priori expansion only. No panel harness, winning trace, receipt,
// exercise, game name, screenshot, reward, level or engine is imported.
// Read exactly the acquired general catalogue and coherence patterns.
// The compiler receives an anonymous sorted projection of the catalogue.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {repertoire,hypothetical,propose,typed,predicates,regulatory} from '../../src/gsa/factors/prior-possibilities.mjs';
import {obligations,namePossibility} from '../../src/gsa/factors/possibilities.mjs';
import {distinct,encoded} from '../../src/gsa/factors/collections.mjs';

const data=path=>JSON.parse(readFileSync(path,'utf8'));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const limits={width:2,memory:2,weight:12,depth:5,limit:30000};
const tag=c=>[c.from,c.to,c.formula,c.method].join('/');
export function projection(xs){
  const rows=xs.map(({from,to,formula,method})=>({from,to,formula,method}));
  rows.forEach(typed);
  return rows.sort((a,b)=>tag(a)<tag(b)?-1:tag(a)>tag(b)?1:0);
}
export function prior(){
  return {contracts:projection(data('docs/unified/distillation/widening.json')),
    patterns:data('src/sic/coherence-patterns.json')};
}
const signature=(path,links)=>[path.a,...path.route.map(j=>links.edges[j].b)];
export function compile(contracts,patterns,options=limits){
  const {links,conditions,scope}=repertoire(contracts,options);
  assert(!scope.cut&&!links.cut);
  const open=patterns.map(p=>hypothetical(p));
  const counts={laws:distinct(contracts.map(tag)).length,methods:distinct(contracts.map(t=>t.method)).length,
    formulas:distinct(contracts.map(t=>t.formula)).length,contracts:contracts.length,
    roles:distinct(links.edges.flatMap(t=>[t.a,t.b])).length,
    paths:links.paths.length,connections:Object.keys(links.first).length,cycles:links.paths.filter(t=>t.a===t.b).length};
  const entries=contracts.map(c=>{
    const edge=links.edges.findIndex(t=>t.laws.includes(tag(c)));
    assert(edge>=0);
    const extensions=links.paths.filter(t=>t.route[0]===edge&&t.route.length>1);
    const modes=predicates(c);
    const lifts=modes.map(g=>regulatory(c,g,patterns));
    // The same law may be gated by whether it could be used in a prior
    // context. Leave selection and ordering open.
    const order=distinct(lifts.flatMap(u=>u.order.map(t=>t.schema)));
    return {edge,modes:modes.map(t=>t.kind),order,contract:tag(c),direct:links.edges[edge].b,method:c.method,
      extensions:extensions.length,ends:distinct(extensions.map(t=>t.b)).sort()};
  });
  const direct=entries.filter(t=>!t.extensions).length;
  const histogram={};
  const plans=conditions.map(({id,t})=>{
    const positive=obligations(t,scope.width),negative=obligations(t,scope.width,{positive:false});
    assert.equal(positive.status,'conditional');assert.equal(negative.status,'conditional');
    const level=histogram[t.size]??={schemas:0,temporal:0,alternatives:0,joint:0};
    level.schemas++;level.temporal+=Number(t.lag>0);
    level.alternatives+=Number(positive.options.length>1);
    level.joint+=Number(positive.options.some(s=>s.length>1));
    return {id,term:namePossibility(t),positive:positive.options,negative:negative.options};
  });
  const chain=digest({open,links,conditions,plans,entries});
  return {counts:{...counts,directOnly:direct},entries,scope,rounds:links.rounds,chain,histogram,
    theory:{links,conditions,scope},open,plans};
}
// Retrieval is downstream of generation and has no effect on its output.
// A temporal pattern is selected here to explain the mechanism. Neither
// that condition nor any of the paths are fed back to the generator.
export function locate({theory,plans},slots,requests,patterns){
  const {links}=theory;
  const refs=slots.map(s=>links.paths.findIndex(t=>encoded(signature(t,links))===encoded(s)));
  if(refs.includes(-1))return;
  const code=row=>row.map(t=>[t.letter,t.ago,+t.holds].join('')).sort().join('.');
  const q=plans.find(t=>t.positive.length===1&&code(t.positive[0])===code(requests));
  if(!q)return;
  return {id:q.id,term:q.term,refs,...propose(theory,q.id,refs,patterns)};
}
export function compare(data,patterns){
  const without=data.filter(c=>![c.from,c.to].includes('goal'));
  const full=compile(data,patterns),partial=compile(without,patterns);
  assert.deepEqual(full.plans,partial.plans);
  const pack=({counts,entries,scope,rounds,chain,histogram})=>({counts,entries,scope,rounds,chain,histogram});
  const request=[{letter:0,ago:2,holds:true},{letter:0,ago:1,holds:false},{letter:0,ago:0,holds:true},
    {letter:1,ago:1,holds:true},{letter:1,ago:0,holds:true}];
  const roles=[['command/set','mode/set','access/set','role/set'],['command/set','group/set','access/set']];
  const illustration=locate(partial,roles,request,patterns);
  return {limits,base:digest(data),patterns:digest(patterns),full:pack(full),withoutGoalPorts:pack(partial),
    open:full.open,illustration,planCount:full.plans.length,planDigest:digest(full.plans)};
}
if(import.meta.main){
  const [op]=process.argv.slice(2);
  const {contracts,patterns}=prior();
  const result=compare(contracts,patterns);
  const path='docs/unified/evidence/U243a-prior.json.gz';
  if(op==='--write')writeFileSync(path,gzipSync(JSON.stringify(result)+'\n',{level:9}));
  else assert.equal(op,'--check');
  assert.deepEqual(result,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(result.full.counts,result.withoutGoalPorts.counts);
  console.log(result.full.scope,result.planCount,result.illustration?.term,result.planDigest);
}
