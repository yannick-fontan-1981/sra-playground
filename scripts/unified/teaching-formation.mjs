// Retrospective lessons on articulated transport. For every public command
// (including a second click on the active actor) describe the pose AND the
// experimental controls before opening the physical outcomes.
import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {initialMemory} from './teaching-motion.mjs';
import {decode} from './distill-records.mjs';
import {actions,same} from './graduate-coupling.mjs';
import {matches,follow,command,casesFor} from './graduate-rejoin.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {style,joints} from '../../src/gsa/factors/joints.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {connected,attachments,moveGroup,name,goal,utility,blocked} from '../../src/gsa/factors/formation.mjs';

const view=(f,frame)=>f.basis?f.basis.view(scan(frame)):scan(frame);
const positions=s=>[s.turn,...s.a,...s.b].join();
const advance=(g,s,u)=>moveGroup(g,s,u)??s;
const asAction=([action,x,y])=>x==null?{action}:{action,point:{x,y}};
const changed=(x,y)=>x.map((v,i)=>v!==y[i]?i:-1).filter(i=>i>=0);
const pose=(g,s)=>({actors:s.a,loads:s.b,turn:s.turn,credit:goal(g,s)});
function model(g,s,u,base=s){
  const next=advance(g,s,u);
  const changes=name(s)!==name(next);
  const test={u,next,changes,credit:goal(g,next),rivals:[]};
  const other=(kind,version,state=s)=>{
    const outcome=advance(version,state,u);
    if(positions(next)!==positions(outcome))test.rivals.push({kind,outcome});
  };
  if(s!==base)other('attached',g,base);
  else{
    other('rigid',{...g,slide:false});
    other('one',{...g,need:g.need.map(()=>1)});
    other('inert',{...g,techniques:[]});
  }
  return test;
}
export function questions(f,s,menu){
  const {g}=f;
  const cmds=actions(f,s.a,menu).map(c=>c.action===6?
    -1-actions(f,s.a,[6]).findIndex(t=>same(t,c)):
    f.basis?.command({d:c.action},true).d??c.action);
  assert(cmds.every(Number.isInteger)&&!cmds.includes(0));
  const current=-s.turn-1,released=moveGroup(g,s,current);
  const tests=cmds.map(u=>model(g,s,u));
  const detached=released?cmds.filter(u=>u!==current).map(u=>model(g,released,u,s)):[];
  const followup=casesFor(g,s);
  return {tests,released,detached,followup};
}
function checkData(tag,code,key,which){
  const v=read(evidence+tag+'-'+code+'-'+key+'.json.gz');
  assert.equal(digest(v[which]),v.proof);
  return v[which];
}
function measure(f,g,s,next,frame){
  const result=[];
  if(!frame)return result;
  const now=joints(view(f,frame),style(g));
  if(!now)return result;
  for(const [part,key] of [['a','hands'],['b','grip']]){
    for(const i of changed(s[key],next[key])){
      const at=next[part][i],z=now.start[part].indexOf(at);
      if(z>=0)result.push({part,i,actual:now.start[key][z]});
    }
  }
  return result;
}
export function formation(code){
  const f=new Formation(initialMemory(code));
  let runtime,extras,links,seconds;
  return {
    propose({before,local,law}){
      const {g,s,u,next}=follow(f,asAction(before.command),!local.length,before.menu,before.frame);
      assert(matches(f,s,before.frame));
      const q=before.message.plan.inference;
      for(const [a,b]of [[s.a,q.before],[s.b,q.loads],[next.a,q.projection],[next.b,q.displaced],[g.need,q.units]])assert.deepEqual(a,b);
      const all=questions(f,s,before.menu);
      const terminal=goal(g,next),gain=utility(g,next)-utility(g,s);
      const members=changed(s.a,next.a),loads=changed(s.b,next.b),grip=changed(s.grip,next.grip);
      const category=terminal?'E':u<0?u===-1-s.turn?'R':'C':
        u===5?loads.length||members.length?'W':grip.length>1?'O':'S':
        gain>0?'D':gain<0?'U':loads.length?members.length>1?'G':'P':s.free?.length?'X':'.';
      assert.equal(category,law.kind,before.index+' '+category);
      const facts={u,category,state:s,threshold:g.need,contacts:connected(g,s),
        groups:s.b.map((_,i)=>attachments(g,s,i)),units:g.hues,
        marked:g.sockets,exchanges:g.swaps,sites:[...g.ports.keys()],
        barriers:[...g.locks.keys()].map(i=>[i,blocked(g,s,i),blocked(g,next,i)]),
        projected:next,members,loads,grip,gain,remaining:q.remaining};
      const proposals=[];
      function expect(id,expected){proposals.push({id,expected})}
      expect('credit',terminal);
      if(!terminal)expect('pose',true);
      for(const [attr,pref]of [['grip','b'],['hands','a']]){
        for(const j of changed(s[attr],next[attr]))expect('shape/'+pref+'/'+j,next[attr][j]);
      }
      for(const dest of g.sockets)if(dest.conjecture&&
        (s.b.includes(dest.i)&&!next.b.includes(dest.i)||s.a.includes(dest.i)&&!next.b.includes(dest.i)&&!next.a.includes(dest.i)))expect('hidden/'+dest.i,dest.color);
      for(const [i,,locked]of facts.barriers)if(!terminal&&!next.a.includes(i)&&!next.b.includes(i))
        expect('passable/'+i,!locked);
      const branches=[];
      for(const [prefix,tests] of [['direct',all.tests],['disengage',all.detached]]){
        for(const t of tests){
          const id=prefix+'/'+t.u;
          expect(id,true);
          branches.push({id,pose:pose(g,t.next),changes:t.changes,
            rivals:t.rivals.map(v=>({id:v.kind,pose:pose(g,v.outcome)}))});
          for(const v of t.rivals)expect(id+'/'+v.kind,false);
        }
      }
      if(all.released)expect('undo-contact',true);
      for(const w of all.followup)expect(w.type+'/'+w.steps.join(),true);
      runtime={g,s,u,next,all};
      return {facts,branches,followup:all.followup,proposals};
    },
    observe({before,after,initial}){
      const i=before.index-1,{s,g,u,next,all}=runtime;
      extras??=checkData('U151a',code,'trials','decisions');
      links??=checkData('U151b',code,'links','branches');
      seconds??=Object.groupBy(checkData('U151c',code,'after','rows'),t=>t.i);
      const extra=extras[i],entry=links[i];
      assert.equal(before.before,entry.before);assert.equal(before.before,extra.before);
      const returns=[],measurements=[];
      const result=(id,actual)=>returns.push({id,actual});
      result('credit',after.credit);
      if(!goal(g,next)&&after.frame)result('pose',matches(f,next,after.frame,s));
      const shape=measure(f,g,s,next,after.frame);
      for(const {part,i,actual}of shape)result('shape/'+part+'/'+i,actual);
      const hidden=initial.proposals.filter(t=>t.id.startsWith('hidden/'));
      if(hidden.length&&after.frame){
        const z=joints(view(f,after.frame),style(g));
        for(const {id}of hidden){
          const site=+id.slice(7),mark=z?.sockets.find(t=>t.i===site);
          if(z)result(id,mark?.color??-1);
        }
      }
      for(const p of initial.proposals)if(p.id.startsWith('passable/')&&after.frame){
        const site=+p.id.slice(9),mark=g.m.cells[site].source;
        const [x,y]=f.basis?.point(mark)??mark;
        result(p.id,after.frame[y][x]===g.floor);
      }
      const inspect=(id,start,t,frame,credit,change,hash)=>{
        const agrees=v=>goal(g,v)===credit&&(credit||matches(f,v,frame,start));
        const ok=agrees(t.next)&&change===t.changes;
        measurements.push({id,hash,credit,change});
        result(id,ok);
        for(const {kind,outcome} of t.rivals)result(id+'/'+kind,ok?agrees(outcome):null);
      };
      const base=before.frame.length;
      for(const t of all.tests){
        const id='direct/'+t.u;
        if(t.u===u){inspect(id,s,t,after.frame,after.credit,after.changed,after.after);continue}
        const c=command(f,s,t.u);
        const prior=after.alternatives.find(a=>same(asAction(a.command),c));
        const later=extra.tests.find(a=>same(a.command,c));
        assert.equal(+!!prior + +!!later,1);
        const v=prior??later;
        inspect(id,s,t,prior?prior.frame:decode(later.frame,base),v.credit,v.hash!==before.before,v.hash);
      }
      assert.equal(entry.changed,!!all.released);
      if(entry.changed)result('undo-contact',entry.twice===entry.before);
      assert.equal(entry.cases.length,all.detached.length);
      for(const t of all.detached){
        const v=entry.cases.find(c=>same(c.c,command(f,s,t.u)));assert(v);
        inspect('disengage/'+t.u,all.released,t,decode(v.frame,base),v.credit,v.frame!==entry.frame,v.hash);
      }
      assert.equal(all.followup.length,seconds[i]?.length??0);
      for(const t of all.followup){
        const v=seconds[i].find(a=>a.type===t.type&&a.steps.join()===t.steps.join());assert(v);
        const support=z=>v.credit===goal(g,z)&&(v.credit||matches(f,z,decode(v.frame,base),s));
        const ok=t.type==='rejoin'?v.hash===entry.before:support(t.expected)&&!support(t.rival);
        result(t.type+'/'+t.steps.join(),ok);
      }
      return {returns,measurements,shape};
    }
  };
}
