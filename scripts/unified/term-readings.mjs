// Examiner only. Rebuild every projected sign from public pixels.
// Use a matrix rotation and read the stated segmentation without the
// inference routine, its actuator or a call to the policy.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {openCode} from './discovery-roster.mjs';
import {read,save,digest} from './harness.mjs';
import {replay} from './replay.mjs';
import {observeMarks} from '../../src/gsa/knowledge/common/symbol-observations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {asset} from './term-verdict.mjs';

export const address='docs/unified/evidence/U814b-readings.json.gz';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function rotated(m){
  return m[0].map((_,i)=>m.map(t=>t[i]).reverse());
}
export function normalize({patch:{a,b,tokens}},width){
  assert([1,4,8].includes(width));
  const values=[];
  let m=Array.from({length:b},(_,i)=>tokens.slice(i*a,(i+1)*a));
  for(let i=0;i<width;i++){
    if(i===4)m=m.map(t=>t.toReversed());
    values.push(m[0].length+'x'+m.length+'/'+m.flat().join(','));
    m=rotated(m);
  }
  return values.sort()[0];
}
function decode(b,width){
  const {report:r}=observeMarks(scan(b.frame),b.availableActionIds,{assess:()=>true});
  if(!r?.focus)return;
  const forms=r.forms.map(t=>normalize(t,width));
  const words=r.words.map(t=>t.symbols.map(i=>forms[i]));
  return {r,words};
}
export function derive(r,values,trace){
  const bound=new Set(r.links.flat());
  const free=values.flatMap((_,i)=>bound.has(i)?[]:[i]);
  if(free.length!==2||!trace?.length)return false;
  if(free[0]===r.focus.word)free.reverse();
  const [a,b]=free;
  let term=values[a],kind=r.words[a].kind;
  for(const parts of trace){
    const out=[];
    let cursor=0,next;
    for(const {edge:[i,j],input,output}of parts){
      if(input!==cursor||output!==out.length)return false;
      if(!r.links.some(([u,v])=>u===i&&v===j||u===j&&v===i))return false;
      if(kind!==r.words[i].kind||next!=null&&next!==r.words[j].kind)return false;
      if(!same(values[i],term.slice(cursor,cursor+values[i].length)))return false;
      cursor+=values[i].length;
      next=r.words[j].kind;
      out.push(...values[j]);
    }
    if(cursor!==term.length)return false;
    term=out;kind=next;
  }
  return r.words[b].kind===kind&&same(term,values[b]);
}
export async function inspect(r){
  const source=openCode(r.code);
  assert.equal(source.rights,'development-native');
  assert.equal(r.view,'native');
  const changes=[],proofs=[];
  const stat={steps:0,focus:0,changeOnly:0,exact:0,terminal:0,unpredicted:0,
    derived:0,incompatible:0,other:0,rejected:0};
  const replayed=await replay(r,(b,a,i,s)=>{
    const {proof:p,review}=r.events[i];
    if(!p.project?.constraint?.startsWith('term-'))return;
    const t=p.attempts.find(t=>t.terms).terms;
    const f=p.forecasts.find(t=>t.change==='move-focus'||t.predictions&&t.width);
    const feedback=review.reads.find(t=>t.relation==='expression');
    const {r:x,words}=decode(b,t.width),at=x.focus;
    assert.deepEqual(at,t.carriers[t.holder]);
    assert.equal(s.action,p.command.d);
    const selection=x=>at.affected.map(k=>x[at.word][k]);
    const moves=f.change==='move-focus';
    const credit=a.levelsCompleted>b.levelsCompleted;
    assert.equal(credit,review.credit);
    stat.steps++;
    if(!moves)assert.deepEqual(f.before,selection(words));
    if(credit){
      if(f.change!=='credit'){stat.unpredicted++;return}
      assert(!f.partial&&!feedback.actual);
      stat.terminal++;
      // This is a logical check on the state forecast before a credit.
      // The host has not supplied an image of that state.
      const expected=structuredClone(words);
      for(const [j,k]of at.affected.entries())expected[at.word][k]=f.predictions[j];
      const valid=derive(x,expected,t.trace);
      if(valid)stat.derived++;
      else stat.incompatible++;
      proofs.push({at:i+1,valid,depth:t.trace?.length,result:digest(expected),path:digest(t.trace)});
      return;
    }
    const actual=decode(a,t.width);
    if(!actual){assert(feedback.status!=='confirmed');stat.other++;return}
    const focus=actual.r.focus;
    const different=[];
    for(const [j,u]of actual.words.entries())for(const [k,v]of u.entries())
      if(v!==words[j]?.[k])different.push([j,k]);
    if(feedback.status!=='confirmed'){stat.rejected++;return}
    if(moves){
      assert(!different.length);
      assert.deepEqual(focus,t.carriers[f.position]);
      stat.focus++;
    }else{
      assert.deepEqual(focus,at);
      assert(different.length&&different.every(([j,k])=>j===at.word&&at.affected.includes(k)));
      const selected=selection(actual.words);
      assert.deepEqual(feedback.actual,selected);
      assert(f.predictions.every((v,k)=>v==null||v===selected[k]));
      if(f.partial)stat.changeOnly++;
      else stat.exact++;
    }
    changes.push([i+1,digest([words,actual.words]),f.change,focus,different]);
  });
  assert.equal(replayed.hash,r.hash);
  assert.equal(stat.steps,stat.focus+stat.exact+stat.changeOnly+stat.terminal+stat.unpredicted+stat.other+stat.rejected);
  return {hash:r.hash,stat,checks:digest(changes),proofs};
}
export async function audit(batch){
  const trials={};
  for(const {arm,result:r}of batch.items){
    if(!r.events.some(e=>e.review&&e.proof.project?.constraint?.startsWith('term-')))continue;
    const out=await inspect(r);
    assert.equal(out.stat.steps,batch.report.trials[arm][r.code].rows.filter(t=>t.d).length);
    (trials[arm]??={})[r.code]=out;
  }
  return trials;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const trials=await audit(read(asset));
  const out=process.argv[2]??address;
  if(process.argv[2]){assert(!existsSync(out));save(out,trials)}
  assert.deepEqual(trials,read(out));
  for(const [key,values]of Object.entries(trials))
    for(const [code,t]of Object.entries(values))console.log(key,code,JSON.stringify(t.stat));
}