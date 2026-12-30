// Public-prefix interventions on the initial admissions only. A level
// boundary cannot certify which visible intermediate effect occurred.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {queryKey} from './achievement-study.mjs';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {scan,unit,move,at,key} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const input=({d,p})=>({action:d,...p&&{point:{x:p[0],y:p[1]}}});
const act=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const classOf=(s,d)=>s.objects.filter(t=>t[d.predicate]===d.value);
const overlap=(a,b)=>a.x<=b.r&&a.r>=b.x&&a.y<=b.s&&a.s>=b.y;
export function resultOf(s,n,d){
  const items=classOf(s,d);
  const first=items.find(t=>t.signature===d.recipient);
  assert(first);assert.equal(items.length,d.remaining);
  if(!n)return {label:'unavailable'};
  const remaining=classOf(n,d),same=new Set(remaining.map(t=>t.signature));
  const vanished=!same.has(d.recipient),stable=items.every(t=>t===first||same.has(t.signature));
  const covered=vanished&&d.interpretation.mode==='entry'&&
    (n.kinds.get(d.interpretation.carrier)??[]).some(q=>overlap(q,first));
  const label=covered?'obscured':vanished&&stable&&remaining.length+1===items.length?'localized':
    vanished?'different':'retained';
  return {label,remaining:remaining.length,stable,vanished};
}
export function control(s,menu,target,d,steps,index){
  if(move(target.d)){
    const u=unit[target.d];
    const reverse=menu.find(v=>move(v)&&key(unit[v])===key(u.map(x=>-x)));
    if(reverse)return {kind:'opposite',command:{d:reverse}};
    const other=menu.find(v=>move(v)&&v!==target.d);
    return other&&{kind:'other',command:{d:other}};
  }
  const peer=classOf(s,d).find(t=>t.signature!==d.recipient);
  if(peer){
    const p=at(peer.p,d.interpretation.offset);
    if(s.label(p)&&key(target.p)!==key(p))return {kind:'equivalent',command:{d:6,p}};
  }
  for(let i=index-1;i>=0&&steps[i].level===steps[index].level;i--){
    const t=steps[i];
    if(!t.point||!Number.isInteger(t.action))continue;
    const command=act(t);
    if(opKey(command)!==opKey(target)&&s.label(command.p))return {kind:'earlier',command};
  }
}

export async function compare(base,proposal){
  const origin=read(proposal),panel=admitted(base),proof=[],items=[],costs={};
  assert.equal(origin.signature,digest(origin.requests));
  for(const row of panel.rows){
    const {code,hash}=row;
    assert.equal(hash,origin.runs.find(x=>x.code===code).hash);
    const queue=origin.requests.filter(t=>t.code===code);
    if(!queue.length)continue;
    const h=dispatcher(row.seed),b=bench(h,row);
    try{
      let before=await b.prefix(0);
      for(const [index,step]of row.steps.entries()){
        const here=queue.filter(t=>t.index===index);
        if(here.length){
          const s=scan(before.frame),menu=before.availableActionIds,first=!index||row.steps[index-1].level!==step.level;
          const results=new Map();
          async function test(c){
            const id=opKey(c);
            if(results.has(id))return results.get(id);
            assert(menu.includes(c.d));
            assert.equal(b.expected(index),signature(before));
            const out=await b.call(input(c));
            const credit=out.levelsCompleted>before.levelsCompleted;
            const changed=signature(before)!==signature(out);
            const reply={id,after:signature(out),credit,changed,
              scene:!credit&&out.state==='NOT_FINISHED'?scan(out.frame):undefined};
            if(id===opKey(act(step)))assert.equal(reply.after,step.after);
            const restored=await b.restore(index,out,credit,first);
            before=restored.state;
            assert.equal(b.expected(index),signature(before));
            reply.restored=restored.restoration;results.set(id,reply);return reply;
          }
          for(const [key,group]of Map.groupBy(here,queryKey)){
            const target=group[0].command;
            const treat=await test(target);
            const inspect=(r,d)=>{const {scene,...facts}=r;return {...facts,...resultOf(s,scene,d)}};
            const cases=[];
            for(const {name,demands,level}of group){
              assert.equal(level,step.level);
              // Count each first proposal just once per rule, even if
              // several candidate descriptions happen to support it.
              const d=demands[0];
              const comparison=control(s,menu,target,d,row.steps,index);
              const rival=comparison&&await test(comparison.command);
              cases.push({name,demand:d,test:inspect(treat,d),rival:rival&&{
                choice:comparison.kind,...inspect(rival,d)}});
            }
            items.push({code,level:step.level,index,key,cases,same:opKey(act(step))===opKey(target),before:signature(before)});
          }
        }
        before=await b.advance(index);
      }
      assert.equal(before.state,'WIN');proof.push({code,hash,steps:row.steps.length});
      for(const [k,n]of Object.entries(b.costs))costs[k]=(costs[k]??0)+n;
    }finally{h.close()}
  }
  assert.equal(origin.requests.length,items.reduce((n,t)=>n+t.cases.length,0));
  return {scope:'native interventions on admitted public prefixes. Control uses the same elapsed command count.',
    origin:origin.signature,items,proof,costs};
}
export function totals({items},filter=()=>true){
  const result={};
  for(const t of items)if(filter(t))for(const {name,test,rival}of t.cases){
    const r=result[name]??={levels:0,same:0,visible:0,localized:0,unseen:0,paired:0,supported:0,opposed:0,credit:0,otherCredit:0};
    r.levels++;if(t.same)r.same++;
    if(!['unavailable','obscured'].includes(test.label))r.visible++;else r.unseen++;
    if(test.label==='localized')r.localized++;
    if(test.credit)r.credit++;
    if(rival?.credit)r.otherCredit++;
    if(!rival||[test,rival].some(x=>['unavailable','obscured'].includes(x.label)))continue;
    r.paired++;
    if(test.label==='localized'&&rival.label!=='localized')r.supported++;
    if(test.label!=='localized'&&rival.label==='localized')r.opposed++;
  }
  return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [base,proposal,output]=process.argv.slice(2);
  const r=await compare(base,proposal);
  save(output,r);
  console.log(r.proof.length,r.items.length,r.costs);
  for(const [name,v] of Object.entries(totals(r)))console.log(name,Object.values(v).join('/'));
}
