import assert from 'node:assert/strict';
import {save,baseline,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {interfaces,learnedForm,nextForm,articulate,inked,occupied,at,pixels,portKey} from '../../src/gsa/port-lattice.mjs';
import {connect,junctions,rotate,displaced,fits} from '../../src/gsa/junction-cover.mjs';
import {schedule,approach} from '../../src/gsa/junction-route.mjs';
import {discover} from '../../src/gsa/port-assembly.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';

const [code,file]=process.argv.slice(2);
const game=baseline.find(t=>t.code===code),h=dispatcher(game.seed);
const choices=[],shapes=[],orders=[],reversals=[],toggles=[];
const load=level=>h.send({type:'load',code,level});
const send=c=>h.send({type:'action',actionId:numberOf(c),...(numberOf(c)===6?{data:c.data}:{})});
const arrow=(m,d)=>act(d===5?5:m.axes[d-1]);
function adjacent(m,parts){
  const solid=new Map(),contacts=[];
  for(const [i,p]of parts.entries())for(const u of p.cells)if(u[2]!=='port'){
    const q=at(m,p,u);
    for(const d of [-m.w,m.w,-1,1]){
      if(Math.abs(d)===1&&Math.floor(q/m.w)!==Math.floor((q+d)/m.w))continue;
      if(solid.has(q+d)&&solid.get(q+d)!==i)contacts.push([i,solid.get(q+d),q,q+d]);
    }
    solid.set(q,i);
  }
  return contacts;
}
async function alignment(m,level){
  if(m.parts.length!==2)return;
  for(let i=0;i<2;i++){
    const fixed=m.parts[1-i],b=fixed.ports[0];
    let mobile=m.parts[i];
    for(let d=0;d<4;d++){
      for(const a of mobile.ports){
        const x=fixed.x+b[0]-a[0],y=fixed.y+b[1]-a[1];
        const p={...mobile,x,y},test=junctions(m,[fixed,p]);
        if(!fits(m,p)||test.open.length)continue;
        const path=approach(m,m.parts,{i,x,y,d},60,true);
        if(!path)continue;
        await load(level);
        let r=await send(discover(m,i));
        const change=inked(m,r.frame);
        if(pixels(m,fixed).every(q=>m.v.get(q)===change.get(q)))r=await send(discover(m,i));
        for(const op of path)r=await send(arrow(m,op));
        const credit=r.levelsCompleted>=level;
        const expected=occupied(m,[fixed,p]);
        const seen=credit?null:[...inked(m,r.frame).keys()].sort((a,b)=>a-b);
        choices.push({level,i,d,path,test,credit,matched:credit===test.complete,
          seen,expected,identical:seen&&digest(expected)===digest(seen)});
      }
      mobile=rotate(mobile);
    }
  }
}
try{
  for(let level=1;level<=game.levels;level++){
    const init=await load(level),m=interfaces(init.frame);
    await alignment(m,level);
    await load(level);
    const setup=[];
    const inspect=async (i,extend)=>{
      setup.push(discover(m,i,extend));
      const r=await send(setup.at(-1)),v=inked(m,r.frame);
      const others=new Set(occupied(m,m.parts.filter((_,k)=>k!==i)));
      const piece=articulate(m,v,[...v.keys()].filter(q=>!others.has(q)));
      m.parts[i]=extend?learnedForm(m.parts[i],piece):piece;
      assert(m.parts[i].seen);
      m.active=i;
    };
    if(!m.hidden){
      const c=discover(m,0);
      setup.push(c);
      const a=inked(m,(await send(c)).frame);
      if(m.parts.slice(1).every(p=>pixels(m,p).every(q=>a.get(q)===m.v.get(q)))){
        setup.push(c);await send(c);
      }
      m.active=0;
    }
    const neutral=discover(m,m.active),before=[...m.v.keys()];
    const off=await send(neutral),frozen=await send(arrow(m,1)),again=await send(neutral);
    toggles.push({level,unchanged:digest([...inked(m,off.frame)])===digest([...inked(m,frozen.frame)]),
      restored:digest(before)===digest([...inked(m,again.frame).keys()])});
    await load(level);
    for(const c of setup)await send(c);
    for(let i=0;i<m.parts.length;i++)if(!m.parts[i].seen)await inspect(i,false);
    let turn=0;
    for(;;){
      const rigid=connect(m,Infinity,false);
      const ports=m.parts.map(p=>portKey(m,p));
      shapes.push({level,turn,ports,rigid:!!rigid,
        controls:m.parts.flatMap((p,i)=>p.handle?[i]:[])});
      const i=m.parts.findIndex(p=>p.handle);
      if(i<0)break;
      assert(++turn<=m.w*m.h);
      if(m.active!==i)await inspect(i,false);
      await inspect(i,true);
    }
    for(const [i,p]of m.parts.entries())if(p.morph){
      await load(level);
      for(const c of setup)await send(c);
      if(m.active!==i)await send(discover(m,i));
      let q=p;
      const others=new Set(occupied(m,m.parts.filter((_,j)=>j!==i)));
      for(let turn=0;turn<2*(p.morph.forms.length-1);turn++){
        const c=turn%2&&q.handle?discover({...m,parts:m.parts.with(i,q)},i,true):act(5);
        q=nextForm(q);
        const r=await send(c),v=inked(m,r.frame);
        const a=articulate(m,v,[...v.keys()].filter(k=>!others.has(k)));
        const ok=digest(a.cells)===digest(q.cells)&&a.x===q.x&&a.y===q.y;
        reversals.push({level,i,turn,op:numberOf(c),ports:q.ports.length,ok});
      }
    }
    const arrangements=new Map();
    connect(m,Infinity,false,z=>{
      const key=z.poses.map(p=>[p.d,p.x-z.poses[0].x,p.y-z.poses[0].y].join('/')).join('|');
      const group=arrangements.get(key)??[];group.push(z);arrangements.set(key,group);
      return false;
    });
    const atStart=m.parts.slice(),selected=m.active;
    for(const [key,options]of arrangements){
    m.parts=atStart.slice();m.active=selected;
    const target=options.sort((a,b)=>a.price-b.price).find(z=>z.route=schedule(m,z,70));
    if(!target)continue;
    let r=await load(level);
    for(const c of setup)r=await send(c);
    const contacts=adjacent(m,target.poses);
    const errors=[];
    for(const {i,seq}of target.route.jobs){
      if(m.active!==i)r=await send(discover(m,i));
      m.active=i;
      for(const d of seq){
        r=await send(arrow(m,d));
        m.parts[i]=displaced(m.parts[i],d,1);
        if(r.levelsCompleted>=level)break;
        const v=inked(m,r.frame),open=junctions(m,m.parts).open;
        const terminals=m.hidden?portKey(m,m.parts[i]).filter(q=>open.includes(q)):open;
        const actual=[...v.keys()].filter(q=>v.get(q)===m.marker);
        const geometry=digest(occupied(m,m.parts))===digest([...v.keys()].sort((a,b)=>a-b));
        if(!geometry||digest(actual)!==digest(terminals))errors.push({i,d,geometry,actual,terminals});
      }
      if(r.levelsCompleted>=level)break;
    }
    const credit=r.levelsCompleted>=level;
    const same=!credit&&digest([...inked(m,r.frame).keys()].sort((a,b)=>a-b))===digest(occupied(m,m.parts));
    orders.push({level,key,errors,state:r.state,contacts,route:target.route,credit,same,contract:junctions(m,m.parts)});
    }
  }
}finally{h.close()}
if(file)save(file,{code,scored:false,choices,shapes,orders,reversals,toggles});
console.log(reversals.length,reversals.filter(t=>!t.ok).length,toggles.filter(t=>!t.unchanged||!t.restored).length);
console.log(choices.map(t=>[t.i,t.d,t.test.conflicts,t.credit,t.identical]));
console.log(shapes.map(t=>[t.level,t.turn,t.rigid].join('/')).join(' '));
console.log(Object.entries(Object.groupBy(orders,t=>[t.level,t.contacts.length,t.credit,t.errors.length].join('/'))).map(([k,v])=>[k,v.length]));
