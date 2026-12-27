// Presentation intervention. The driver relabels public marks before
// entering the student. No key, prior reading, score or identifier crosses
// that boundary. Invert every rewritten screen before accepting a trial.
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {parse,observations} from './glyph-forks.mjs';
import {read,digest} from './harness.mjs';
const marks=g=>g.stock.concat(g.choices.flat(2));
const parsePacket=s=>decant(scan(s.frame),s.availableActionIds,true);
function stamp(s){
  const [dims,mask]=s.split('/'),[w,h]=dims.split('x').map(Number),cells=mask.split(',').map(Number);
  assert.equal(w*h,cells.length);
  return {w,h,cells,size:Math.max(...cells)+1};
}
function* order(list,left=[]){
  if(!list.length)yield left;
  for(let i=0;i<list.length;i++)yield* order(list.filter((_,j)=>i!==j),[...left,list[i]]);
}
// Discover the displayed vocabulary without reading any outcomes.
export function vocabulary(data=read(observations)){
  const seen=new Set(),keys=new Set();
  for(const {before}of data.rows){
    if(seen.has(before))continue;
    seen.add(before);
    for(const t of marks(parse(data.states[before])))keys.add(t.form);
  }
  return [...keys].sort();
}
// A second family with different contours, common body and no original
// member. Make both orientations available to the experimenter.
export function invented(horizontal=false){
  const ends=horizontal?[[0,-1,-1],[0,-1,0]]:[[0,0,-1],[-1,0,0]];
  const shape=rows=>'3x3/'+(horizontal?rows.map((_,j)=>rows.map(row=>row[j])):rows).flat().join(',');
  return ends.flatMap(a=>ends.map(b=>shape([a,[0,0,0],b])));
}
export function catalog(forms=vocabulary()){
  const single=forms.filter(k=>stamp(k).size===1);
  const double=forms.filter(k=>stamp(k).size===2);
  assert.equal(single.length,4);
  assert.equal(double.length,1);
  const variants=[single,invented(),invented(true)];
  return variants.flatMap((alphabet,j)=>{
    assert.equal(new Set(alphabet).size,4);
    if(j)assert(!alphabet.some(k=>single.includes(k)));
    return [...order(alphabet)].map((v,index)=>{
      const flip=j===1||j===2&&index%2===1;
      const pairs=single.map((s,i)=>[s,v[i],[0]]);
      pairs.push([double[0],double[0],flip?[1,0]:[0,1]]);
      return {family:['original','new','orthogonal'][j],index,flip,pairs};
    });
  });
}
const key=({form,roles})=>JSON.stringify([form,roles]);
const center=t=>[(t.l+t.r)/2,(t.u+t.b)/2];
function convert(packet,g,table){
  const frame=packet.frame.map(row=>row.slice());
  const pitch=g.frame.w/g.w;
  assert(Number.isSafeInteger(pitch)&&pitch>=1);
  const used=new Set(),palette=new Map([...g.colors].map(([k,v])=>[v,k]));
  for(const t of marks(g)){
    const [form,swap]=table.get(t.form);
    const to=stamp(form),from=stamp(t.form);
    assert.equal(t.r-t.l+1,from.w);
    assert.equal(t.b-t.u+1,from.h);
    assert.equal(from.size,to.size);
    const w=Math.max(to.w,from.w),h=Math.max(to.h,from.h);
    const [cx,cy]=center(t),l=cx-(w-1)/2,u=cy-(h-1)/2;
    assert([l,u,(w-to.w)/2,(h-to.h)/2].every(Number.isSafeInteger));
    const points=[],background=new Set();
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const k=(u+y)*g.w+l+x;
      assert(!used.has(k));used.add(k);
      const value=g.rows[u+y][l+x];
      if(!g.colors.has(value))background.add(value);
      const a=x-(w-to.w)/2,b=y-(h-to.h)/2;
      const pos=a>=0&&a<to.w&&b>=0&&b<to.h?to.cells[b*to.w+a]:-1;
      points.push({x:x+l,y:y+u,pos});
    }
    if(points.some(p=>p.pos<0))assert.equal(background.size,1);
    for(const {x,y,pos}of points){
      const ink=pos<0?[...background][0]:palette.get(t.roles[swap[pos]]);
      assert(Number.isInteger(ink));
      for(let a=0;a<pitch;a++)for(let b=0;b<pitch;b++){
        const [i,j]=g.frame.point([x*pitch+a,y*pitch+b]);
        frame[j][i]=ink;
      }
    }
  }
  return {...packet,frame};
}

export function lens({pairs}){
  const forward=new Map(),reverse=new Map();
  for(const [f,t,swap]of pairs){
    assert(!forward.has(f)&&!reverse.has(t));
    assert.equal(stamp(f).size,swap.length);
    const inverse=swap.map((_,j)=>swap.indexOf(j));
    assert(inverse.every(j=>j>=0));
    forward.set(f,[t,swap]);reverse.set(t,[f,inverse]);
  }
  const expected=({form,roles})=>{
    const [target,swap]=forward.get(form);
    return key({form:target,roles:swap.map(i=>roles[i])});
  };
  const words=(g,encode)=>[g.stock,...g.choices.flat()].map(group=>group.map(encode).sort());
  return {kind:'reversible-signs',render(packet,turn,start){
    if(turn<start)return packet;
    const g=parsePacket(packet);
    if(!g)return packet;
    const view=convert(packet,g,forward);
    const z=parsePacket(view);
    assert(z);
    for(const name of ['values','limits','directions'])assert.deepEqual(z[name],g[name]);
    assert.deepEqual(words(z,key),words(g,expected));
    const restored=convert(view,z,reverse);
    assert.equal(digest(restored.frame),digest(packet.frame));
    return view;
  }};
}
