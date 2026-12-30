// Contrast differently directed commands after the very same A.
// Test the change of displacement under A, rather than just motion.
// A different change rejects one shared additive drift, not all clocks.
import assert from 'node:assert/strict';
import {digest,evidence,read,save} from './harness.mjs';
import {scan,unit,key,gcd,vector,move} from '../../src/gsa/factors/scene.mjs';
import {inspect} from './changed-responses.mjs';

const unique=(s,t)=>s?.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const nonzero=d=>d.some(x=>x!==0);
const same=(a,b)=>key(a)===key(b);
const observed=(obs,d)=>obs.find(v=>v.d===d);
export function control(motion,others){
  const diff=t=>vector(t.before,t.after);
  const change=diff(motion);
  const signs=others.map(diff);
  const different=signs.some(d=>!same(d,change));
  const unchanged=signs.some(v=>!nonzero(v));
  const aligned=[motion.before,motion.after].every(([x,y])=>{
    const [u,v]=unit[motion.d];return x*v===y*u&&x*u+y*v>=0;
  });
  const breaks=others.some(t=>nonzero(vector(t.before,t.after))&&
    !same(diff(t),change));
  return {others:others.length,different,unchanged,aligned,breaks};
}
// Chebyshev margin in pixels from the entire observed corridor. An
// identical view has no observed difference at any finite distance.
export function margin(t,motion,changes){
  if(!changes.length)return {untouched:true,ring:true,far:true};
  let length=0,radius=Infinity;
  for(const [x,y]of [motion.before,motion.after]){
    const n=gcd(Math.abs(x),Math.abs(y));
    if(!n)continue;
    length=Math.max(length,Math.abs(x),Math.abs(y));
    for(const [a,b]of t.mask)for(let j=0;j<=n;j++){
      const i=t.x+a+j*(x/n),k=t.y+b+j*(y/n);
      for(const [u,v]of changes)radius=Math.min(radius,Math.max(Math.abs(i-u),Math.abs(k-v)));
    }
  }
  assert(Number.isFinite(radius));
  return {radius,length,untouched:radius>0,ring:radius>1,far:radius>length};
}
export function replies(t,options){
  const values=[];
  for(const {d,first,second}of options){
    const a=unique(first,t),b=unique(second,t);
    if(a&&b)values.push({d,before:vector(t.p,a.p),after:vector(t.p,b.p)});
  }
  return values;
}
function status(facts,t,d){
  const q=observed(facts.queries,d);
  const j=q.claims.findIndex(r=>r.id===t.i);
  if(j<0)return {status:'absent'};
  const r=q.answers[j],measured=[r.left,r.right].every(v=>['stayed','predicted'].includes(v));
  const sameReadout=JSON.stringify(q.claims[j].left)===JSON.stringify(q.claims[j].right);
  return {status:measured?'measured':'other',j,sameReadout};
}
function calculate(world,declarations,results,baseline){
  const history=new Set(),entries=[];
  let x=scan(world.entries[0].step.view);
  for(const {step,i,menu,view,result}of world.entries){
    const next=world.entries[i+1]?.step,y=next&&scan(next.view);
    if(!y)break;
    if(step.credit||!Number.isInteger(step.action)){history.clear();x=y;continue}
    if(move(step.action)){
      for(const t of x.objects)if(t.copies===1){
        const later=unique(y,t);
        if(later&&later.signature!==t.signature)history.add(t.kind);
      }
    }
    if(!menu){x=y;continue}
    const facts=declarations.records.find(t=>t.i===i);
    const test=results.groups.find(t=>t.i===i);
    const changes=[];
    for(let j=0;j<x.h;j++)for(let k=0;k<x.w;k++)if(x.rows[j][k]!==y.rows[j][k])changes.push([k,j]);
    const responses=menu.filter(d=>result(i,d)==='ordinary'&&result(i+1,d)==='ordinary')
      .map(d=>({d,first:view(i,d),second:view(i+1,d)}));
    for(const t of x.objects){
      if(t.copies!==1||unique(y,t)?.signature!==t.signature)continue;
      const answers=replies(t,responses);
      for(const r of answers){
        if(same(r.before,r.after))continue;
        const distance=margin(t,r,changes);
        if(!distance.untouched)continue;
        const {d}=r;
        const {status:stage,j,sameReadout}=status(facts,t,d);
        const q=observed(test.results,d),p=q.forecasts[j];
        assert.equal(stage==='absent',!p);
        const claim=stage==='measured'?p.flip:{};
        entries.push({i,d,id:t.i,source:step.action,seen:history.has(t.kind),...distance,stage,sameReadout,claim,
          responses:answers,complete:answers.length===menu.length,
          ...control(r,answers.filter(o=>o.d!==d))});
      }
    }
    x=y;
  }
  const id=(i,d,j)=>[i,d,j].join('/');
  const expected=baseline.tasks.flatMap(t=>(t.roles??[]).filter(r=>r.stable?.swept).map(r=>id(t.i,t.d,r.id)));
  assert.deepEqual(entries.map(r=>id(r.i,r.d,r.id)).sort(),expected.sort());
  return {code:world.code,entries};
}
function statusOf(entries){
  const requests=rows=>new Set(rows.map(r=>[r.code,r.i,r.d].join('/'))).size;
  return {subjects:entries.length,n:requests(entries),
    actions:new Set(entries.map(r=>r.code+'/'+r.i)).size,worlds:new Set(entries.map(r=>r.code)).size,
    initiated:requests(entries.filter(t=>!nonzero(observed(t.responses,t.d).before))),
    restored:requests(entries.filter(t=>!nonzero(observed(t.responses,t.d).after))),
    present:requests(entries.filter(t=>t.stage!=='absent')),measured:requests(entries.filter(t=>t.stage==='measured')),
    indistinguishable:requests(entries.filter(t=>t.stage==='measured'&&t.sameReadout)),
    predictions:entries.filter(t=>t.stage==='measured').length,
    identical:entries.filter(t=>t.stage==='measured'&&t.sameReadout).length,
    previous:requests(entries.filter(t=>t.seen)),mixed:requests(entries.filter(t=>t.claim.mixed)),
    paired:requests(entries.filter(t=>t.claim.paired)),static:requests(entries.filter(t=>t.claim.static))};
}
export function report(records){
  const entries=records.flatMap(t=>t.entries.map(r=>({...r,code:t.code})));
  const tests={all:()=>true,noControl:t=>!t.others,untested:t=>!t.different&&!!t.others,
    direction:t=>t.different,complete:t=>t.complete&&t.different,unchanged:t=>t.unchanged,
    opposite:t=>t.breaks,local:t=>t.ring&&t.different,distant:t=>t.far&&t.different,
    conforming:t=>t.aligned&&t.different,first:t=>!t.seen&&t.different,
    stringent:t=>t.aligned&&t.complete&&t.different&&t.far,
    fixed:t=>t.different&&t.unchanged&&t.far};
  return Object.fromEntries(Object.entries(tests).map(([k,f])=>[k,statusOf(entries.filter(f))]));
}
export function main(root){
  const prior=read(evidence+'U555d-conditional.json.gz');
  assert.equal(prior.summary.proof,digest({folds:prior.folds,rows:prior.rows}));
  const records={},output={};
  for(const [key,phase]of [['b','U553'],['c','U554']]){
    const declared=read(evidence+'U555'+key+'-requests.json.gz');
    assert.equal(declared.summary.proof,digest(declared.rows));
    const baseline=read(evidence+phase+'c-contrasts.json.gz');
    assert.equal(baseline.summary.proof,digest(baseline.records));
    const rows=records[phase]=[];
    for(const world of inspect(root,phase)){
      const sameSource=t=>t.code===world.code;
      rows.push(calculate(world,declared.rows.find(sameSource),prior.rows.find(sameSource),baseline.records.find(sameSource)));
    }
    const summary=output[phase]=report(rows);
    assert.equal(summary.all.n,baseline.summary.all.swept.n);
    for(const [k,v]of Object.entries(summary))
      console.log(phase,k,v.n,v.actions,v.worlds,v.present,v.measured,v.mixed,v.paired);
  }
  const summary={protocol:digest(read(evidence+'U556a-protocol.json')),parent:prior.summary.proof,proof:digest(records),...output};
  if(process.argv.includes('--save')){
    save(evidence+'U556b-direction.json',summary);save(evidence+'U556b-direction.json.gz',{summary,records});
  }
}
if(import.meta.main)main(process.argv[2]);
