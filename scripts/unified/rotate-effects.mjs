// Same local edit, same displacement length, four orientations.
// An offline matched control for hypotheses of transport.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {evidence,read,digest,save,sum} from './harness.mjs';
import {scan,displacements} from '../../src/gsa/factors/scene.mjs';

export function proposed(x,a,b){
  const start=scan(x),w=start.w,h=start.h;
  const room=new Set();
  for(let y=0;y<h;y++)for(let u=0;u<w;u++)
    if(x[y][u]===a[y][u]&&x[y][u]===b[y][u])room.add(y*w+u);
  const k=(u,v)=>u>=0&&u<w&&v>=0&&v<h&&room.has(v*w+u)?v*w+u:-1;
  function suggestions(motion,edits){
    const out=new Map();
    for(const {d:[dx,dy],old}of displacements(start,scan(motion)).pairs){
      const r=Math.max(Math.abs(dx),Math.abs(dy));
      if(!r)continue;
      for(let j=Math.max(0,old.y-r);j<=Math.min(h-1,old.s+r);j++)
        for(let i=Math.max(0,old.x-r);i<=Math.min(w-1,old.r+r);i++){
          if(x[j][i]===edits[j][i])continue;
          const cells=[k(i+dx,j+dy),k(i-dy,j+dx),k(i-dx,j-dy),k(i+dy,j-dx)];
          // Several participants can suggest the same edit from the
          // same place. Only distinct proposed operations count.
          out.set([i,j,dx,dy].join(),{cells,colour:edits[j][i]});
        }
    }
    return [...out.values()];
  }
  return {w,left:suggestions(a,b),right:suggestions(b,a)};
}
const blank=()=>({located:0,active:0,alone:0,exact:0,specific:0,common:0});
export function measure(proposals,x,ab,ba){
  const {w,left,right}=proposals;
  const positions=new Set(),found=new Set(),scores=Array.from({length:4},blank);
  const at=(grid,k)=>grid[Math.floor(k/w)][k%w];
  let matched=0;
  for(const [attempts,observed,opposite]of [[left,ab,ba],[right,ba,ab]]){
    for(const {cells,colour}of attempts){
      const q=cells[0];
      if(q>=0){
        positions.add(q);
        if(at(observed,q)!==at(opposite,q))found.add(q);
      }
      if(cells.includes(-1))continue;
      matched++;
      for(const [i,k]of cells.entries()){
        const t=scores[i],prev=at(x,k),goal=at(observed,k),reverse=at(opposite,k);
        const difference=goal!==reverse,changed=prev!==goal;
        if(difference)t.located++;
        if(!difference&&changed)t.common++;
        if(difference&&changed){
          t.active++;
          if(reverse===prev)t.alone++;
          if(goal===colour){
            t.exact++;
            if(reverse===prev)t.specific++;
          }
        }
      }
    }
  }
  return {matched,scores,size:positions.size,found:found.size};
}
export function balance(items){
  const eligible=items.filter(t=>t.matched),n=eligible.length;
  const groups=[...Map.groupBy(eligible,t=>t.code).values()];
  const cells=sum(items,t=>t.matched),metrics={};
  for(const name in blank()){
    const read=(t,j)=>t.scores[j][name];
    const diff=t=>(3*read(t,0)-read(t,1)-read(t,2)-read(t,3))/(3*t.matched);
    const world=groups.map(g=>sum(g,diff)/g.length);
    const cellsByTurn=Array.from({length:4},(_,j)=>sum(items,t=>read(t,j)));
    const net=rows=>({better:rows.filter(x=>x>1e-10).length,worse:rows.filter(x=>x< -1e-10).length,
      mean:rows.length?sum(rows)/rows.length:null});
    metrics[name]={cellsByTurn,pairs:net(eligible.map(diff)),universes:net(world)};
  }
  return {all:items.length,n,groups:groups.length,cells,metrics};
}
export function main(path){
  const p=read(evidence+'U516a-protocol.json'),parent=read(evidence+'U514c-sites.json.gz');
  const ref=read(evidence+'U514b-fixtures.json'),entries=[];
  assert.equal(digest(parent.records),parent.summary.proof);
  assert.equal(digest(ref.links),parent.summary.parents[0]);
  for(const {code,proof}of ref.links){
    const {frames}=read(join(path,code+'.json.gz'));
    assert.equal(digest(frames),proof);
    for(const t of parent.records.find(t=>t.code===code).items){
      const {i,required,kind}=t,v=frames.find(t=>t.i===i).views;
      const q=proposed(v[0],v[1],v[2]);
      const s=measure(q,v[0],v[3],v[4]);
      assert.equal(s.size,t.arms.near.size);assert.equal(s.found,t.arms.near.found);
      entries.push({code,i,required,kind,...s});
    }
  }
  const groups={all:entries,movement:entries.filter(t=>t.kind==='move.move'),
    other:entries.filter(t=>t.kind!=='move.move'),points:entries.filter(t=>t.kind==='point.point'),
    critical:entries.filter(t=>t.required),neutral:entries.filter(t=>!t.required)};
  const summary={protocol:digest(p),parent:parent.summary.proof,proof:digest(entries),
    ...Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,balance(g)]))};
  if(process.argv.includes('--save')){
    save(evidence+'U516b-orientation.json',summary);save(evidence+'U516b-orientation.json.gz',{summary,entries});
  }
  for(const k of Object.keys(groups)){
    const {n,cells,groups:m,metrics:t}=summary[k];
    console.log(k,n,m,cells,JSON.stringify([t.located.cellsByTurn,t.active.cellsByTurn,t.exact.cellsByTurn,t.exact.universes]));
  }
}
if(import.meta.main)main(process.argv[2]);
