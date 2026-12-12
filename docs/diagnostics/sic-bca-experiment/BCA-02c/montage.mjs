// Test bench only. A copy supplies a public history and a terminal test.
// All scenario parameters, interventions and scoring remain outside observer.mjs.
import assert from 'node:assert/strict';
import {build} from '../BCA-02b/scenes.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {observer} from './observateur.mjs';

export const layouts=[true,false].flatMap(page=>['rim','inset'].map(cue=>({page,cue})));
const same=(a,b)=>String(a)===String(b);
export const point=c=>c.split(',').map(Number);
const navigation=[0,0]; // supplied transition, as in 02b
export const back=()=>({xy:navigation,kind:'return'});
export const open=()=>({xy:navigation,kind:'open'});
export const read=index=>({index,kind:'read'});

function stamp(from,to,[x,y],[u,v],w,h) {
  for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++) to[v+j][u+i]=from[y+j][x+i];
}
export function fixture(options={}) {
  const {request=0,early=false,gate='both',fault,subset=false,values=[0,1]}=options;
  const g=build({...options,fault:fault==='framed'?'mark':fault});
  if(fault==='framed') {
    // Exact intervention from 02b/revisions. The sensor never receives
    // the labels of the following pixels.
    const p=g.reads[0].after;
    for(let y=28;y<=34;y++)for(let x=34;x<=46;x++)if(p[y][x]===1)p[y][x]=14;
  }
  if(early) {
    const header=build({request}).final;
    const insert=rows=>stamp(header,rows,[31,12],[31,9],3,3);
    insert(g.initial);
    if(options.page===false) for(const r of g.reads) insert(r.after);
  }
  if(subset) {
    assert.notEqual(values[0],values[1]);
    const alt=g.choices.find(p=>!same(p,g.answer));
    stamp(build({fault:'unrelated'}).final,g.final,alt,alt,6,6);
  }
  return {...g,request,gate};
}

// The fixture controls which histories are possible. Its navigation token
// is provided by the bench, never proposed or discovered by the observer.
export function replay(g,path) {
  let mode='board',rows=g.initial;
  const visits=new Set(),o=observer(rows),trace=[],publicHistory=[id(rows)];
  for(const op of path) {
    const r=op.kind==='read'?g.reads[op.index]:null;
    const xy=r?r.xy:op.xy;
    const pre=o.before(),prediction=o.sent(xy);
    assert.equal(pre.frame,id(rows));
    const before=JSON.stringify([pre,prediction]);
    if(r) {
      assert.equal(mode,'board');
      visits.add(r.source);
      mode='receipt';
      rows=r.after;
    } else if(op.kind==='return') {
      assert.equal(mode,'receipt');
      mode='board';
      rows=g.initial;
    } else {
      assert.equal(mode,'board');
      assert.equal(op.kind,'open');
      const unlocked=g.gate==='one'?visits.size>0:visits.size===g.sources.length;
      if(unlocked) { mode='choices'; rows=g.final; }
    }
    const outcome=o.returned(rows);
    assert.equal(JSON.stringify([pre,prediction]),before);
    assert.equal(outcome.after,id(rows));
    publicHistory.push(xy,outcome.after);
    trace.push({pre,xy,forecast:prediction,outcome});
  }
  const plan=o.before();
  assert.equal(plan.frame,id(rows));
  return {observer:o,trace,plan,mode,history:id(publicHistory)};
}
export const one=i=>[read(i),back()];
export const both=[...one(0),...one(1),open()];

// Terminal point evaluator on an isolated copy of the open bank.
// This is a stipulated test result. No game credit is generated.
export function terminal(g,run,control,correct=g.answer) {
  assert.equal(run.mode,'choices');
  assert.equal(run.plan.frame,id(g.final));
  if(!control) return 'abstain';
  const [x,y]=point(control);
  const hits=g.choices.filter(([u,v])=>Math.abs(x-u)<=6 && Math.abs(y-v)<=6);
  if(hits.length!==1) return 'inert';
  return same(hits[0],correct)?'right':'wrong';
}
export function scored(g,run,correct=g.answer) {
  const keys=['raw','focus','withoutTarget','withoutOthers','withoutComparison'];
  const a=run.plan.answer;
  const results=Object.fromEntries(keys.map(k=>[k,terminal(g,run,a[k],correct)]));
  assert.equal(results.withoutTarget,'abstain');
  assert.equal(results.withoutComparison,'abstain');
  assert.equal(a.withoutOthers,a.focus);
  return results;
}
