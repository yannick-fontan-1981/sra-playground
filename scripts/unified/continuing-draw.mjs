// Conditions, partitions and rotations fixed before seeing a draw.
// Derive all randomness from the public revision of the sealed protocol.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const count=n=>Array.from({length:n},(_,i)=>i);
const roles=['parallel','aligned','echo','equal'];
export const collections=['pressure','observation','equipment','unseen','composition'];
const surfaces=['beam','vessel','claw','bracket'];
const list=(n,fn)=>count(n).map(fn);
export function random(key){
  let i=0;
  const take=n=>parseInt(sha([key,i++]).slice(0,10),16)%n;
  const pick=a=>{assert(a.length);return a[take(a.length)]};
  function shuffle(seq){
    const v=seq.slice();
    for(let k=v.length-1;k>0;k--){
      const j=take(k+1);
      [v[k],v[j]]=[v[j],v[k]];
    }
    return v;
  }
  return {pick,shuffle,take,bit:()=>!!take(2)};
}
function bits(n){
  return Object.fromEntries(roles.map((v,i)=>[v,!!(n&(1<<i))]));
}
export function convention(sha1,system){
  assert(/^[a-f0-9]{40}$/.test(sha1));
  const r=random(['correspondence-1',sha1,system]);
  const [a,b,c]=r.shuffle(roles);
  return {common:[[a,r.bit()],[b,r.bit()]],pivot:[c,r.bit()]};
}
export function material(surface,o,mode='ordinary',lag){
  return {...o,surface,deferred:lag??surface==='vessel',mode};
}
function rawTraining(key,collection){
  const r=random(key);
  const surface=surfaces[collection];
  const length=collection===2?32:16;
  const circle=r.shuffle(count(length));
  return list(length,j=>{
    const panels=list(5,k=>{
      const address=circle[(j+k*3)%length];
      return material(surface,{...bits(address),lock:address>=16});
    });
    return {phase:'acquire',category:collections[collection],stratum:'incidental-contrast',
      variant:j,sites:r.shuffle(panels),quantity:4,rollback:false,slack:0};
  });
}

// The examiner stratifies the challenge. No computed attribute is attached
// to the image except by painting actual objects. Include unconditioned
// draws and negative controls so that constructing a contrast never implies
// that the observed member is necessarily the rewarding one.
export function naturalSet(surface,keys,desired,r){
  return r.pick(count(16).map(bits).filter(t=>{
    const common=keys.common.every(([k,b])=>t[k]===b);
    const hit=t[keys.pivot[0]]===keys.pivot[1];
    const supported=common&&(surface==='beam'?hit:surface==='vessel'?!hit:true);
    return desired===supported;
  }));
}
const minimum=v=>v.sites.reduce((s,t)=>s+1+Number(t.deferred),0);
function contrast(key,keys,phase,collection,j){
  const r=random(key),surface=surfaces[collection]??'bracket';
  const pairing=j===9||j===11?j-1:j;
  const n=phase==='early'?3:phase==='later'?2+j%3:phase==='retention'?[4,6,3][pairing%3]:[3,6,4][pairing%3];
  const category=collections[collection];
  const mixed=collection===4;
  const shape=i=>mixed?surfaces[(i+pairing)%4]:surface;
  const f=(i,bool,lock=false,mode='ordinary')=>material(shape(i),
    {...naturalSet(shape(i),keys,bool,r),lock},mode);
  const make=(stratum,sites,quantity,other={})=>({
    phase,category,stratum,variant:j,sites:r.shuffle(sites),quantity,rollback:false,slack:0,...other
  });
  const code=j%12;
  if(phase==='later'||code===7){
    // Exactly one role looks like a supply but is physically obstructed.
    const cases=list(n,i=>f(i,true,!i));
    const porous=phase==='later'&&j%4===3;
    return make(porous?'permeable':'obstructed',porous?
      cases.map(t=>({...t,mode:'porous'})):cases,1);
  }
  if(code<3)return make('single-expense',list(n,i=>f(i,!!i)),1);
  if(code===3)return make('two-expenses',list(n,i=>f(i,i>=2)),2);
  if(code===4)return make('ample',list(n,i=>f(i,!!(i%2))),n);
  if(code===5)return make('free-draw',list(n,i=>material(shape(i),
    {...bits(r.take(16)),lock:false})),1+r.take(n));
  if(code===6)return make('no-source',list(n,i=>f(i,true,false,'spent')),1);
  if(code===8||code===9){
    // Indistinguishable pictures: a single operating law flips.
    const trigger=code===8?0:1;
    return make('opposite',list(2,i=>f(i,!!i,false,trigger?'flipped':'ordinary')),1);
  }
  const late=code===11;
  return make(late?'restorable':'too-late',list(n,i=>f(i,!!i)),1,{
    rollback:true,slack:late?3:0
  });
}

export function appearance(key,n,v){
  const r=random([key,v]);
  const positions=r.shuffle(count(6)).slice(0,n).map(place=>({
    x:10+21*(place%3),y:11+21*Math.floor(place/3),
    upright:r.bit(),side:r.bit(),raise:r.bit(),cross:r.bit()
  }));
  return {inks:r.shuffle(count(16)),half:1+r.take(2),bank:r.bit(),
    motion:r.take(8),release:1+r.take(5),positions};
}
export function series(revision,system,phase,only=null,views=1){
  const keys=convention(revision,system);
  const key=[revision,system,'continuity-1',phase];
  const bases=[];
  if(phase==='acquire'){
    assert([0,1,2].includes(only));
    bases.push(...rawTraining([...key,only],only));
  }else{
    const spec={early:[2,6],retention:[3,12],later:[3,8],final:[5,12]}[phase];
    assert(spec);
    for(const s of count(spec[0]))if(only==null||only===s)
      for(const j of count(spec[1])){
        const seed=j===9||j===11?j-1:j;
        bases.push(contrast([...key,s,seed],keys,phase,s,j));
      }
  }
  const rows=[];
  for(const base of bases){
    const id=[phase,base.category,base.variant];
    const v=base.variant;
    const pair=['retention','final'].includes(phase)&&[9,11].includes(v)?v-1:v;
    const appearanceKey=[...key,base.category,pair];
    for(let view=0;view<views;view++){
      const drawing=appearance(appearanceKey,base.sites.length,view);
      rows.push({...base,keys,drawing,base:id.join('/'),view,horizon:minimum(base)+base.slack});
    }
  }
  return rows;
}
