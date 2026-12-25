import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {present} from './teach-permission.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {PassageEvidence,expected,proposed,positionResponse,permission,truth as effect} from '../../src/gsa/factors/permission.mjs';
import {mobilityFor} from './teach-permission.mjs';
import {motionModels,field} from '../../src/gsa/factors/supports.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {episode,assimilate,opKey} from '../../src/gsa/factors/effects.mjs';
import {key,move,displacements} from '../../src/gsa/factors/scene.mjs';
import {Rhythm,visible,EventClock} from '../../src/gsa/factors/rhythm.mjs';

// Forecast which clock will tick. Evidence about another actor's actual
// response is read only afterwards for diagnosis, never for scheduling.
function proposals(e,s,bodies,model){
  const read=field(s,bodies,{});
  return c=>!move(c.d)?[]:bodies.map((r,i)=>{
    const q=proposed(r,r.t.p,c.d);
    const cue=permission(e,s,bodies,i,r.t.p,c.d,q,read(i,q));
    const forecast=model.forecast(cue);
    return {forecast,actor:r.t,point:q,will:expected(forecast,cue.permit)};
  });
}
function phase(actors,control,build,subject){
  if(!actors.length||!move(control.d))return;
  const others=actors.filter(t=>!subject?.members.includes(t.t.i));
  if(!others.length)return;
  const places=actors.map(t=>t.t.p);
  const next=build.project(places,control.d);
  if(!next)return;
  return others.some(t=>key(next.state[actors.indexOf(t)])!==key(t.t.p));
}
function moved(actors,subject,delta){
  const others=actors.filter(t=>!subject?.members.includes(t.t.i));
  if(!others.length)return;
  if(others.some(t=>delta.pairs.some(x=>t.t.i===x.old.i)))return true;
  if(others.every(t=>delta.fixed.has(t.t.signature)))return false;
}

export function investigate(dir,m,scale=0){
  const f=readProbes(dir,m),b=readProbes(dir,m,'repeat'),{events}=f.source;
  const others=[f,b].map(t=>new Map(t.rows.map(x=>[x.index,x])));
  const view=present(scale),clock=()=>new Rhythm(),observations=new Map();
  const show=j=>{
    if(!observations.has(j)){
      const {frame,w}=events[j],s=view.parse(frame,w);
      observations.set(j,{s,values:visible(s)});
    }
    return observations.get(j);
  };
  const alternative=(i,x,r)=>{
    const j=candidate(events,i,x?'repeat':'precedence');
    if(!r||r.credit||opKey(view.control(events[j]))===opKey(view.control(events[i])))return;
    const s=view.parse(r.frame,events[i].w);
    return {j,items:visible(s),s};
  };
  const lesson=mobilityFor(m.code),model=new PassageEvidence(lesson);
  let e=episode(),h=clock(),last,invalid=0;
  const rows=[];
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){e=episode();h=clock();model.counts.clear();last=undefined;observations.clear();continue}
    const stimulus=opKey(view.control(x));
    observations.delete(i-1);
    const {s,values}=show(i),n=show(i+1).s;
    invalid+=h.observe(values,last,i).length;
    last=stimulus;
    const forecasts=h.forecasts();
    const control=view.control(x);
    const actors=ground(e,s).bodies;
    const forecast=proposals(e,s,actors,model);
    const issued=forecast(control);
    const delta=transition(s,control,n,i);
    const advance=()=>{
      model.resolveTogether(issued.map(({forecast,actor,point})=>({
        forecast,truth:effect(positionResponse(actor,delta.delta,point))
      })),i);
      assimilate(e,s,control,n,i,delta);
    };
    if(!forecasts.length){advance();continue}
    const build=motionModels(e,s,actors,{})[0];
    const rivals=[];
    for(const [j,t] of others.entries()){
      const r=alternative(i,j,t.get(i));
      if(r&&!rivals.some(t=>opKey(view.control(events[t.j]))===opKey(view.control(events[r.j]))))rivals.push(r);
    }
    for(const delay of [1,2,4,8]){
      const end=i+delay;
      if(end>=events.length||events.slice(i,end).some(y=>y.credit||!Number.isInteger(y.d)))break;
      const issued=h.forecasts(delay);
      const observed=show(end).values;
      for(const {name,cycle,from,to,hidden,distinct,separated} of issued){
        const p=observed.get(name)?.p;
        const same=q=>q?key(q)===key(to):null;
        const truth=same(p);
        const still=q=>q?key(q)===key(from):null;
        function comparison(j,x,q,a){
          const action=view.control(events[j]),subject=values.get(name);
          const willMove=phase(actors,action,build,subject);
          const didMove=moved(actors,subject,a??displacements(s,x));
          const others=forecast(action).filter(t=>!subject?.members.includes(t.actor.i));
          const learned=others.length?others.some(t=>t.will):undefined;
          return {j,truth:same(q),fixed:still(q),willMove,learned,didMove};
        }
        rows.push({i,delay,period:cycle.period,support:cycle.support,separated,hidden,distinct,
          source:cycle.ref,truth,still:p?key(p)===key(from):null,
          intended:delay===1?comparison(i,n,p,delta.delta):undefined,
          controls:delay===1?rivals.map(t=>comparison(t.j,t.s,t.items.get(name)?.p)):[]});
      }
    }
    advance();
  }
  return {hash:m.hash,sources:[f.proof,b.proof],invalid,rows,proof:digest(rows)};
}
function evaluate(items){
  const clock=new EventClock();
  const trial=()=>({seen:0,simple:0,ordinary:0,learned:0,revised:0,geometry:0,selective:0,switches:0,turned:0});
  const regular=trial(),other=trial();
  let prev,events=[];
  for(const {i,intended,controls,separated} of items){
    if(prev!==i){
      clock.update(events);
      events=[];prev=i;
    }
    function ask(x,t){
      if(x.truth==null)return;
      const gated=x.learned===false;
      const adapt=clock.held(x.learned);
      const physical=clock.held(x.willMove);
      t.seen++;
      t.simple+=+x.truth;
      t.ordinary+=+x.fixed;
      t.learned+=+(gated?x.fixed:x.truth);
      t.revised+=+(adapt?x.fixed:x.truth);
      t.geometry+=+(physical?x.fixed:x.truth);
      const play=clock.credible(separated)&&!adapt;
      t.selective+=+(play?x.truth:x.fixed);
      t.switches+=+(play&&x.fixed!==x.truth);
      if(adapt!==gated&&x.truth!==x.fixed)t.turned++;
    }
    ask(intended,regular);
    for(const x of controls)ask(x,other);
    events.push(intended);
  }
  clock.update(events);
  return {regular,other,advances:clock.advances,waits:clock.waits};
}
export function timing(view){
  const games=Object.fromEntries(Object.entries(view).map(([code,d])=>[code,evaluate(d.rows.filter(t=>t.delay===1))]));
  const scores=Object.values(games);
  const measure=key=>{
    const records=scores.map(t=>t[key]).filter(t=>t.seen>0);
    return {...Object.fromEntries(Object.keys(records[0]).map(k=>[k,sum(records,t=>t[k])])),
      eligible:records.length,best:records.filter(t=>t.revised>t.simple).length,
      worse:records.filter(t=>t.revised<t.simple).length,
      aboveStatic:records.filter(t=>t.revised>t.ordinary).length,
      belowStatic:records.filter(t=>t.revised<t.ordinary).length,
      improved:records.filter(t=>t.selective>t.ordinary).length,
      impaired:records.filter(t=>t.selective<t.ordinary).length};
  };
  return {games,regular:measure('regular'),other:measure('other')};
}
export function summary(data){
  const direct=Object.values(data).flatMap(v=>v.rows);
  function take(items){
    const answered=items.filter(x=>x.truth!=null);
    const controls=items.flatMap(x=>x.controls.map(r=>({...r,paired:x.truth})));
    const paired=controls.filter(x=>x.truth!=null&&x.paired!=null);
    return {n:items.length,seen:answered.length,yes:answered.filter(x=>x.truth).length,
      fixed:answered.filter(x=>x.still).length,
      trial:controls.length,observed:controls.filter(x=>x.truth!=null).length,
      also:controls.filter(x=>x.truth).length,paired:paired.length,both:paired.filter(x=>x.truth&&x.paired).length};
  }
  const options={all:()=>true,varied:x=>x.separated,replicated:x=>x.support>=x.period,
    repeated:x=>x.separated&&x.support>=x.period,moving:x=>x.distinct,hidden:x=>x.hidden};
  const counts=Object.fromEntries(Object.entries(options).map(([name,use])=>[name,
    [1,2,4,8].map(d=>take(direct.filter(x=>x.delay===d&&use(x))))]));
  const world={};
  for(const [c,t] of Object.entries(data)){
    const a=t.rows.filter(x=>x.delay===1);
    if(a.length)world[c]={...take(a),invalid:t.invalid};
  }
  const clock=(rows,control)=>{
    const items=rows.flatMap(v=>control?v.controls:[v.intended]).filter(t=>t.truth!==null);
    const visible=items.filter(t=>t.didMove!==undefined);
    const verdict=v=>v.willMove===false?v.fixed:v.truth;
    const revise=v=>v.learned===false?v.fixed:v.truth;
    const consensus=v=>v.learned===false&&v.willMove===false?v.fixed:v.truth;
    const cautious=v=>v.learned===false||v.willMove===false?v.fixed:v.truth;
    const unchanged=items.filter(t=>t.willMove===false);
    return {observed:items.length,dynamic:items.filter(t=>t.truth).length,static:items.filter(t=>t.fixed).length,
      forecast:items.filter(verdict).length,learned:items.filter(revise).length,
      consensus:items.filter(consensus).length,cautious:items.filter(cautious).length,held:unchanged.length,improved:unchanged.filter(t=>t.fixed&&!t.truth).length,
      impaired:unchanged.filter(t=>t.truth&&!t.fixed).length,diagnostic:visible.length,
      conditional:visible.filter(t=>t.didMove?t.truth:t.fixed).length};
  };
  const influence={};
  for(const [k,use]of Object.entries(options)){
    const select=x=>x.delay===1&&use(x);
    const details=Object.fromEntries(Object.entries(data).filter(([name,r])=>r.rows.some(select)).map(([name,r])=>
      [name,clock(r.rows.filter(select),true)]));
    influence[k]={intended:clock(direct.filter(select),false),alternative:clock(direct.filter(select),true),details};
  }
  return {counts,world,influence,adaptive:timing(data)};
}
export function verify(records){
  const controls=records[0];
  const expected=mentors.map(m=>m.code).sort();
  return records.map(view=>{
    assert.deepEqual(Object.keys(view).sort(),expected);
    for(const m of mentors){
      const {rows,hash,sources,proof}=view[m.code];
      assert.equal(hash,m.hash);
      assert.equal(proof,digest(rows));
      assert.deepEqual(sources,controls[m.code].sources);
      let last=-1;
      for(const x of rows){
        assert(x.i>=last);last=x.i;
        const {i,source,delay,period,support,controls}=x;
        assert(source<=i&&source>=0&&delay>0&&period>1&&support>=2);
        assert(m.steps[source].level===m.steps[i].level);
        assert(m.steps[i+delay].level===m.steps[i].level);
        assert(!x.distinct||x.still!==true||!x.truth);
        assert(controls.every(t=>delay===1&&Math.abs(t.j-i)===1));
        if(delay===1){
          assert.equal(x.intended.j,i);
          assert.equal(x.intended.truth,x.truth);
          assert.equal(x.intended.fixed,x.still);
          for(const r of [x.intended,...controls]){
            assert(!x.distinct||!r.truth||r.fixed===false);
            for(const f of ['learned','willMove','didMove'])assert(r[f]==null||typeof r[f]==='boolean');
          }
        }
      }
    }
    return summary(view);
  });
}
const artifact=evidence+'U97-rhythms.json.gz';
export function study(views){
  assert.equal(views.length,3);
  const prior=read(evidence+'U89-passages.json.gz');
  return {views,results:verify(views),lesson:digest(prior)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,...files]=process.argv.slice(2);
  const show=dir==='--show',assemble=dir==='--assemble';
  const full=show?read(files[0]??artifact):null;
  const views=full?.views??(assemble?files.flatMap(f=>read(f).views):[0,1,2].map(k=>
    Object.fromEntries(mentors.map(m=>[m.code,investigate(dir,m,k)]))));
  const result=study(views);
  if(full)assert.deepEqual(full,result);else save(artifact,result);
  for(const {counts,influence,adaptive} of result.results){
    console.log('period',counts.all[0],counts.repeated[0]);
    console.log('transitions',influence.all.alternative,adaptive.regular,adaptive.other);
  }
}
