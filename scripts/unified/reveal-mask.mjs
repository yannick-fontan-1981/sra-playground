// Public intervention at the earliest independently proposed occasion.
// The investigator receives only observations already seen, plus the
// current public view and the available action identifiers.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {read,save,evidence,digest,sum,game} from './harness.mjs';
import {runPath} from './branch-tests.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {MaskInquiry,facets,conditionName} from '../../src/gsa/factors/mask-inquiry.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const send=c=>({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});
const word=ops=>ops.map(opKey).join(' ');
const ordinary=t=>Number.isInteger(t.action)&&t.action>0&&t.action<7;
const available=s=>[...s.availableActionIds];

export function propose(data,limits){
  const m=new MaskInquiry(limits);
  const requests=[],asked=new Set(),kinds=new Set(),seen=new Set();
  let last,earlier,level=1;
  for(const [i,t]of data.entries()){
    if(earlier?.credit){asked.clear();kinds.clear();seen.clear();level++}
    if(kinds.size<limits.perLevel){
      const state=facets(scan(t.view)),key=digest(t.view);
      if(earlier)m.observe(last,cmd(earlier),!earlier.credit&&ordinary(earlier)?state:undefined);
      const choices=m.ask(state,t.menu,asked);
      for(const mode of ['strong','weak']){
        const q=choices[mode];
        if(!q||kinds.has(mode)||asked.has(conditionName(q)))continue;
        assert.equal(state.has(q.x),q.u);assert.equal(state.has(q.g),q.mask);
        assert.equal(new Set([q.a,q.b,q.c].map(opKey)).size,3);
        requests.push({i,level,mode,q,repeat:seen.has(key),key,menu:t.menu});
        asked.add(conditionName(q));kinds.add(mode);break;
      }
      seen.add(key);last=state;
    }
    earlier=t;
  }
  return requests;
}
export function observation(frame,question){
  const f=facets(scan(frame)),{x,g,u,mask}=question;
  return {held:f.has(x)===u,masked:f.has(g)===mask};
}
export function inspect(r){
  const out={};
  for(const [name,t]of Object.entries(r.branches)){
    const last=t.history.at(-1);
    out[name]={done:t.history.length===name.length,credit:last.credited,
      start:t.history[0].effect,end:t.history.length===name.length?last.effect:undefined};
  }
  const {a,ba,ca,ab,bb}=out;
  const exposed=t=>t?.held&&!t.masked;
  const shielded=t=>t?.held&&t.masked;
  const changed=t=>!!t&&!t.held;
  const setup=!!exposed(ba.start),preserved=!!shielded(ca.start);
  const reference=!!a.end?.held;
  const answered=!!(reference&&setup&&ba.end);
  const loss=answered&&changed(ba.end);
  const contrast=!!(loss&&preserved&&ca.end?.held);
  const repeated=!!(contrast&&bb.end?.held);
  const ordered=!!(repeated&&ab.end?.held);
  const credit=!!(ba.done&&ba.credit&&!a.credit);
  const specific=!!(credit&&!ca.credit&&!ab.credit&&!bb.credit);
  return {setup,preserved,reference,answered,loss,contrast,repeated,ordered,
    matched:!!(setup&&preserved&&ca.end?.held&&answered),credit,specific,
    alternative:!!(preserved&&ca.end&&changed(ca.end)),opposite:!!(ordered&&exposed(ab.end)),
    gained:!!(ba.credit&&!ba.done),controlGain:ca.credit,ordinary:!!a.end,
    lost:!!(a.credit&&!ba.credit),available:ba.done,prolonged:!!(ba.end?.masked===false&&loss)};
}
export async function trial(info,t,readState=observation){
  const {q}=t;
  assert.equal(digest(info.state.frame),t.key);
  assert.deepEqual(available(info.state),t.menu);
  const branches={};
  for(const name of ['a','ba','ca','ab','bb']){
    const ops=[...name].map(k=>q[k]);
    assert(ops.every(c=>t.menu.includes(c.d)));
    const result=await info.branch(ops.map(send),(s,credit,count)=>
      credit||s.state!=='NOT_FINISHED'?null:readState(s.frame,q,ops.slice(0,count+1)),
    (_,n,s)=>s.state!=='NOT_FINISHED'||n<ops.length&&!available(s).includes(ops[n].d));
    assert.equal(result.restored,result.history[0].before);
    branches[name]={id:word(ops),...result};
  }
  for(const [a,b]of [['ba','bb'],['a','ab']]){
    const first=k=>branches[k].history[0];
    assert.equal(first(a).after,first(b).after);
    assert.equal(first(a).film,first(b).film);
  }
  return {branches};
}
export async function validate(row,requests,readState){
  const tasks=new Map();
  for(const t of requests){
    assert.equal(t.level,row.steps[t.i].level);
    const used=row.steps.slice(0,t.i).filter(r=>r.level===t.level).length;
    if(used+2<=game.get(row.code).budgets[t.level-1])tasks.set(t.i,t);
  }
  if(!tasks.size)return {cases:[],costs:{paid:0,repeated:0,undo:0,reset:0,rebuild:0,attempted:0}};
  const result=await runPath(row,row.steps,info=>{
    const t=tasks.get(info.i);
    if(t)return trial(info,t,readState);
  });
  assert.equal(result.cases.length,tasks.size);
  return result;
}
export function payments(rows,list){
  const costs=Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]));
  const reference=sum(rows,t=>list.find(g=>g.code===t.code).cases.length?t.steps.length:0);
  const paid=sum(list,g=>sum(g.cases,t=>sum(Object.values(t.branches),z=>z.history.length)));
  assert.equal(costs.paid,costs.attempted+costs.repeated+paid+reference);
  return {costs,reference,paid};
}
export function summarize(rows,list,{costs,reference,paid}=payments(rows,list)){
  const required=list.flatMap(t=>t.requests);
  const all=list.flatMap(g=>g.cases.map(t=>{
    const q=g.requests.find(q=>q.i===t.i);
    return {...q,code:g.code,seen:inspect(t)};
  }));
  const count=a=>{
    const fields=Object.keys(all[0]?.seen??{});
    const unique=f=>new Set(a.filter(f).map(t=>t.code)).size;
    return {trials:a.length,universes:unique(()=>true),
      ...Object.fromEntries(fields.map(k=>[k,a.filter(t=>t.seen[k]).length])),
      universesWithSetup:unique(t=>t.seen.setup),universesWithLoss:unique(t=>t.seen.loss),
      universesWithOrder:unique(t=>t.seen.ordered)};
  };
  const arms={strong:t=>t.mode==='strong',weak:t=>t.mode==='weak',
    independent:t=>!t.repeat,nonspatial:t=>!t.q.spatial,stable:t=>t.q.stable.keeps>0,
    opening:t=>t.level===1,first:t=>t.mode==='strong'&&!t.repeat&&!t.q.spatial};
  return {costs,reference,paid,asked:required.length,unaffordable:required.length-all.length,
    all:count(all),...Object.fromEntries(Object.entries(arms).map(([k,f])=>[k,count(all.filter(f))]))};
}
export async function main(input,events,out,part,count,methods={}){
  const tag=methods.tag??'U475';
  const {rows}=admitted(input),config=read(evidence+tag+'a-protocol.json');
  const protocol=digest(config),list=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const requests=(methods.propose??propose)(data.examples,config.limits);
      const proof=digest(requests);
      const result=await validate(row,requests,methods.reading);
      save(path,{protocol,code,hash:row.hash,proof,requests,...result});
    }
    const r=read(path);
    assert.equal(r.protocol,protocol);assert.equal(r.code,code);assert.equal(r.hash,row.hash);
    assert.equal(digest(r.requests),r.proof);
    list.push(r);console.log(j,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),...(methods.summarize??summarize)(rows,list,payments(rows,list))};
    save(evidence+tag+'b-interventions.json.gz',{summary,list});
    save(evidence+tag+'b-interventions.json',summary);
    for(const k of Object.keys(summary))if(typeof summary[k]==='object')console.log(k,JSON.stringify(summary[k]));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await main(input,events,out,Number(i),Number(n));
}
