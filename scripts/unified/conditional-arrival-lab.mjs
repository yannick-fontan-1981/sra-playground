// Generated visual exercises. The pilot receives the same two public
// movements in every arm, followed by its own proposals and effects.
// All rules for credit and decay live exclusively in the examiner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,evidence,digest} from './harness.mjs';
import {scan,key,unit,at} from '../../src/gsa/factors/scene.mjs';
import {MotionEvents} from '../../src/gsa/factors/couplings.mjs';
import {ContactIntent} from '../../src/gsa/factors/contact-destination.mjs';
import {PrerequisiteStudy} from '../../src/gsa/factors/conditioned-contact.mjs';

const xy=(p,tr,w)=>{
  let [x,y]=p;
  if(tr&1)[x,y]=[y,x];
  return [tr&2?w-1-x:x,tr&4?w-1-y:y];
};
const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
const move=(p,d)=>at(p,unit[d]);
export function exercise({tr=0,scale=3,mechanism='every',shape=0,style=0,count=2},Study=PrerequisiteStudy,options={}){
  const w=8,loc=p=>xy(p,tr,w);
  let actor=loc([1,3]);
  const entry=loc([3,3]);
  const walk=unit.findIndex((d,i)=>i&&same(at(actor,d,2),entry));
  const terminal=loc(shape?[6,5]:[6,3]);
  const group=(shape?[[1,1],[5,1],[2,6]]:[[3,1],[3,6],[1,5]]).slice(0,count).map(loc);
  const wall=(shape?[[4,2],[4,3],[4,4]]:[[5,0],[5,1],[5,2],[5,4],[5,5]]).map(loc);
  const pigment=style?[5,2,1,6,8,13,3]:[0,8,9,3,2,4,5];
  const active=new Set();let lasting=0;
  const eligible=()=>mechanism==='none'||(mechanism==='first'?active.has(0):
    mechanism==='any'?active.size>0:mechanism==='exactlyOne'?active.size===1:
    mechanism==='transient'?active.size>0:active.size===group.length);
  function render(){
    const rows=Array.from({length:w*scale},()=>Array(w*scale).fill(pigment[0]));
    function draw([x,y],ink,mask=()=>true){
      for(let i=0;i<scale;i++)for(let j=0;j<scale;j++)if(mask(i,j))
        rows[y*scale+j][x*scale+i]=pigment[ink];
    }
    for(const p of wall)draw(p,1);
    for(const [i,p]of group.entries())if(!active.has(i)||mechanism==='invisible')draw(p,2);
    const rim=(u,v)=>u===0||v===0||u===scale-1||v===scale-1;
    draw(terminal,3,rim);
    const sign=mechanism==='premature'?active.size>0:eligible();
    if(!sign||mechanism==='invisible'||mechanism==='none')draw(terminal,2,(u,v)=>!rim(u,v));
    const mid=scale>>1;
    draw(actor,0);draw(actor,4,(x,y)=>x===mid||y===mid);
    return scan(rows);
  }
  function advance(d){
    const p=move(actor,d);
    if(p.some(x=>x<0||x>=w)||wall.some(q=>same(q,p)))return false;
    if(same(terminal,p))return eligible();
    actor=p;
    if(mechanism==='transient'&&--lasting<=0)active.clear();
    const i=group.findIndex(q=>same(q,p));
    if(i>=0){active.add(i);lasting=5}
    return false;
  }
  let s=render(),won=false,steps=0,correct=0,announced=0,confirmed=0,refuted=0,revised=0;
  const study=new Study(options),sensor=new MotionEvents(),menu=[1,2,3,4];
  sensor.vacant=new Set();sensor.samplesOfGround=[];
  const left=shape?24:21;
  for(let i=0;i<left+2;i++){
    study.share(sensor);
    const trial=study.propose(s,menu,left+2-i);
    if(i>=2&&!trial)break;
    const d=i<2?walk:trial.command.d;
    assert(menu.includes(d));
    const credit=advance(d);
    const n=credit?undefined:render();
    if(i>=2){
      steps++;
      revised+=Number(!!trial.proof.immediate);
      if(trial.terminal){announced++;correct+=Number(credit)}
      if(!credit){
        const agrees=study.effect(n,trial);
        confirmed+=Number(agrees===true);refuted+=Number(agrees===false);
      }
    }
    if(n)for(const r of sensor.see(s,n,{d},i)){
      if(key(r.a.p)!==key(r.b.p))sensor.samplesOfGround.push({cell:r.q.at(r.a.p)});
    }
    study.observe(s,n,{d},credit,i>=2?trial:undefined);
    if(credit){won=true;break}
    s=n;
  }
  return {tracked:Number(!!sensor.selected),won:Number(won),steps,announced,correct,confirmed,refuted,revised,
    ...study.preparation&&{tested:study.preparation.proposed,refusals:study.preparation.attempts,
      generated:study.preparation.generated,refutedSets:study.preparation.refuted}};
}

export function tasks(){
  const rows=[];
  for(const tr of [0,1,2,3,4,5,6,7])for(const shape of [0,1])for(const count of [2,3])
    for(const scale of [3,4])for(const style of [0,1])
      for(const mechanism of ['every','first','any','none','invisible','exactlyOne','transient','premature'])
        rows.push({tr,shape,count,scale,style,mechanism});
  return rows;
}
export function compare(data){
  const sum=k=>Object.fromEntries(Object.keys(data[0][k]).map(name=>
    [name,data.reduce((a,t)=>a+t[k][name],0)]));
  return {cases:data.length,direct:sum('direct'),joint:sum('joint'),opportunity:sum('opportunity'),
    gains:data.filter(t=>t.opportunity.won>t.joint.won).length,
    losses:data.filter(t=>t.opportunity.won<t.joint.won).length};
}
export function evaluate(){
  const cases=tasks(),data=cases.map(t=>({setting:t,
    direct:exercise(t,ContactIntent),joint:exercise(t),opportunity:exercise(t,PrerequisiteStudy,{opportunity:true})}));
  const detailed={};
  for(const k of ['mechanism','shape','count','scale','style','tr'])
    for(const t of new Set(cases.map(t=>t[k])))detailed[k+'='+t]=compare(data.filter(x=>x.setting[k]===t));
  return {scope:'Generated episodes after two public movements. Interchangeable renders are correlated.',
    inputs:digest(cases),outputs:digest(data),total:compare(data),detailed};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=evaluate(),file=evidence+'U363a-conditions.json';
  console.log(JSON.stringify(r.total));
  for(const [k,s]of Object.entries(r.detailed))if(k.startsWith('mechanism='))
    console.log(k,s.joint.won,s.opportunity.won,s.gains,s.losses);
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
