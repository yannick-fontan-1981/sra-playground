// Examiner only. All rules are anchored to the hidden assignment and
// the previous contact, never to an inference made by the test subject.
import assert from 'node:assert/strict';

export function random(seed){
  let s=seed>>>0;
  return n=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(n*s/4294967296)};
}
export function shuffle(values,rng){
  const out=values.slice();
  for(let j=out.length-1;j>0;j--){
    const i=rng(j+1);[out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function draw(t,expose,prior){
  const {hue,size:width,flip,turn,noise,source,destination,active,occluded,face,repeated}=t;
  const f=Array.from({length:64},()=>Array(64).fill(hue[0]));
  const map=([x,y])=>{
    const p=flip?[63-x,y]:[x,y];
    return turn?[p[1],p[0]]:p;
  };
  const boxes=[],markers=[];
  function paint(x,y,w,h,c){
    const corners=[];
    for(let i=0;i<w;i++)for(let j=0;j<h;j++){
      const [u,v]=map([x+i,y+j]);
      assert(f[v]?.[u]===hue[0]);
      f[v][u]=hue[c];
      corners.push([u,v]);
    }
    return corners;
  }
  for(const [i,[x,y]]of (prior?source:destination).entries()){
    const h=i?width+1:width;
    const ink=i?2:(!prior&&t.vanish?3:1);
    const corners=paint(x,y,width,h,ink);
    boxes.push(corners);
    if(!prior&&!expose&&occluded===i)continue;
    const side=i&&face?-1:1;
    const a=x+Math.floor((width-1)/2),b=y+Math.floor((h-1)/2);
    const color=!prior&&active[i]?7+i:i&&!repeated?6:5;
    markers.push(paint(a,b+side*(width+1),1,1,color)[0]);
  }
  for(const [x,y,i] of noise)paint(x,y,1,1,!prior&&i%2?10:9);
  return {frame:f,boxes,markers};
}
function geometry(entry,view){
  const rng=random(entry.seed+238*view),x=10+rng(7),y=19+rng(6);
  const w=31+rng(4),d=4+rng(5),source=[[x,y],[x+w,y]];
  const destination=source.map((v,i)=>{
    if(entry.kind==='motion')return [v[0],v[1]+d];
    if(entry.kind==='refusal')return v;
    if(entry.kind==='exchange')return [v[0]-(i?d:0),v[1]];
    if(entry.kind==='shear')return [v[0],v[1]+(i?-d:d)];
    throw Error('Unknown rendering');
  });
  const noise=shuffle(Array.from({length:32},(_,i)=>[3+3*(i%16),i<16?3:59,i]),rng)
    .slice(0,entry.noise??4);
  return {source,destination,vanish:entry.kind==='exchange',noise,
    flip:!!rng(2),turn:!!view,size:view?5:3,hue:shuffle(Array.from({length:16},(_,i)=>i),rng)};
}
export function scene(entry,view){
  const t={...entry,...geometry(entry,view)};
  const b=draw(t,false,true),s=draw(t,false,false),observed=draw(t,true,false);
  const menu=entry.limit>1?[5,6]:[6];
  const command={d:6,p:b.boxes[0][0]};
  const input={before:b.frame,frame:s.frame,menu,remaining:entry.limit,command};
  // The convention relates two local processes, not particular colours.
  // The opposite law uses the identical images until a commitment.
  const target=Number((entry.active[0]===entry.active[1])!==!!entry.reverse);
  let left=entry.limit,count=0,finished=false;
  const submit=c=>{
    assert(!finished&&left>0);
    count++;
    if(c==null){finished=true;return {end:true,credit:false,observed:false}}
    assert(menu.includes(c.d));left--;
    if(c.d===5){
      if(!left||entry.danger){finished=true;return {end:true,credit:false,observed:false}}
      const frame=count>=(entry.delay??1)?observed.frame:s.frame;
      return {end:false,next:{...input,remaining:left,frame}};
    }
    assert.equal(c.d,6);
    const hit=s.boxes.findIndex(t=>t.some(([a,b])=>a===c.p[0]&&b===c.p[1]));
    const credit=hit===target&&!entry.impossible;
    finished=true;
    return {end:true,credit,observed:true};
  };
  return {input,submit,target,boxes:s.boxes,markers:s.markers};
}
