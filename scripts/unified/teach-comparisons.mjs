// Candidate observations can play two different roles. The recorded
// point teaches selection. A change after another action tests descriptive
// power, even when that point was not chosen by the teacher.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {save,read,digest,evidence,sum} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {present} from './teach-permission.mjs';
import {priorFor} from './teach-relations.mjs';
import {locus,key} from '../../src/gsa/factors/scene.mjs';
import {predict,balanced,induce,features} from '../../src/gsa/factors/induction.mjs';
import {measure,vocabulary,check,changed as regionChange} from '../../src/gsa/factors/comparisons.mjs';

const location=(relative,small=false)=>evidence+'U102-'+(relative?(small?'normalized':'units'):(small?'contacts':'comparisons'))+'.json.gz';
const name=(folder,c,n,relative)=>join(folder,relative?'consistency':'dimensions',c+'-'+n+'.json.gz');
export function observations(folder,m,scale=0,relative=true){
  const sources=['precedence','repeat'].map(k=>readProbes(folder,m,k));
  const {events}=sources[0].source,view=present(scale),rows=[];
  const swaps=sources.map(t=>new Map(t.rows.map(r=>[r.index,r])));
  for(const [i,x]of events.entries()){
    if(x.d!==6)continue;
    const frame=view.parse(x.frame,x.w);
    const {u,parts}=measure(frame,!relative);
    const target=locus(frame,view.control(x).p),items=frame.objects;
    const addressed=items.indexOf(target);
    const checks=[],seen=new Set();
    function readEffect(j,credit,raster){
      const step=events[j];
      if(credit||step.d!==6)return;
      const p=view.control(step).p;
      if(seen.has(key(p)))return;
      seen.add(key(p));
      const t=locus(frame,p);
      if(!t)return;
      const n=view.parse(raster,x.w);
      const changed=regionChange(t,n);
      assert.equal(typeof changed,'boolean');
      const remote=items.some(other=>other!==t&&other.mask.some(([u,v])=>n.rows[other.y+v][other.x+u]!==other.color));
      checks.push({j,subject:items.indexOf(t),changed,remote});
    }
    readEffect(i,x.credit,events[i+1]?.frame);
    for(const [k,a] of swaps.entries()){
      const alt=a.get(i);
      if(alt)readEffect(candidate(events,i,k?'repeat':'precedence'),alt.credit,alt.frame);
    }
    const reference=items.map(t=>view.witness(frame,t));
    rows.push({i,addressed,reference,checks,credit:x.credit,parts,...relative&&{u}});
  }
  return {hash:m.hash,scale,controls:sources.map(x=>x.proof),rows,proof:digest(rows)};
}
export function extract(folder,scale,relative=true){
  const entries=[];
  for(const m of mentors){
    const file=name(folder,m.code,scale,relative);
    const rec=existsSync(file)?read(file):observations(folder,m,scale,relative);
    assert.equal(rec.hash,m.hash);
    assert.equal(rec.scale,scale);
    assert.equal(rec.proof,digest(rec.rows));
    if(!existsSync(file))save(file,rec);
    entries.push([m.code,rec]);
  }
  return Object.fromEntries(entries);
}
function paired(rows,index,which){
  if(which==='address'){
    const marks=rows.filter(r=>r.addressed>=0&&r.parts.length>=2);
    return balanced(marks.map(t=>({yes:[t.parts[t.addressed][index]],no:t.parts.filter((_,i)=>i!==t.addressed).map(t=>t[index])})));
  }
  const list=rows.flatMap(t=>t.checks.map(x=>[t.parts[x.subject][index],x[which]]));
  return list.map(([mask,v])=>({mask,pos:Number(v)/list.length,neg:Number(!v)/list.length}));
}
export function score(models,priors,rows){
  const tally={n:0,objects:0,random:0,base:0,structure:0,blend:0,
    improvement:0,decline:0,auc0:0,auc1:0,auc2:0,active:0};
  const outcomes=()=>({n:0,positive:0,baseline:0,structural:0,mixed:0,loss0:0,loss1:0,loss2:0});
  const effects=Object.fromEntries(['changed','remote'].map(k=>[k,{chosen:outcomes(),alternative:outcomes()}]));
  const ordered=[];
  for(const row of rows){
    const {parts,addressed:i}=row;
    if(i>=0&&parts.length>1){
      const scores=parts.map(([x,y])=>{
        const a=predict(priors.addressed,x),b=predict(models.address,y,undefined,vocabulary);
        return [a,b,(a+b)/2];
      });
      const hit=[],ranks=[];
      for(let j=0;j<3;j++){
        const top=Math.max(...scores.map(z=>z[j]));
        const v=scores[i][j];
        hit.push(v<top?0:1/scores.filter(z=>z[j]===top).length);
        ranks.push((sum(scores,z=>z[j]<v?1:z[j]===v?.5:0)-.5)/(scores.length-1));
      }
      tally.n++;tally.objects+=parts.length;tally.random+=1/parts.length;
      tally.base+=hit[0];tally.structure+=hit[1];tally.blend+=hit[2];
      tally.improvement+=+(hit[2]>hit[0]);tally.decline+=+(hit[2]<hit[0]);
      tally.auc0+=ranks[0];tally.auc1+=ranks[1];tally.auc2+=ranks[2];
      tally.active+=Number(scores.some(z=>z[1]!==scores[0][1]));
      ordered.push([row.i,...hit,...ranks]);
    }
    for(const q of row.checks)for(const k of ['changed','remote']){
      const e=effects[k][q.j===row.i?'chosen':'alternative'];
      const [x,y]=parts[q.subject];
      const a=predict(models[k].base,x),b=predict(models[k].structural,y,undefined,vocabulary),mix=(a+b)/2;
      const v=q[k];
      e.n++;e.positive+=+v;
      e.baseline+=Number((a>.5)===v);e.structural+=Number((b>.5)===v);e.mixed+=Number((mix>.5)===v);
      e.loss0+=(a-Number(v))**2;e.loss1+=(b-Number(v))**2;e.loss2+=(mix-Number(v))**2;
    }
  }
  return {tally,effects,ordered};
}
export function train(records,parameters={}){
  const samples={};
  for(const [k,r]of Object.entries(records)){
    samples[k]=Object.fromEntries(['address','changed','remote'].map(t=>[t,[0,1].map(n=>paired(r.rows,n,t))]));
  }
  return read(evidence+'U83-analogy.json.gz').folds.map(({test,donors})=>{
    assert(donors.every(t=>!test.includes(t)));
    function fit(t,k){
      return induce(donors.map(c=>samples[c][t][k]).filter(t=>t.length),{vocabulary:k?vocabulary:features,...parameters});
    }
    const models={address:fit('address',1)};
    for(const k of ['changed','remote'])models[k]={base:fit(k,0),structural:fit(k,1)};
    const scores={};
    for(const t of test)if(records[t])scores[t]=score(models,priorFor(t),records[t].rows);
    return {donors,test,models,hash:digest(models),scores};
  });
}
export function overview(folds){
  const all=Object.values(Object.assign({},...folds.map(f=>f.scores))).filter(t=>t.tally.n);
  const reduce=rows=>Object.fromEntries(Object.keys(rows[0]).map(k=>[k,Number(sum(rows,t=>t[k]).toFixed(4))]));
  const total=reduce(all.map(t=>t.tally));
  const effects=Object.fromEntries(['changed','remote'].map(k=>[k,Object.fromEntries(['chosen','alternative'].map(which=>[which,reduce(all.map(t=>t.effects[k][which]))]))]));
  return {total,effects,worlds:all.length,better:all.filter(x=>x.tally.base<x.tally.blend).length,worse:all.filter(x=>x.tally.base>x.tally.blend).length};
}
// Compare only different visible components. If two actions on the same
// component disagree about its effect, its label is missing in this pair.
export function pairs(rows,models,key='changed'){
  const counts={n:0,raw:0,structure:0,combined:0},witnesses=[];
  for(const t of rows){
    const answers=new Map();
    for(const q of t.checks){
      const label=Number(q[key]);
      if(!answers.has(q.subject))answers.set(q.subject,label);
      else if(answers.get(q.subject)!==label)answers.set(q.subject,null);
    }
    const score=i=>{
      const [a,b]=t.parts[i];
      const raw=predict(models.base,a);
      const structure=predict(models.structural,b,undefined,vocabulary);
      return {raw,structure,combined:(raw+structure)/2};
    };
    for(const [i,v]of answers)if(v===1)for(const [j,w]of answers)if(w===0){
      const yes=score(i),no=score(j);
      witnesses.push({i:t.i,yes:i,no:j});
      for(const k of Object.keys(yes))counts[k]+=yes[k]>no[k]?1:yes[k]===no[k]?.5:0;
      counts.n++;
    }
  }
  return {...counts,hash:digest(witnesses)};
}
function compare(records,folds){
  const tables={},report=[];
  for(const f of folds){
    const {donors,test,models}=f;
    const scores={};
    for(const code of test)if(records[code]){
      const rows=records[code].rows;
      scores[code]=score(models,priorFor(code),rows);
      tables[code]=Object.fromEntries(['changed','remote'].map(k=>[k,pairs(rows,models[k],k)]));
    }
    report.push({test,donors,scores});
  }
  const details={};
  for(const name of ['changed','remote']){
    const vals=Object.values(tables).map(x=>x[name]).filter(t=>t.n);
    const n=sum(vals,t=>t.n),worlds=vals.length;
    const overall=Object.fromEntries(['raw','structure','combined'].map(k=>[k,
      [sum(vals,t=>t[k]),Number((sum(vals,t=>t[k]/t.n)/worlds).toFixed(6))]]));
    details[name]={n,worlds,overall,better:vals.filter(t=>t.combined>t.raw).length,worse:vals.filter(t=>t.combined<t.raw).length};
  }
  return {address:overview(report),effects:details,tables};
}
export function compact(records){
  return Object.fromEntries(Object.entries(records).map(([code,r])=>{
    const rows=r.rows.map(({reference,...t})=>t);
    return [code,{hash:r.hash,controls:r.controls,rows,proof:digest(rows)}];
  }));
}
function align(native,other){
  return Object.fromEntries(mentors.map(({code})=>[code,native[code].rows.map((r,j)=>{
    const s=other[code].rows[j],positions=new Map(s.reference.map((v,i)=>[v,i]));
    assert.equal(positions.size,s.reference.length);
    return r.reference.map(item=>positions.get(item)??-1);
  })]));
}
function transform(native,other,order){
  let points=0,sets=0,missing=0,changed=0,legacy=0;
  for(const {code} of mentors){
    const a=native[code].rows,b=other[code].rows;
    assert.equal(a.length,b.length);
    assert.equal(a.length,order[code].length);
    for(const [j,r]of a.entries()){
      const s=b[j],index=order[code][j];
      assert.equal(r.i,s.i);
      assert.equal(r.credit,s.credit);
      assert.equal(index.length,r.parts.length);
      assert.equal(index.length,s.parts.length);
      assert.equal(new Set(index).size,index.length);
      assert.equal(index[r.addressed]??-1,s.addressed);
      assert.deepEqual(r.checks.map(q=>({...q,subject:index[q.subject]})),s.checks);
      sets++;
      for(const [i,k]of index.entries()){
        points++;
        if(k<0){missing++;continue}
        assert(Number.isInteger(k)&&k<s.parts.length);
        legacy+=+(r.parts[i][0]!==s.parts[k][0]);
        changed+=+(r.parts[i][1]!==s.parts[k][1]);
      }
    }
  }
  return {points,sets,missing,changed,legacy};
}
export function compile(views){
  const data=views.map(compact);
  const folds=train(data[0]).map(({scores,...r})=>r);
  const orders=views.slice(1).map(other=>align(views[0],other));
  return {data,folds,orders,training:digest(folds),summary:data.map(t=>compare(t,folds)),
    transformed:orders.map((t,i)=>transform(data[0],data[i+1],t))};
}
export function checkResults(study){
  const {data,folds,summary,training}=study;
  assert.equal(data.length,3);
  assert.equal(study.orders.length,2);
  assert.deepEqual(study.orders.map((t,i)=>transform(data[0],data[i+1],t)),study.transformed);
  for(const [i,r]of data.entries()){
    for(const t of mentors){
      const v=r[t.code];
      assert.equal(v.hash,t.hash);
      assert.equal(digest(v.rows),v.proof);
      for(const a of v.rows){
        assert.equal(t.steps[a.i].action,6);
        assert(a.addressed>=-1&&a.addressed<a.parts.length);
        for(const c of a.checks)assert(c.subject>=0&&c.subject<a.parts.length);
      }
    }
    assert.deepEqual(compare(r,folds),summary[i]);
  }
  assert.equal(digest(folds),training);
  assert.deepEqual(train(data[0]).map(({scores,...r})=>r),folds);
  return study;
}

export function lesson(folds){
  return {folds:folds.map(({test,donors,models:m})=>{
    const models=check(m.changed);
    return {test,donors,models,hash:digest(models)};
  })};
}
const available=new Map();
export function contactFor(code,absolute=false){
  const file=location(!absolute,true);
  if(!available.has(file))available.set(file,read(file));
  const folds=available.get(file).folds.filter(t=>t.test.includes(code));
  assert.equal(folds.length,1);
  const [f]=folds;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return check(f.models);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2),show=dir==='--show';
  assert(dir,'provide the training directory or --show');
  for(const relative of [false,true]){
    const out=location(relative),small=location(relative,true);
    const study=checkResults(show?read(out):compile([0,1,2].map(scale=>extract(dir,scale,relative))));
    if(!show){save(out,study);save(small,lesson(study.folds))}
    assert.deepEqual(read(small),lesson(study.folds));
    console.log('matched',relative?'relative':'absolute',study.transformed);
    console.log(study.summary[0].address.total,JSON.stringify(study.summary[0].effects));
  }
}
