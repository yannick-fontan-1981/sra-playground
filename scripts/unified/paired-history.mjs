// Mine adjacent public experiments. No uncompleted run enters this path.
// Frozen labels identify an origin only AFTER comparing the paired inputs.
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {decisionsOf} from './widening-pairs.mjs';

const active=d=>Number.isInteger(d)&&d>0&&d<=6;
const encode=c=>JSON.stringify(c);
const action=c=>c.point?[c.action,c.point.x,c.point.y]:[c.action];
const actual=t=>[t.d,...(t.xy??[])];
function opportunities(events,rows,i){
  const e=events[i],r=rows[i],list=[];
  if(active(e.d))list.push({input:actual(e),result:r.after,kind:'recorded'});
  for(const x of r.forks)if(active(x.command.action)){
    assert.equal(x.restored,r.before.hash);
    list.push({input:action(x.command),result:x.result,kind:x.kind});
  }
  const map=new Map(list.map(v=>[encode(v.input),v]));
  assert.equal(map.size,list.length);
  return map;
}
export function match(events,rows,i){
  const e=events[i],n=events[i+1];
  if(!e||!n||!active(e.d)||!active(n.d)||e.credit||rows[i].after.state!=='NOT_FINISHED')return [];
  assert.equal(rows[i].after.hash,rows[i+1].before.hash);
  const s=rows[i].before,b=rows[i].after;
  if(s.version!==b.version||s.won!==b.won)return [];
  const earlier=opportunities(events,rows,i),later=opportunities(events,rows,i+1);
  const list=[];
  for(const [k,v]of earlier){
    const w=later.get(k);
    if(!w)continue;
    const a=v.result,ba=w.result;
    if(!e.menu.includes(v.input[0])||!n.menu.includes(v.input[0]))continue;
    const change=a.hash!==s.hash,after=ba.hash!==b.hash,context=b.hash!==s.hash;
    const first=a.won>s.won,next=ba.won>b.won;
    const out={i,level:s.version,a:v.input,b:actual(e),source:[v.kind,w.kind],
      witness:digest([s.hash,a.hash,b.hash,ba.hash]),repeat:k===encode(actual(e)),
      chosen:w.kind==='recorded',change,context,after,first,next,
      activated:!change&&after,deactivated:change&&!after,
      gained:!first&&next,lost:first&&!next,reverse:context&&ba.hash===s.hash,
      hidden:!context&&a.hash!==ba.hash,stop:ba.state==='GAME_OVER',stopped:a.state==='GAME_OVER'};
    out.fresh=out.activated&&context&&!out.reverse&&!out.stop;
    list.push(out);
  }
  return list;
}
export function expose(c,origin){
  const {code,source,trace,audit}=c;
  assert(successes.includes(code));
  const records=decisionsOf(code),events=trace.events;
  assert.equal(events.length,records.length);assert(events.at(-1).credit);
  const positions=[];
  let undo=0,reset=0,forks=0;
  function addresses(i){
    return records[i].units.map(k=>{
      const a=origin.get(code+'/'+k);assert(a,'Unknown historical origin');return a;
    });
  }
  for(const [i,t]of events.entries()){
    const r=audit.rows[i];
    assert.deepEqual(actual(t),records[i].action);
    assert.equal(r.after.hash,source.steps[i].after);
    assert.equal(t.credit,r.after.won>r.before.won);
    forks+=r.forks.length;undo+=+(t.d==='undo');reset+=+(t.d==='reset');
    const paired=match(events,audit.rows,i);
    positions.push({i,origins:addresses(i),paired});
  }
  return {code,source:source.hash,trace:trace.proof,proof:audit.proof,
    levels:source.levels,positions,forks,undo,reset};
}
const fields=['chosen','activated','fresh','deactivated','gained','lost','reverse','hidden','stop'];
export function summary(lessons,width){
  const trials=[],counts=Array.from({length:width},(_,i)=>({id:i+1,decisions:0,prepared:0,matched:0,
    response:0,novel:0,earned:0,next:0,selected:0,use:0,associated:0}));
  const get=id=>counts[id-1];
  for(const {code,positions}of lessons){
    for(const {i,origins,paired}of positions){
      const v=paired.filter(t=>!t.repeat);
      for(const id of origins){
        const row=get(id);
        row.decisions++;row.prepared+=+!!v.length;row.matched+=v.length;
        row.response+=+v.some(t=>t.activated||t.deactivated);
        row.novel+=+v.some(t=>t.fresh);
        row.earned+=+v.some(t=>t.gained);
        row.selected+=+v.some(t=>t.chosen&&t.gained);
        row.associated+=+v.some(t=>t.fresh||t.gained);
      }
      if(v.some(t=>t.chosen))for(const id of positions[i+1].origins){
        const row=get(id);row.next++;row.use+=+v.some(t=>t.chosen&&(t.fresh||t.gained));
      }
      for(const t of paired)trials.push({...t,code});
    }
  }
  const sum=key=>lessons.reduce((n,t)=>n+t[key],0);
  function report(list){
    const metric=t=>({pairs:t.length,titles:new Set(t.map(r=>r.code)).size,
      positions:new Set(t.map(r=>r.code+'/'+r.i)).size});
    return {...metric(list),...Object.fromEntries(fields.map(k=>[k,metric(list.filter(t=>t[k]))]))};
  }
  const distinct=trials.filter(t=>!t.repeat),clicked=t=>t.a.length>1||t.b.length>1;
  const tally=key=>counts.filter(t=>t[key]>0).length;
  return {titles:lessons.length,levels:sum('levels'),decisions:lessons.reduce((n,t)=>n+t.positions.length,0),
    forks:sum('forks'),undo:sum('undo'),reset:sum('reset'),origins:width,
    touched:Object.fromEntries(Object.keys(counts[0]).slice(1).map(k=>[k,tally(k)])),
    all:report(trials),repeat:report(trials.filter(t=>t.repeat)),
    distinct:report(distinct),selected:report(distinct.filter(t=>t.chosen)),
    switches:report(distinct.filter(t=>clicked(t)&&t.a.length!==t.b.length)),
    twoClicks:report(distinct.filter(t=>t.a.length>1&&t.b.length>1)),
    other:report(distinct.filter(t=>!clicked(t))),
    effective:report(distinct.filter(t=>t.fresh&&t.chosen)),
    alreadyActive:report(distinct.filter(t=>t.gained&&t.change&&!t.stopped)),
    counts};
}
export function run(){
  const library=read('docs/unified/distillation/widening.json');
  const origins=new Map(library.map((t,i)=>[t.origin,i+1]));
  assert.equal(origins.size,library.length);
  const all=teacherEvidence().concat(allCases(loadRegister().filter(t=>outside.includes(t.code))));
  assert.deepEqual(all.map(t=>t.code).sort(),successes);
  const lessons=all.map(t=>expose(t,origins));
  const record=summary(lessons,origins.size);
  return {lessons,summary:{scope:read(evidence+'U444a-protocol.json'),source:digest(lessons),...record}};
}
if(import.meta.main){
  const data=run();
  save(evidence+'U444b-preparations.json.gz',data);
  save(evidence+'U444b-preparations.json',data.summary);
  const {distinct,selected,touched}=data.summary;
  console.log(JSON.stringify({distinct,selected,touched}));
}
