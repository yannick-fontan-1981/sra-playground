import assert from 'node:assert/strict';
import {arena} from './transfer-registers.mjs';
import {paintLayers,reappearing,compareReturns} from '../../src/gsa/factors/opaque-layers.mjs';
import {reserveTests} from '../../src/gsa/factors/visible-reserves.mjs';
import {initialState} from '../../src/gsa/factors/instructions.mjs';

export function layerTrials(){
  let exits=0,samples=0,occluded=0,aliases=0,missing=0,corrupt=0;
  for(const axis of [0,1])for(const direction of [1,-1])for(const scale of [1,2,3])
    for(const n of [3,4,7,11])for(let lost=1;lost<n;lost++)for(const mask of [false,true]){
      const size=scale*(n+4)+1;
      const index=j=>direction>0?j:size-1-j;
      const point=k=>axis?[2,index(k)]:[index(k),2];
      const color=k=>1+(k%3);
      function draw(offset,mask){
        const parts=Array.from({length:n},(_,i)=>({i,owner:'line',point:point((i+offset)*scale),c:color(i),z:1}));
        if(mask)parts.push({i:0,owner:'screen',point:point((n-1+offset)*scale),c:color(n-1),z:2});
        return paintLayers(parts,{depth:t=>t.z,within:p=>p[axis]>=0&&p[axis]<size,paint:t=>[t],retain:true});
      }
      const a=draw(-lost,mask),b=draw(2,false);
      const forecast=reappearing(a,b,t=>t.owner+t.i);
      const rows=Array.from({length:size},()=>Array(size).fill(0));
      for(let i=0;i<n;i++){
        const [x,y]=point((i+2)*scale);rows[y][x]=color(i);
      }
      const check=compareReturns(forecast,rows);
      assert.equal(check.same.length,lost+Number(mask));
      assert.equal(forecast.filter(t=>t.origin==='margin').length,lost);
      assert.equal(reappearing(b,b,t=>t.owner+t.i).length,0);
      exits++;samples+=lost;occluded+=+mask;aliases+=+(n>3);
      for(const t of forecast){
        const [x,y]=t.point,c=rows[y][x];rows[y][x]=undefined;
        assert.equal(compareReturns(forecast,rows).unknown.length,1);missing++;
        rows[y][x]=c+1;assert.equal(compareReturns(forecast,rows).different.length,1);corrupt++;
        rows[y][x]=c;
      }
    }
  let independent=0,blocked=0;
  for(let n=2;n<=9;n++)for(let hits=1;hits<n;hits++)
    for(const d of [[1,0],[0,1],[-1,1],[1,-1]])for(const space of [false,true]){
      const p=k=>d.map(v=>v*k),row=Array.from({length:space?3:2},(_,k)=>p(k));
      const f=arena(row,[p(0),p(1)],[Array(hits).fill(1),[...Array(n-1).fill(2),0]],{steps:[d]});
      const [shortened,deferred,fragile,both]=reserveTests(f,initialState(f)).map(t=>t.states[0]);
      assert.equal(shortened.h[1],n-hits);assert.equal(shortened.p[1],1);
      assert.equal(deferred.h[1],n-hits);assert.equal(deferred.p[1],space?2:1);
      assert.equal(fragile.p[1],-1);assert.equal(both.p[1],-1);
      if(space)independent++;else blocked++;
    }
  return {exits,samples,occluded,aliases,missing,corrupt,independent,blocked};
}
