// The comparison between possible interpretations must survive a
// reading that was not used to propose or check any of them.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {scan,at,key,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {movedFootprint} from '../../src/gsa/factors/indirect-move.mjs';
import {verifyRequirements} from '../../src/gsa/factors/witness-conditions.mjs';
import {projections} from './evidence-after-motion.mjs';
const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const expected=(s,t)=>t.mask.every(([x,y])=>s.rows[y+t.y]?.[x+t.x]===t.color);
const accepted=t=>t.inferred==='compatible';
const sumBool=(ts,f)=>ts.filter(f).length;
export function measure(history,data){
  const events=[];
  for(const [i,rows]of Map.groupBy(data,t=>t.i)){
    const [a,b,c,d]=history.slice(i,i+4);
    assert(!a.credit&&!b.credit&&sameCommand(command(a),command(b)));
    const condition=c.credit?'credit':!d?'missing':!Number.isInteger(c.action)?'return':
      sameCommand(command(a),command(c))?'repeat':'other';
    if(condition!=='repeat'){
      for(const row of rows)events.push({i,condition});
      continue;
    }
    const before=scan(a.view),now=scan(b.view);
    const {candidates}=projections(before,now);
    assert.equal(candidates.length,rows.length);
    const forecasts=candidates.map(({mover,d,supports})=>({at:movedFootprint(mover,at(mover.p,d)),supports}));
    const middle=scan(c.view);
    const controls=candidates.map(({mover,plan},j)=>{
      const reader=id=>{const [x,y]=id.split(',').map(Number);return middle.rows[y]?.[x]};
      const studied=verifyRequirements(plan,reader);
      const row=rows[j];
      assert.equal(studied.reason??studied.status,row.inferred);
      const all=expected(middle,mover);
      assert.equal(all,row.allPixels);
      return {all,recognized:row.recognized,still:row.still,any:row.any,
        compatible:accepted(row),hidden:accepted(row)&&!all,open:!all&&row.any&&!row.still,
        risky:!all&&row.still,added:accepted(row)&&!all&&!row.still};
    });
    // Do not inspect the subsequent observation until every forecast,
    // prior status, and alternative has been fixed.
    const last=scan(d.view);
    const same=[before,now,middle].every(t=>t.h===last.h&&t.w===last.w);
    for(const [j,{at:target,supports}]of forecasts.entries()){
      if(!same){events.push({i,condition:'dimensions'});continue}
      const physical=expected(last,target);
      const found=last.objects.some(x=>x.kind===target.kind&&key(x.p)===key(target.p));
      const restored=supports.every(x=>expected(last,x));
      if(found)assert(physical);
      events.push({i,j,condition,...controls[j],physical,found,restored,both:found&&restored});
    }
  }
  assert.equal(events.length,data.length);
  return events;
}
export function report(records){
  const count=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));
  const data=records.flatMap(({code,events})=>events.map(t=>({...t,code})));
  const t=data.filter(x=>x.condition==='repeat'),groups={},within={};
  const byStart=ts=>Map.groupBy(ts,x=>x.code+'/'+x.i);
  const worlds=ts=>new Set(ts.map(t=>t.code)).size;
  function summarize(ts){
    const both=ts.filter(x=>x.both);
    return {n:ts.length,worlds:worlds(ts),origins:byStart(ts).size,
      visible:sumBool(ts,x=>x.physical),recognized:sumBool(ts,x=>x.found),restored:sumBool(ts,x=>x.restored),
      both:both.length,inWorlds:worlds(both),inOrigins:byStart(both).size};
  }
  const selectors={all:()=>true,pixels:x=>x.all,recognized:x=>x.recognized,unchanged:x=>x.still,
    relaxed:x=>x.any,verified:x=>x.compatible,partial:x=>x.hidden,noOther:x=>x.added,
    compatibleStill:x=>x.hidden&&x.still,unexplained:x=>!x.all&&!x.still&&!x.compatible,
    withoutWitness:x=>x.open&&!x.added,united:x=>x.all||x.added,strictUnion:x=>x.recognized||x.added};
  for(const [k,f]of Object.entries(selectors))groups[k]=summarize(t.filter(f));
  for(const [k,a,b]of [['hidden','noOther','withoutWitness'],['whole','verified','withoutWitness'],
    ['relaxed','noOther','unexplained'],['movement','pixels','verified']]){
    const scores=[];
    for(const ts of byStart(t).values()){
      const x=ts.filter(selectors[a]),y=ts.filter(selectors[b]);
      if(!x.length||!y.length)continue;
      scores.push({left:sum(x,v=>+v.both)/x.length,right:sum(y,v=>+v.both)/y.length});
    }
    within[k]={n:scores.length,left:sum(scores,v=>v.left),right:sum(scores,v=>v.right)};
  }
  return {n:data.length,status:count(data,x=>x.condition),groups,within};
}
export function main(path){
  const {records:corpus,summary:parent}=read(evidence+'U540b-appearances.json.gz');
  assert.equal(digest(corpus),parent.proof);
  const records=corpus.map(({code,source,rows})=>{
    const d=read(join(path,code+'.json.gz'));
    assert.equal(d.hash,source);assert.equal(digest(d.examples),d.digest);
    return {code,events:measure(d.examples,rows)};
  });
  const summary={parent:parent.proof,proof:digest(records),
    protocol:digest(read(evidence+'U541a-protocol.json')),...report(records)};
  assert.equal(summary.n,parent.cases);
  if(process.argv.includes('--save')){
    save(evidence+'U541b-uncover.json',summary);
    save(evidence+'U541b-uncover.json.gz',{summary,records});
  }
  console.log(summary.status);
  console.table(summary.groups);console.log(summary.within);
}
if(import.meta.main)main(process.argv[2]);
