// All public branches from the authored reviews, including previously
// successful tests. No selection by the outcome of a new campaign.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync,readFileSync} from 'node:fs';
import {read,save,digest,sum,evidence,check} from './harness.mjs';
import {folder,games,checkPair,variant,hash} from './oracle-archive.mjs';
import {lessonSource} from './revision-priors.mjs';
import {shape,substantial,baseline} from './contrast-depth.mjs';
import {collapse} from './mechanism-results.mjs';
import {trialsFile,comparisons} from './mechanism-tests.mjs';
import {compile} from './visible-recovery.mjs';

const path=evidence+'U176c-material';
const early=read(baseline),extra=read(folder+'challenges.json'),tested=read(evidence+'U174-results.json.gz');
const later=read(trialsFile),observations=read(comparisons);
const newest=read(folder+'alternate-approaches.json'),revised=read(folder+'approach-revisions.json');
const adaptation=read(evidence+'U176c-recovery.json.gz');
const active=read(evidence+'U173p-results.json.gz').arms.at(-1);
const packet=x=>({path:x.path,frames:x.frames});
const key=(c,r)=>c+'/'+r;
const stable=(data,t)=>data.frames.slice(t.prior).map(x=>x[0]);
const choose=(codes,fn)=>Object.fromEntries(codes.map(c=>[c,fn(c)]));
const exactPath=t=>t.action===6?[t.point.x,t.point.y]:t.action;
const mixed=xs=>xs.some(t=>t.credit)?xs.every(t=>t.credit)?'positive':'mixed':xs.length?'negative':'none';

export function qualify(a,b,credit){
  const A=collapse(a),B=collapse(b);
  let common=0;
  while(common<Math.min(A.length,B.length)&&A[common]===B[common])common++;
  const distinct=common<Math.max(A.length,B.length);
  const truncated=common===B.length&&B.length<A.length;
  const known=new Set(A);
  const novel=new Set(B.slice(0,credit?-1:undefined).filter(x=>!known.has(x))).size;
  return {distinct,truncated,common,novel,material:distinct&&!truncated};
}

function verify(data,t,level){
  const {frames,path}=data;
  assert.equal(frames.length,path.length+1);
  assert.equal(path.length,t.prior+t.count);
  assert.equal(digest([path,frames]),t.trajectory);
  assert.equal(t.final,frames.at(-1)[0]);
  assert.equal(frames[0][2],0);
  assert.equal(frames[t.prior][2],level-1);
  assert.equal(frames.at(-1)[2],level-1+Number(t.credit));
  for(const [i,x]of path.entries()){
    const menu=frames[i][4];
    if(typeof x==='string')assert(['undo','reset'].includes(x));
    else assert(menu.includes(Array.isArray(x)?6:x));
  }
  return path.slice(t.prior);
}

function series(code,fresh){
  return [...lessonSource(code).materials,[extra.plans[code],tested.records[code]],
    [later.plans[code],observations.records[code]],[newest.plans[code],fresh[code]]];
}
function capture(dir){
  const data={},fresh=choose(Object.keys(newest.plans),code=>read(join(dir,'cx176c',code+'.json')));
  for(const code of Object.keys(games).sort()){
    for(const [wave,[design,source]]of series(code,fresh).entries()){
      if(!design||wave===2||wave===3)continue;
      const base=wave===4?'cx176c':'hist176w'+wave;
      if(wave!==4)assert.deepEqual(read(join(dir,base,code+'.json')),source);
      for(const row of source.rows){
        const name=code+'-'+row.probe;
        const pair=read(join(dir,base+'-private',name+'.json.gz'));
        for(const t of [pair.base,pair.other]){
          const id=t.trajectory,body=packet(t);
          assert.equal(digest([body.path,body.frames]),id);
          if(data[id])assert.deepEqual(packet(data[id]),body);
          else data[id]=body;
        }
        if(wave===4){
          const images=read(join(dir,'branches176c',name+'.gz'));
          for(const [index,t]of [pair.base,pair.other].entries()){
            const film=images[index],trace=data[t.trajectory];
            assert.deepEqual(film.steps,t.path.slice(t.prior));
            assert.deepEqual(film.frames.map(hash),stable(trace,t));
            if(row.result==='contradicts')trace.images=film.frames;
          }
        }
      }
    }
  }
  return {data,fresh};
}
export function evaluate({data,fresh}){
  assert.equal(newest.source,digest(observations));
  assert.equal(digest(compile(adaptation.rows)),digest(adaptation));
  assert.deepEqual(Object.keys(fresh),Object.keys(newest.plans));
  const probes=[],costs=[0,0,0,0,0],used=new Set(),missed=[],retrospective=[];
  for(const code of Object.keys(games).sort()){
    const prior=early.rows.filter(t=>t.code===code);
    const seen=new Set();
    for(const [wave,[plan,runs]]of series(code,fresh).entries()){
      if(!plan)continue;
      assert.equal(runs.code,code);
      assert.equal(runs.rows.length,plan.probes.length);
      const paid=new Set();
      for(const [i,p]of plan.probes.entries()){
        const {level,review}=p,r=runs.rows[i],id=key(code,i+1);
        const verdict=checkPair(r,p,i,id);
        assert(prior.some(x=>x.review===review));
        const a=r.reference,b=r.changed;
        const [base,other]=runs.traces?[runs.traces[i].base,runs.traces[i].other]:[a,b].map(t=>{
          used.add(t.trajectory);
          return data[t.trajectory];
        });
        if(!paid.has(a.trajectory)){costs[wave]+=a.count+a.prior;paid.add(a.trajectory)}
        costs[wave]+=b.count+b.prior;
        const control=verify(base,a,level),branch=verify(other,b,level);
        if(p.control)assert.deepEqual(control,p.control);
        const proposed=variant(control,p.edits),kind=shape(control,proposed);
        assert.deepEqual(branch,proposed.slice(0,branch.length));
        const n=r.prefix;
        assert.deepEqual(base.path.slice(0,n),other.path.slice(0,n));
        assert.deepEqual(base.frames.slice(0,n+1),other.frames.slice(0,n+1));
        assert.equal(digest(base.frames.slice(0,n+1)),r.common);
        const alt=digest([level,proposed]);
        if(wave===4){
          assert(!seen.has(alt));
          assert.equal(alt,p.changed);
          assert.equal(kind,p.kind);
          assert.equal(a.trajectory,observations.records[code].rows[p.basis-1].reference.trajectory);
          assert.equal(runs.seed,observations.records[code].seed);
          if(p.autonomous){
            const pilot=check(active.rows.find(q=>q.code===code));
            assert.equal(pilot.hash,p.autonomous);
            assert.equal(pilot.seed,runs.seed);
            assert(pilot.won>=level);
            assert.deepEqual(proposed,pilot.steps.filter(t=>t.level===level).map(exactPath));
            retrospective.push(id);
          }
          if(verdict!=='agrees'){
            missed.push(id);
            assert.deepEqual(base.images.map(hash),stable(base,a));
            assert.deepEqual(other.images.map(hash),stable(other,b));
          }
        }
        seen.add(alt);
        if(verdict==='unavailable')continue;
        const q=qualify(stable(base,a),stable(other,b),b.credit);
        probes.push({code,wave,probe:i+1,review,kind,level,credit:b.credit,verdict,...q});
      }
    }
  }
  assert.deepEqual([...used].sort(),Object.keys(data).sort());
  const original=probes.filter(t=>t.wave<3);
  assert.equal(original.length,early.report.authored);
  const reader=read(folder+'visible-recovery.json').origin;
  for(const x of adaptation.rows){
    if(x.correct===false)missed.push(key(x.mode,x.probe));
    if(x.mode!=='observe'||!x.applicable)continue;
    const t=observations.records[reader].traces[x.probe-1],a=t.base;
    const base=stable(a,a);
    const q=qualify(base,x.views.map(hash),x.credit);
    assert.equal(t.other.credit,false);
    assert.equal(x.views[x.first.step],adaptation.rows.find(z=>z.mode==='undo'&&z.probe===x.probe).views[x.first.step]);
    probes.push({code:reader,wave:5,probe:x.probe,review:x.review,level:x.level,
      kind:'feedback',credit:x.credit,verdict:x.correct?'agrees':'contradicts',...q});
  }
  assert.deepEqual(missed.sort(),Object.keys(revised).sort());
  for(const note of Object.values(revised))for(const k of ['observation','revision','test'])
    assert(note[k]?.length>=40);
  const summary=early.rows.map(({code,review,strict,law})=>{
    const trials=probes.filter(t=>t.code===code&&t.review===review);
    const comparable=trials.filter(t=>substantial(t)||t.kind==='feedback');
    assert.equal(mixed(comparable.filter(t=>t.wave<3)),strict);
    const changed=comparable.filter(t=>t.distinct);
    const material=changed.filter(t=>t.material);
    const choices=material.map(t=>[t.wave,t.probe,+t.credit].join('/'));
    const different=material.filter(t=>t.novel);
    return {code,review,law,strict,commands:mixed(comparable),visible:mixed(changed),
      material:mixed(material),novel:mixed(different),witnesses:choices.join(' ')};
  });
  const group=field=>Object.fromEntries(Object.entries(Object.groupBy(summary,t=>t[field])).map(([k,v])=>[k,v.length]));
  const byWave=Object.values(Object.groupBy(probes,t=>t.wave)).map(xs=>({wave:xs[0].wave,n:xs.length,
    credits:xs.filter(t=>t.credit).length,novel:xs.filter(t=>t.novel).length,
    correct:xs.filter(t=>t.verdict==='agrees').length}));
  const report={reviews:summary.length,costs,recovery:sum(adaptation.rows,t=>t.commandN),
    byWave,retrospective,strict:group('strict'),commands:group('commands'),visible:group('visible'),
    material:group('material'),novel:group('novel')};
  return {sources:[early,later,newest,adaptation,revised].map(digest),report,summary,probes,fresh,data};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir]=process.argv.slice(2);
  assert(['--write','--check','--inspect'].includes(mode));
  const file=path+'.json.gz',kept=mode==='--check'?read(file):null;
  const result=evaluate(dir?capture(dir):kept);
  const keys=Object.keys(result.summary[0]);
  const csv=[keys.join(','),...result.summary.map(t=>keys.map(k=>t[k]).join(','))].join('\n')+'\n';
  if(kept){
    assert.equal(digest(result),digest(kept));
    assert.equal(readFileSync(path+'.csv','utf8').replaceAll('\r\n','\n'),csv);
  }else if(mode==='--write'){
    save(file,result);
    writeFileSync(path+'.csv',csv);
  }
  console.log(result.report);
  console.log('Gaps',result.summary.filter(t=>t.material!=='mixed').map(t=>key(t.code,t.review)));
}
