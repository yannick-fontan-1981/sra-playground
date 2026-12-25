// Post hoc checks only. Re-read public frames after an independent
// replay, and reconstruct every announced path without the planner.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {audits} from './public-audits.mjs';
import {trainingPacket} from './panel.mjs';
import {unit,key,move,scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems,unique} from '../../src/gsa/factors/marks.mjs';
import {MotionEvents,estimate,signal} from '../../src/gsa/factors/couplings.mjs';
import {reading,rank} from '../../src/gsa/factors/landings.mjs';

const sorted=(a,b)=>a[1]-b[1]||a[0]-b[0];
const different=(a,b)=>key(a)!==key(b);
const present=(p,items)=>items.some(t=>!different(p,t));
const add=([x,y],[a,b],stride)=>[x+stride*a,y+stride*b];
const rotate=([i,j],[a,b])=>[a*i-b*j,b*i+a*j];
function checkPoint(m,point){
  assert.deepEqual(m.hit(point)?.source,point);
  assert(point.every(Number.isInteger));
}
export function equations(p,commands,m){
  const {actor,objects,aim,pattern,stride,future}=p;
  assert(commands.length&&commands.length===future.length);
  if(p.entry){
    assert.equal(aim.length,1);
    assert.equal(p.relays.length,commands.length);
    assert.equal(!!p.entry.transfer,!!objects.length);
    assert.equal(!!p.pattern,!!objects.length);
  }else assert(objects.length&&objects.length===aim.length);
  assert.equal(new Set(aim.map(key)).size,aim.length);
  assert.equal(new Set([actor,...objects].map(key)).size,objects.length+1);
  for(const u of [actor,...objects,...aim])checkPoint(m,u);
  const [h,k]=pattern??[[0,0],[0,0]];
  if(pattern)assert(Math.abs(h[0])+Math.abs(h[1])===1);
  let pos=actor,group=objects,moved=0;
  for(const [i,c]of commands.entries()){
    assert(Number.isInteger(c)&&move(c));
    const v=unit[c],next=add(pos,v,stride);
    const origin=add(pos,rotate(h,v),stride);
    let end=add(pos,rotate(k,v),stride),relays=0;
    const carries=present(origin,group);
    if(carries){
      const step=[end[0]-origin[0],end[1]-origin[1]];
      if(p.entry&&different(origin,end)){
        while(present(end,group)){end=add(end,step,1);relays++}
      }
      assert(!present(end,group));
      group=group.map(t=>different(t,origin)?t:end).sort(sorted);
      checkPoint(m,end);
      moved++;
    }
    if(p.entry)assert.equal(p.relays[i],relays);
    assert(!present(next,group));
    checkPoint(m,next);
    assert.deepEqual(future[i],[next,group]);
    pos=next;
  }
  if(p.entry)assert.deepEqual(pos,aim[0]);else assert.deepEqual(group,aim);
  if(p.extension){
    assert.equal(moved,0);
    assert.deepEqual(pos,p.extension.destination);
    assert(p.extension.gate.length);
  }else if(p.bound!=null){
    assert(p.bound>0&&Number.isInteger(p.bound)&&p.bound<=commands.length);
  }
  return moved;
}

function observation(rows,p){
  const m=tiles(scan(rows),p.stride,p.phase);
  assert(m);
  return emblems(m);
}
// Observe the putative passenger independently at the next image. An
// occlusion needs another previously shared fragment and at least half
// of the *same* oriented material, not just a colour match.
function observer(map,p){
  const [lead,load]=p.witness,stock=map.signs.get(load);
  if(!load){
    assert(p.entry&&!p.objects.length);
    return m=>{
      const a=unique(m,lead);
      if(a)return [a.source,[]];
    };
  }
  assert.equal(stock?.length,p.objects.length);
  const parts=stock[0].fragments;
  const main=parts.find(x=>x.tag===load);
  const stable=parts.filter(x=>x!==main&&stock.every(z=>z.fragments.some(t=>t.tag===x.tag)));
  return m=>{
    const a=unique(m,lead);
    if(!a)return;
    const passengers=m.cells.filter(cell=>{
      if(cell.fragments.some(x=>x.tag===load))return true;
      if(!stable.some(t=>cell.fragments.some(x=>x.tag===t.tag)))return false;
      const current=cell.fragments.find(x=>x.tone===main.tone);
      return !!current&&2*main.mask.filter(i=>current.mask.includes(i)).length>=main.mask.length;
    });
    if(passengers.length!==stock.length||passengers.includes(a))return;
    return [a.source,passengers.map(x=>x.source)];
  };
}

function test(d,relation,expected,actual){
  const q=d.modeling.question.hypotheses.filter(t=>t.relation===relation);
  assert.equal(q.length,1);
  const [h]=q,answers=d.modelReceipt.observed.filter(t=>t.id===h.id);
  assert.equal(answers.length,1);
  assert.deepEqual(h.expect,expected);
  assert.deepEqual(answers[0].actual,actual??null);
  const status=actual==null?null:digest(actual)===digest(expected);
  assert.equal(answers[0].matched,status);
  return status;
}
export function reference(p,i,sources,steps,decisions){
  const t=sources.get(p.trigger);
  assert(Number.isInteger(t)&&t<i,'evidence must precede its use');
  if(p.recalled){
    assert(steps[t].level<steps[i].level);
    assert.equal(decisions[t].outcome,'credit');
    if(!p.entry||p.entry.transfer){
      const last=p.entry?sources.get(p.entry.transfer):t;
      assert(Number.isInteger(last)&&last<=t);
      assert.equal(decisions[last].outcome,'credit');
      const old=decisions[last].modeling.question.dependent;
      assert.equal(old.future.length,1);
      assert.deepEqual(old.pattern,p.pattern);
    }
    assert(!p.comparison);
  }else assert.equal(steps[t].level,steps[i].level);
  return t;
}
function origin(p,i,t,first,images,steps,lesson,entry){
  const base=p.recalled?first:t;
  const older=images.get(base);
  assert(older);
  const map=observation(older.before,p);
  if(p.entry){
    const target=unique(map,p.entry.symbol);
    assert(target);
    assert.deepEqual(p.aim,[target.source]);
    const [tag]=p.witness;
    const a={tag,d:p.stride};
    const {mask,lesson:goal}=reading(map,a,target,{...a,symbol:p.entry.symbol});
    assert.equal(goal.symbol,p.entry.symbol);
    const guards=[],prior=rank(entry,mask,guards);
    assert.deepEqual(p.entry.comparison,{mask,guards,prior});
    assert(prior>.5&&prior>entry.belief);
  }
  if(!p.recalled){
    const tracker=new MotionEvents();
    tracker.selected={d:p.stride,tag:p.witness[0],phase:p.phase};
    const source=scan(older.before),target=scan(older.after);
    const [w]=tracker.see(source,target,{d:steps[t].action},t);
    const part=w.hit[0];
    assert.equal(part.tag,p.witness[1]);
    assert.deepEqual([part.h,part.k],p.pattern);
    const mask=signal(w,part),guards=[],prior=estimate(lesson,mask,guards);
    assert.deepEqual(p.comparison,{mask,guards,prior});
  }
  assert([...map.signs.values()].some(group=>digest(group.map(t=>t.source))===digest(p.aim)));
  return observer(map,p);
}
function checkGate(p,i,sources,images){
  for(const {ref,p:point}of p.extension?.gate??[]){
    const t=sources.get(ref);
    assert(t<i&&images.has(t));
    const {before,after}=images.get(t);
    const cell=rows=>observation(rows,p).hit(point).code;
    assert.notEqual(cell(before),cell(after));
  }
}
// Count only announcements followed by the actual complete action suffix.
// An interrupted intention is neither a proof of failure nor of foresight.
function delivery(steps,list,i,route){
  const level=steps[i].level;
  for(const [j,c]of route.entries()){
    if(steps[i+j]?.level!==level||steps[i+j].action!==c)return 'changed';
  }
  return list[i+route.length-1].outcome==='credit'?'credited':'unrewarded';
}
const claim=d=>d.modeling?.question?.dependent??(d.restoration?.question?.witness&&d.restoration.question);
async function evaluate(row,decisions,visit){
  const {code,hash,steps,won,policy}=row,events=[];
  if(!decisions.some(claim))return {code,hash,events,won};
  const [packet]=await trainingPacket(policy,code);
  const images=new Map(),sources=new Map(),tests=new Map(),credits=new Map();
  let first;
  await visit(row,(before,after,i,step)=>{
    if(!i||steps[i-1].level!==step.level){
      first=i;
      images.clear();tests.clear();
    }
    const d=decisions[i],q=d.modeling?.question,p=claim(d);
    assert(!sources.has(d.source));
    sources.set(d.source,i);
    images.set(i,{before:before.frame,after:after.frame});
    if(d.outcome==='credit')credits.set(i,{before:before.frame,step,decision:d});
    if(!p)return;
    const restoration=!q;
    const t=reference(p,i,sources,steps,decisions);
    if(p.entry){
      const earlier=credits.get(t);
      if(earlier.decision.modeling?.question?.dependent?.entry){
        assert.equal(earlier.decision.modeling.question.dependent.entry.symbol,p.entry.symbol);
        assert.equal(earlier.decision.modeling.question.dependent.future.length,1);
      }else{
        const from=emblems(tiles(scan(earlier.before),p.stride,p.entry.sourcePhase));
        const actor=unique(from,p.witness[0]);
        assert(actor&&move(earlier.step.action));
        const target=unique(from,p.entry.symbol);
        assert.deepEqual(target?.p,add(actor.p,unit[earlier.step.action],1));
      }
    }
    const route=restoration?p.commands:q.steps;
    const matrix=observation(restoration?after.frame:before.frame,p);
    const id=digest([t,p.phase,p.stride,p.witness,p.pattern,p.comparison,p.entry,p.aim]);
    if(!tests.has(id))tests.set(id,origin(p,i,t,first,images,steps,packet?.coupling,packet?.entry));
    const readout=tests.get(id);
    if(!restoration||d.modelReceipt.exact)assert.deepEqual(readout(matrix),[p.actor,p.objects]);
    const moves=equations(p,route,matrix);
    checkGate(p,i,sources,images);
    const start=i+Number(restoration);
    const receipt={i,level:step.level,t,pattern:p.pattern,recalled:p.recalled,
      remote:!!p.extension,length:route.length,stride:p.stride,count:p.objects.length,
      ...p.entry&&{entry:true,chains:p.relays.filter(Boolean).length,prior:p.entry.comparison.prior},
      moves,...!p.entry&&{prior:p.comparison?.prior},delivery:delivery(steps,decisions,start,route)};
    if(restoration){
      assert(['undo','reset'].includes(step.action));
      assert.equal(p.ref,decisions[i-1].source);
      if(step.action==='undo')assert.notEqual(route[0],steps[i-1].action);
      events.push({...receipt,restoration:step.action,exact:d.modelReceipt.exact});
      return;
    }
    assert.equal(q.relation,'dependent');
    assert.equal(route[0],step.action);
    assert(before.availableActionIds.includes(step.action));
    const credit=after.levelsCompleted>before.levelsCompleted;
    assert.equal(d.outcome==='credit',credit);
    const seen=credit?undefined:readout(observation(after.frame,p));
    const correct=test(d,'jointPositions',p.future[0],seen);
    if(route.length===1)test(d,'jointOutcome',true,credit);
    else assert(q.hypotheses.every(x=>x.relation!=='jointOutcome'));
    events.push({...receipt,expanded:q.expansion??0,correct,credit});
  });
  return {code,hash,won,events};
}
export function summarize(rows){
  const used=rows.filter(t=>t.events.length);
  const events=used.flatMap(t=>t.events);
  const decisions=events.filter(t=>!t.restoration);
  const returns=events.filter(t=>t.restoration);
  const count=fn=>decisions.filter(fn).length;
  const series=used.flatMap(r=>Object.values(Object.groupBy(r.events,t=>t.level)));
  const succeeded=series.filter(group=>group.some(t=>t.credit&&t.length===1));
  const longest=succeeded.map(group=>Math.max(0,...group.filter(t=>t.delivery==='credited').map(t=>t.length)));
  return {selected:used.map(r=>r.code),decisions:decisions.length,returns:returns.length,
    exact:returns.filter(t=>t.exact).length,expected:count(t=>t.length===1),
    credited:succeeded.length,prepared:longest.filter(n=>n>1).length,longest:Math.max(0,...longest),
    remote:count(t=>t.remote),recalled:count(t=>t.recalled),
    confirmed:count(t=>t.correct===true),refuted:count(t=>t.correct===false),
    unknown:count(t=>t.correct==null),expanded:sum(decisions,t=>t.expanded)};
}
async function checkSeries(folder,visit){
  const {manifest,proof,rows}=collect(folder),out=[];
  for(const row of rows){
    const {unified}=read(join(folder,row.code+'.json.gz')).receipt;
    out.push(await evaluate(row,unified.decisions,visit));
  }
  return {manifest,proof,rows:out,summary:summarize(out),hash:digest(out)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [path,...dirs]=process.argv.slice(2),show=dirs[0]==='--show';
  const runs=show?read(path):[],audit=audits();
  if(!show)for(const dir of dirs)runs.push(await checkSeries(dir,audit.visit));
  for(const r of runs){
    assert.equal(digest(r.rows),r.hash);
    assert.deepEqual(summarize(r.rows),r.summary);
    console.log(r.manifest.policy,r.summary);
  }
  if(!show)save(path,runs);
}
