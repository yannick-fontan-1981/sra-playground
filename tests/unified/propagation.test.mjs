import test from 'node:test';
import assert from 'node:assert/strict';
import {closure,correction,extension,feedback,loads,operate,spin,delta} from '../../src/gsa/factors/propagation.mjs';

const sites=(n,m)=>{
 const cells=Array.from({length:n*m},(_,i)=>{
   const x=i%n,y=Math.floor(i/n);
   return {i,p:[x,y],bbox:[x,y,x,y]};
 });
 const coord=i=>cells[i].p;
 const neighbor=(i,[dx,dy])=>{
   const [x,y]=coord(i);
   if(x+dx>=0&&x+dx<n&&y+dy>=0&&y+dy<m)return i+dx+dy*n;
 };
 const sides=cells.map(({i})=>[[0,-1],[1,0],[0,1],[-1,0]].map(d=>neighbor(i,d)));
 return {sides,cells,n,m,coord,neighbor};
};
test('one-sided reach, a closed island and a loop have different explanations',()=>{
 const {sides}=sites(2,2);
 const link=[[0,1,0,0],[0,0,0,0],[0,1,0,0],[0,0,0,1]];
 const a=closure(sides,link,0);
 assert.deepEqual(a.reach,[0]);
 assert.equal(a.leaks,1);
 assert.equal(a.links,1);
 assert.equal(a.cycles,0);
 link[1][3]=1;
 const b=closure(sides,link,0);
 assert.equal(b.leaks,0);assert.equal(b.groups.length,2);
 link[0][2]=link[2][0]=1;
 const c=closure(sides,link,0);
 assert.equal(c.reach.length,4);assert.equal(c.cycles,0);
 link[1][2]=link[3][0]=1;
 const d=closure(sides,link,0);
 assert.equal(d.cycles,1);assert.equal(d.groups.length,1);
});
test('an edit can remove an entire suffix and a repeated edit need not restore it',()=>{
 let notRestored=0;
 for(let n=1;n<=8;n++){
   const path=Array.from({length:n},(_,i)=>i);
   for(let p=0;p<=n;p++)for(let k=0;k<n;k++){
     const a=extension([path],[p],k).next;
     assert.equal(a[0],p<=k?k+1:k);
     const b=extension([path],a,k).next;
     if(b[0]!==p)notRestored++;
     for(let goal=0;goal<=n;goal++){
       const repair=correction({paths:[path]},{extent:a},{extent:[goal]});
       assert.equal(repair.length,Number(goal!==a[0]));
       if(repair.length)assert.equal(extension([path],a,repair[0]).next[0],goal);
     }
   }
 }
 assert(notRestored>0);
});
test('a bent path counts logical positions, cursor movement preserves content',()=>{
 const g=sites(3,2);
 const cfg={paths:[[0,3,4,1],[5,2]],x:[2,1,0],y:[1,2],g};
 const s={extent:[0,0],show:{active:[]}};
 const a=operate(cfg,s,{d:6,p:[1,1]});
 assert.deepEqual(a.extent,[3,0]);
 assert(a.show.complete);
 assert.deepEqual(loads(g,a.show.active),{x:cfg.x,y:cfg.y});
 const b=operate(cfg,a,{d:3});
 assert.equal(b.focus,3);assert.deepEqual(b.extent,a.extent);
 const c=operate(cfg,b,{d:5});
 assert.deepEqual(c.extent,[1,0]);
 assert.deepEqual(delta(b,c).removed,[3,4]);
 assert(!c.show.complete);
 assert.deepEqual(a.extent,[3,0]);
});
test('a source can turn, and a distinct piece may remain disconnected until a later change',()=>{
 const g=sites(3,1);
 const cfg={root:0,sense:1,tree:true,sides:g.sides,g};
 const start={ports:[[1,0,0,0],[1,0,1,0],[0,0,0,1]],show:{active:[0]}};
 const prep=operate(cfg,start,{d:6,p:[1,0]});
 assert.deepEqual(prep.show.active,[0]);
 const end=operate(cfg,prep,{d:6,p:[0,0]});
 assert.deepEqual(delta(prep,end).added,[1,2]);
 assert(end.show.complete);
 assert.deepEqual(correction(cfg,start,end),[0,1]);
 assert.equal(correction(cfg,start,{ports:[[1,1,0,0],...start.ports.slice(1)]}),undefined);
 for(const p of start.ports)for(let i=0;i<4;i++)assert.deepEqual(spin(spin(p,i),-i),p);
});
test('a new sign is learned after observation and contradicting evidence is recorded',()=>{
 const map=new Map();
 assert.equal(feedback([-1,-1,0],[6,6,2],map,true).predicted,0);
 assert.equal(feedback([1,0,-1],[8,2,6],map,false).predicted,2);
 assert.equal(map.size,2);
 const mismatch=feedback([0,1],[6,8],map,true);
 assert.deepEqual(mismatch.contradictions,[0]);
 assert.equal(map.get(0),2);
 assert.equal(map.get(1),8);
});
