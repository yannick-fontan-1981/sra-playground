// Post-run probe. A motion lattice is allowed to be invisible. A pair
// of independent translations proposes an action basis, never legality.
// Keep the first hypothesis per level. Never train from the probe returns.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {at,key,vector,scan} from '../../src/gsa/factors/scene.mjs';
import {indexLattice} from '../../src/gsa/factors/lattice.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {check,digest,evidence,read,save,sum} from './harness.mjs';
import {csv} from './progress-audit.mjs';

const directions=[1,2,3,4],axis=d=>+(d>2);
const flip=(d,p)=>p.map(n=>d%2?-n||0:n);
const unique=(s,k)=>s.kinds.get(k)?.length===1?s.kinds.get(k)[0]:undefined;
function oriented(basis){
  const out=[];
  for(const pair of [basis,[...basis].reverse()]){
    for(const x of [2,1])for(const y of [2,1])out.push([flip(x,pair[0]),flip(y,pair[1])]);
  }
  return out;
}
const forecast=(p,basis,d)=>at(p,flip(d,basis[axis(d)]));
export class MotionPrefix{
  tracks=new Map();
  origins=new Set();
  observe(s,d,t,step){
    if(this.choice)return;
    if(!directions.includes(d)){this.tracks.clear();return}
    const next=new Map(),candidates=[];
    for(const a of s.objects){
      const b=unique(t,a.kind);
      if(a.copies!==1||!b)continue;
      let r=this.tracks.get(a.kind);
      if(!r||key(r.last)!==key(a.p))r={kind:a.kind,area:a.area,pairs:[],seen:new Set()};
      r.last=b.p;
      next.set(a.kind,r);
      if(key(a.p)===key(b.p))continue;
      r.seen.add(key(a.p));
      const delta=flip(d,vector(a.p,b.p));
      if(r.pairs[axis(d)]&&key(delta)!==key(r.pairs[axis(d)].delta)){
        next.delete(a.kind);continue;
      }
      r.pairs[axis(d)]??={delta,action:d,step,from:a.p,to:b.p};
      const [x,y]=r.pairs;
      if(!x||!y||r.seen.has(key(b.p)))continue;
      const basis=[x.delta,y.delta];
      const lattice=indexLattice([b.p],...basis);
      if(!lattice)continue;
      candidates.push({kind:a.kind,area:a.area,basis,cellArea:lattice.area,at:step,pairs:r.pairs,
        origin:b.p,seen:[...r.seen]});
    }
    this.tracks=next;
    // A stable tie break, independent of all subsequent returns.
    this.choice=candidates.sort((a,b)=>b.area-a.area)[0];
  }
  plan(s,actions){
    if(!this.choice||this.origins.size>=2||!directions.every(d=>actions.includes(d)))return;
    const {kind,basis,origin,seen}=this.choice;
    const actor=unique(s,kind);
    if(!actor||this.origins.has(key(actor.p)))return;
    this.origins.add(key(actor.p));
    const lattice=indexLattice([origin],...basis);
    const address=lattice.locate(actor.p)??null;
    return {p:actor.p,address,fresh:!seen.includes(key(actor.p)),
      predictions:directions.map(d=>forecast(actor.p,basis,d))};
  }
}
export function grade(choice,trial){
  const {basis}=choice;
  const {p,predictions,returns}=trial;
  assert.equal(returns.length,directions.length);
  const laws=oriented(basis);
  assert.deepEqual(laws[0],basis);
  const counts=laws.map(()=>0),success=new Set();
  const records=returns.map(({action,q,credit},i)=>{
    assert.equal(action,directions[i]);
    assert.deepEqual(predictions[i],forecast(p,basis,action));
    assert(!credit||q===null);
    const status=credit?'boundary':!q?'unreadable':key(q)===key(p)?'stationary':
      key(predictions[i])===key(q)?'predicted':'otherMovement';
    if(status==='predicted')success.add(axis(action));
    if(q)for(const [j,other]of laws.entries()){
      if(key(forecast(p,other,action))===key(q))counts[j]++;
    }
    return status;
  });
  // Two axes from the same origin distinguish all eight orientations.
  const crossed=success.size===2;
  const uniqueOrder=counts[0]>Math.max(...counts.slice(1));
  if(crossed)assert(uniqueOrder);
  return {records,counts,crossed,uniqueOrder};
}
const isDirection=s=>directions.includes(s.action);
async function investigate(r){
  const directional=r.steps.filter(isDirection).length;
  const base={code:r.code,hash:r.hash,directional};
  if(!r.steps.some(t=>isDirection(t)&&axis(t.action)===0)||
     !r.steps.some(t=>isDirection(t)&&axis(t.action)===1))return {...base,cases:[],costs:null};
  const h=dispatcher(r.seed),lab=bench(h,r),cases=[];
  try{
    let state=await lab.prefix(0),learner,entry,screen;
    for(const [i,k]of r.steps.entries()){
      if(!learner||k.level!==r.steps[i-1]?.level){
        learner=new MotionPrefix();entry=undefined;screen=undefined;
      }
      assert.equal(state.level,k.level);
      if(learner.choice&&!entry){
        entry={level:k.level,choice:learner.choice,trials:[]};cases.push(entry);
      }
      const observing=learner.origins.size<2&&state.state==='NOT_FINISHED';
      if(observing)screen??=scan(state.frame);
      const plan=observing&&learner.plan(screen,state.availableActionIds);
      if(plan){
        const before=signature(state);
        assert.equal(before,lab.expected(i));
        const returns=[],{kind}=entry.choice;
        for(const action of directions){
          const b=await lab.call({action});
          const credit=b.levelsCompleted-state.levelsCompleted;
          const q=credit?null:unique(scan(b.frame),kind)?.p??null;
          const {state:restored,restoration}=await lab.restore(i,b,credit,false);
          assert.equal(signature(restored),before);
          returns.push({action,after:signature(b),credit,q,restoration});
        }
        const trial={...plan,before,index:i,returns};
        entry.trials.push({...trial,...grade(entry.choice,trial)});
      }
      const next=await lab.advance(i);
      if(plan){
        const used=entry.trials.at(-1).returns.find(t=>t.action===k.action);
        if(used)assert.equal(used.after,k.after);
      }
      if(observing&&!learner.choice&&state.level===next.level&&next.state==='NOT_FINISHED'){
        const after=scan(next.frame);
        learner.observe(screen,k.action,after,i+1);
        screen=after;
      }else screen=undefined;
      state=next;
    }
    assert.equal(state.levelsCompleted,r.won);
    return {...base,cases,costs:lab.costs};
  }finally{h.close()}
}
export function assess(entry){
  const {choice,trials}=entry;
  const {basis,origin,pairs,at:when,seen}=choice;
  const lattice=indexLattice([origin],...basis);
  assert(lattice&&lattice.area===choice.cellArea);
  assert.equal(pairs.length,2);
  assert.equal(new Set(pairs.map(x=>x.step)).size,2);
  for(const [j,m]of pairs.entries()){
    assert(m.step>=1&&m.step<=when&&directions.includes(m.action)&&axis(m.action)===j);
    assert.deepEqual(flip(m.action,vector(m.from,m.to)),basis[j]);
    assert.deepEqual(m.delta,basis[j]);
    assert(seen.includes(key(m.from)));
  }
  assert(!seen.includes(key(origin)));
  for(const t of trials){
    assert.deepEqual(t.address,lattice.locate(t.p)??null);
    assert.equal(t.fresh,!seen.includes(key(t.p)));
  }
  assert(trials.length<=2);
  assert.equal(new Set(trials.map(x=>key(x.p))).size,trials.length);
  const graded=trials.map(t=>{
    assert(t.index>=choice.at);
    const g=grade(choice,t);
    for(const k of ['records','counts','crossed','uniqueOrder'])assert.deepEqual(t[k],g[k]);
    return g;
  });
  const statuses=graded.flatMap(t=>t.records);
  const crossed=graded.filter(t=>t.crossed).length;
  const contradicted=statuses.includes('otherMovement')||trials.some(t=>t.address===null);
  const replicated=!contradicted&&crossed===2&&trials.some(t=>t.fresh);
  return {statuses,crossed,contradicted,replicated};
}
export function report(batch){
  const reference=read(evidence+'U199n-milestones.json');
  assert.deepEqual(batch.manifest,reference.manifest);
  const screen=new Map(read(evidence+'U198p-impact.json').rows.map(r=>[r.code,r]));
  assert.deepEqual(batch.rows.map(t=>[t.code,t.hash]),reference.rows.map(t=>[t.code,t.hash]));
  const rows=batch.rows.map(t=>{
    const tests=t.cases.map(assess);
    const statuses=tests.flatMap(q=>q.statuses);
    const rect=screen.get(t.code);
    const count=k=>statuses.filter(a=>a===k).length;
    const crossed=sum(tests,x=>x.crossed);
    const replicated=tests.filter(x=>x.replicated).length;
    const oriented=tests.filter((x,i)=>x.replicated&&t.cases[i].choice.cellArea>1).length;
    return {code:t.code,opening:rect.openingFit,rectangularScreens:rect.rectangular,
      directional:t.directional,proposed:tests.length,positions:statuses.length/4,
      predicted:count('predicted'),stationary:count('stationary'),boundary:count('boundary'),
      unreadable:count('unreadable'),otherMovement:count('otherMovement'),
      crossed,replicated,nonUnit:oriented,contradicted:tests.filter(x=>x.contradicted).length};
  });
  const list=fn=>rows.filter(fn).map(t=>t.code);
  const sums=Object.fromEntries(Object.keys(rows[0]).filter(k=>typeof rows[0][k]==='number').map(k=>[k,sum(rows,t=>t[k])]));
  const costs=batch.rows.map(t=>t.costs).filter(Boolean);
  const paid=Object.fromEntries(Object.keys(costs[0]).map(k=>[k,sum(costs,t=>t[k])]));
  const regular=list(t=>t.nonUnit>0);
  return {manifest:batch.manifest,hash:digest(batch),sums,paid,lists:{
    directional:list(t=>t.directional),proposed:list(t=>t.proposed),crossed:list(t=>t.crossed),
    replicated:list(t=>t.replicated),regular,
    noOpeningFrame:list(t=>t.nonUnit&&!t.opening),
    noRectangularScreen:list(t=>t.nonUnit&&!t.rectangularScreens),
    contradicted:list(t=>t.contradicted)},rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,folder]=process.argv.slice(2);
  assert(['--write','--replay','--check'].includes(op));
  const target=evidence+'U205a-motion',file=target+'.json.gz';
  let batch;
  if(op==='--check')batch=read(file);
  else{
    const {manifest,rows}=existsSync(folder+'/panel.json.gz')?read(folder+'/panel.json.gz'):read(folder).arms.at(-1);
    const reference=read(evidence+'U199n-milestones.json');
    assert.deepEqual(manifest,reference.manifest);
    const cases=[];
    for(const [i,r]of rows.entries()){
      const {code,hash}=reference.rows[i];
      assert.equal(code,r.code);assert.equal(hash,r.hash);
      check(r);
      for(const key of ['policy','view','source','fingerprint'])assert.equal(r[key],manifest[key]);
      const result=await investigate(r);
      cases.push(result);
      console.log(cases.length,r.code,result.cases.length,result.costs?.paid??0);
    }
    batch={manifest,rows:cases};
    if(op==='--replay')assert.equal(digest(batch),digest(read(file)));
  }
  const result=report(batch),table=csv(result);
  if(op==='--write'){
    save(file,batch);save(target+'.json',result);writeFileSync(target+'.csv',table);
  }else{
    assert.equal(digest(result),digest(read(target+'.json')));
    assert.equal(table,readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(result.sums,result.paid);
  for(const [k,list]of Object.entries(result.lists))console.log(k,list.length,list.join(' '));
}
