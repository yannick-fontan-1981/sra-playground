// Explanatory contrasts after the pre-registered replay. In particular,
// do not attribute changes on the old convention to a loss of pooling
// without checking the effect that is still valid separately.
import assert from 'node:assert/strict';
import {read,digest} from '../harness.mjs';
import {rounds,restore,course,table,aggregate,paired,qualify} from './pulse-study.mjs';
import {truth} from './pulse-worlds.mjs';
import {scope} from '../../../src/gsa/knowledge/common/intervention-properties.mjs';

const {states}=restore(),a=table(),classes=rounds.map(i=>read(course(i)));
const channels=Object.keys(a[0].report);
const h='inherited',c='cold',z='after';
const group=(g,b)=>t=>(!g||g===t.group)&&(b==null||t.tier===b);
const score=(k,f)=>aggregate(a,k,f);
const total=xs=>xs.reduce((s,t)=>s+t,0);
const by=(k,x)=>total(a.map(t=>t.records[k].performance[x]));
const steps=(s,t)=>s.map(k=>t[k]).join(' | ');
const active=score(h);
assert.equal(active.episodes,736);
for(const k of channels){
  const s=score(k),v=paired(a,h,k);
  const ts=a.flatMap(t=>t.records[k].times.map(r=>r[1])).sort((x,y)=>x-y);
  const time=ts[Math.ceil(.95*ts.length)-1];
  console.log('| '+k+' | '+steps(['pre','preWrong','correct','wrong','open','won','answered',
    'probes','actions','edges','peak'],s)+' | '+v.gains+' / '+v.losses+' | '+
    (by(k,'cpu')/1000).toFixed(0)+' | '+time.toFixed(3)+' |');
}
for(const k of Object.keys(classes[0].report)){
  const t=classes.map(r=>r.report[k]);
  const row=u=>t.map(x=>qualify(x.steps,u).episode??'—').join(', ');
  const sum=m=>total(t.map(x=>x.totals[m]));
  console.log('| '+k+' | '+row(false)+' | '+row(true)+' | '+
    ['won','pre','preWrong','probes','elapsed','edges'].map(sum).join(' | ')+' |');
}
for(const g of new Set(a[0].data.map(t=>t.group))){
  const f=group(g),r=paired(a,h,c,f),s=paired(a,z,h,f);
  console.log('| '+g+' | '+score(h,f).episodes+' | '+
    [c,h,'otherOrder','x','y','parent','deprived',z].map(k=>score(k,f).won).join(' | ')+
    ' | '+r.gains+' / '+r.losses+' | '+s.gains+' / '+s.losses+' |');
}
const subset=t=>['X','Y','Z','together','third','colleague','familiar'].includes(t.group);
const more=score(h,subset);
assert.equal(more.wrong,0);
assert.deepEqual(paired(a,h,c,subset).losses,0);
for(const k of [c,h,z,'afterOther','parent','told','studied','first','deprived','fixed']){
  const t=score(k);
  console.log(k,'won',a.map(p=>p.report[k].total.won).join('/'),
    'available',t.available,'missed',t.missed,'wrong witness',t.mistaken,
    'invalid refusal',t.invalidRefusal,'triggers',t.claimed,
    'tests',t.tests,'walks',t.walks,'search',t.search,
    'elapsed',t.elapsed,'max RSS',Math.max(...a.map(p=>p.records[k].performance.peak)));
}
console.log('matched',more,paired(a,h,c,subset));
for(const k of [h,'parent',z,'studied',c,'menu','firstCold','deprived','last']){
  const s=score(k,group('Z'));
  console.log(k,'Z 0/1/2/4',[0,1,2,4].map(b=>score(k,group('Z',b)).won).join('/'),
    'before',s.pre,s.preWrong,'after',s.correct,s.wrong,s.open,'probes',s.probes);
}
const access=(item,k,i)=>item.records[k].result[i];
let measured=0,peerBenefit=0,peerHarm=0,unnecessary=0,consumed=0,
  twin=0,conflict=0,changed=0,badMove=0;
const second=()=>({yes:0,wrong:0,open:0});
const projection={before:[second(),second()],after:[second(),second()]};
for(const p of a)for(const [i,t]of p.data.entries()){
  const pos=g=>p.data.findIndex(q=>q.group===g&&q.id[1]===t.id[1]&&q.tier===t.tier);
  const outcome=(n,key=c)=>p.report[key].view[n].won;
  if(t.group==='third'){
    const j=pos('together');
    assert(j>=0);
    assert.deepEqual({...t.scene,past:[]},p.data[j].scene);
    const diff=outcome(i,'blind')-outcome(j,'blind');
    peerBenefit+=+(diff>0);peerHarm+=+(diff<0);
    if(outcome(i)&&!outcome(j)&&access(p,c,i).moves.length===1)measured++;
  }
  if(t.group==='corrected'){
    const j=pos('Z');
    assert(j>=0);
    const q=p.data[j];
    assert.deepEqual(t.scene,q.scene);
    twin++;
    const r=truth(t),s=truth(q);
    if(!r.some((v,u)=>v.every(Boolean)&&s[u].every(Boolean)))conflict++;
    for(const k of channels)assert.deepEqual(access(p,k,i).moves[0],access(p,k,j).moves[0]);
  }
  if(t.group==='Z'){
    const v=truth(t);
    assert.deepEqual(t.scene.outputs.map(scope),[6,7]);
    for(const [k,key]of [[h,'before'],[z,'after']]){
      const u=access(p,k,i).moves[0];
      for(const [j,w]of u.votes.entries())for(const [m,b]of w.parts.entries())
        projection[key][m][b===null?'open':b===v[j][m]?'yes':'wrong']++;
    }
  }
  const lost=access(p,'last',i).moves.at(-1);
  if(lost.choice===null&&lost.remaining===0){
    consumed++;
    if(outcome(i)&&!outcome(i,'last'))badMove++;
  }
  if(outcome(i,h)&&!outcome(i,z))changed++;
  if(outcome(i,h)&&!outcome(i,c)&&access(p,h,i).moves.length===1)unnecessary++;
}
console.log({measured,peerBenefit,peerHarm,unnecessary,consumed,twin,conflict,
  changed,badMove,projection:JSON.stringify(projection)});
console.log('cost of last',paired(a,c,'last'),'first useful',paired(a,c,'firstCold'));
console.log('parent bytes',classes.map(p=>p.report.xy.sizes),'durable',digest(states));
console.log('test',digest(a.map(r=>r.report)));
