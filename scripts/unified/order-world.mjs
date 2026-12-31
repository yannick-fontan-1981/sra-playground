// A synthetic, finite experiment about composing directed instructions.
// Private execution uses a program counter on cards. It does not import
// the reader, its image analysis or its substitution procedure.
import assert from 'node:assert/strict';
import {random} from './indicator-population.mjs';
const indices=n=>Array.from({length:n},(_,i)=>i);
const pair=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const order=(a,d)=>d>0?a:a.toReversed();
const line=(n,step,at)=>indices(n).map(i=>[32+Math.floor((i-(n-1)/2)*step),at]);

// The first column is the number of literals or calls per card. These
// are fixed strata. Keep silent, ambiguous and budget failures.
export const profiles=[
  [3],[4],[5],[6],[7],[2,3],[3,3],[3,4],[2,5],[3,5],[4,4],[4,5],
  [2,2,2],[2,2,3],[2,3,3],[3,3,3]
];
export function scene(seed,sizes,index=0,loop=true){
  const {shuffle,pick}=random(seed);
  const scale=3+pick(3);
  const colors=shuffle(indices(16));
  const names=colors.splice(-sizes.length);
  const n=sizes.reduce((a,b)=>a+b,0);
  const values=colors.splice(-(n-sizes.length+Number(!loop)));
  assert(colors.length>=6&&values.length>=2);
  if(colors.length===6)colors.push(colors[4]);
  const parts=shuffle([...values.map(value=>({value})),...names.slice(loop?0:1).map(jump=>({jump}))]);
  const step=Math.min(scale+3,Math.floor(57/Math.max(1,values.length-1)));
  const sample=line(values.length,step,5);
  const example=loop?[...sample,...sample.map(([x,y])=>[x,y+scale+3])]:sample;
  const inventory=line(n,Math.min(scale+3,Math.floor(57/Math.max(1,n-1))),59);
  const cards=shuffle(indices(sizes.length));
  const cells=[];
  const groups=sizes.map((k,i)=>{
    const y=[25,36,47][cards[i]];
    const points=line(k,scale+2,y);
    const slots=points.map(p=>cells.push(p)-1);
    return {name:names[i],slots};
  });
  return {id:index,scale,loop,values,parts,colors,groups,example,cells,inventory,transposed:!!pick(2)};
}
export function draw(seed){
  return profiles.flatMap((v,i)=>[true,false].map(loop=>{
    const id=2*i+Number(!loop);
    return scene([seed,id],v,id,loop);
  }));
}

export function cases(m){
  const rows=[];
  for(const sign of [1,-1])for(const bar of [1,-1,0])for(const cue of ['silent','initial'])
    for(const spare of [0,1])for(const control of ['call','jump'])
      rows.push({sign,bar,cue,spare,control,budget:2*m.parts.length+1+spare});
  return rows;
}

function phrase(m,sign){
  const word=order(m.values,sign);
  return m.loop?[...word,...word]:word;
}

// A sufficient certificate, computed only in the examiner.
export function certificate(m,sign){
  let cursor=0;
  const expected=order(m.values,sign);
  const assignments=[];
  for(const [i,g]of m.groups.entries()){
    const next=m.groups[(i+1)%m.groups.length].name;
    const indices=order(g.slots,sign);
    for(const [j,to]of indices.entries()){
      const jump=j===indices.length-1&&(m.loop||i+1<m.groups.length);
      const v=jump?next:expected[cursor++];
      const from=m.parts.findIndex(t=>jump?t.jump===v:t.value===v);
      assert(from!==-1);
      assignments.push({from,to});
    }
  }
  assert.equal(cursor,m.values.length);
  assert.equal(new Set(assignments.map(t=>t.from)).size,m.parts.length);
  return assignments;
}
export function accepted(m,layout,{sign,control}){
  const wanted=phrase(m,sign),stack=[];
  let g=0,j=0,at=0;
  const limit=(wanted.length+1)*(layout.length+1)*2;
  for(let step=0;step<limit;step++){
    const slots=m.groups[g].slots;
    const index=slots[sign===1?j:slots.length-1-j];
    if(index==null){
      if(!stack.length)return false;
      [g,j]=stack.pop();
      continue;
    }
    if(layout[index]==null)return false;
    const part=m.parts[layout[index]];
    if(part.jump!=null){
      if(control==='call')stack.push([g,j+1]);
      g=m.groups.findIndex(t=>t.name===part.jump);
      j=0;
    }else{
      if(wanted[at++]!==part.value)return false;
      if(at===wanted.length)return layout.every(t=>t!=null);
      j++;
    }
  }
  return false;
}

const flip=(m,p)=>m.transposed?[p[1],p[0]]:p;
function raster(m,rule,held,layout,revealed){
  const [bg,panel,fill,empty,ink,live,spent]=m.colors;
  const frame=indices(64).map(()=>indices(64).fill(bg));
  const s=m.scale;
  function box(x,y,w,h,tone){
    assert(x>=0&&y>=0&&x+w<=64&&y+h<=64);
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      if(m.transposed)frame[i][j]=tone;
      else frame[j][i]=tone;
    }
  }
  function block([x,y],n,c){
    const off=Math.floor((n-1)/2);
    box(x-off,y-off,n,n,c);
  }
  function token(p,v){
    block(p,s,v.jump??v.value);
    if(v.jump!=null)block(p,s-2,panel);
  }
  for(const [i,p]of m.example.entries()){
    block(p,s+2,m.values[i%m.values.length]);
    const show=revealed&&i===(rule.sign===1?0:m.values.length-1);
    block(p,s,show?ink:fill);
  }
  for(const [i,g]of m.groups.entries()){
    const [x,y]=m.cells[g.slots[0]],b=m.cells[g.slots.at(-1)][0];
    const low=Math.floor((s-1)/2);
    const x0=x-low-2,y0=y-low-2,w=b-x+s+4,h=s+4;
    box(x0,y0,w,h,g.name);
    box(x0+1,y0+1,w-2,h-2,panel);
    if(!i)for(const u of [x0+1,x0+w-2])for(const v of [y0+1,y0+h-2])
      box(u-Number(u===x0+w-2),v,2,1,ink);
    for(const slot of g.slots){
      if(layout[slot]!=null)token(m.cells[slot],m.parts[layout[slot]]);
      else block(m.cells[slot],s-2,empty);
    }
  }
  const used=new Set(layout.filter(t=>t!=null));
  for(const [i,t]of m.parts.entries()){
    const p=m.inventory[i];
    if(held===i){block(p,s+2,ink);block(p,s,panel)}
    if(used.has(i))block(p,s-2,empty);
    else token(p,t);
  }
  box(4,53,56,1,live);
  if(rule.bar&&used.size)box(rule.bar===1?60-used.size:4,53,used.size,1,spent);
  return frame;
}

export function world(m,rule){
  let remaining=rule.budget,held,revealed=false,credit=false;
  const layout=m.cells.map(()=>null);
  const show=()=>({frame:raster(m,rule,held,layout,revealed),remaining,menu:[5,6]});
  function act(command){
    assert(remaining>0&&!credit);
    remaining--;
    revealed=false;
    if(command.d===5){
      credit=accepted(m,layout,rule);
      revealed=!credit&&rule.cue==='initial';
    }else{
      assert.equal(command.d,6);
      const p=flip(m,command.p);
      const i=m.inventory.findIndex(q=>pair(q,p));
      const j=m.cells.findIndex(q=>pair(q,p));
      if(i>=0&&!layout.includes(i))held=i;
      if(j>=0&&held!=null&&layout[j]==null){layout[j]=held;held=undefined}
    }
    return credit?{credit:true}:{credit:false,...show()};
  }
  return {show,act};
}

export function witness(m,rule){
  return [...certificate(m,rule.sign).flatMap(({from,to})=>[m.inventory[from],m.cells[to]]
    .map(p=>({d:6,p:flip(m,p)}))),{d:5}];
}
