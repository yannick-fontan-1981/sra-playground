import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {basis} from '../../src/gsa/factors/basis.mjs';
import {transverse} from '../../src/gsa/factors/routes.mjs';
import {calibration,Calibration} from '../../src/gsa/factors/calibration.mjs';
import {Contributions,explain,arrange,readout,preimages,satisfied,operation} from '../../src/gsa/factors/superposition.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const menus=[3,4,6];
test('inverting sparse signed effects agrees with a separate exhaustive enumeration',()=>{
 for(let i=1;i<7;i++){
   const table=range(i).map(j=>range(j%3+2).map(v=>[j%2?v-1:1-v,v%2,(j+v)%3-1]));
   const assignments=table.reduce((a,t)=>a.flatMap(p=>t.map((_,k)=>p.concat(k))),[[]]);
   for(const relation of ['direction','sum'])for(const target of [[0,null,0],[1,1,null],[-1,0,-1],[9,0,0]]){
     const wanted=assignments.filter(values=>{
       const contributions=target.map((_,k)=>values.reduce((n,v,j)=>n+table[j][v][k],0));
       return contributions.every((n,j)=>target[j]==null||target[j]===(relation==='sum'?n:Math.sign(n)));
     }).map(t=>t.join());
     const truth=preimages({table,target},relation);
     assert.deepEqual(truth.result,new Set(wanted));
   }
 }
 assert.equal(preimages({target:[null],table:[[[1],[2]]]},'sum',1),undefined);
});

test('only signs have preimages in a directional reading, including fractional magnitudes',()=>{
 const data={table:[[[0],[-.25],[.5]]]};
 for(const [value,keys]of [[2,[]],[1,['2']],[-1,['1']],[0,['0']],[null,['0','1','2']]]){
   assert.deepEqual(preimages({...data,target:[value]},'direction').result,new Set(keys));
 }
});

test('a setting shared by multiple outputs can require breaking an initial equality',()=>{
 const table=[[[0,0],[1,1]],[ [0,0],[-1,0] ]];
 const controls=[{command:{d:3},delta:[1,0]},{command:{d:4},delta:[0,1]}];
 const m={table,target:[0,1],controls},s={values:[0,0],measures:[0,0]};
 const [h]=explain(m,s);
 assert(h);
 assert.equal(arrange(m,s,h,1),undefined);
 const r=arrange(m,s,h,2);
 assert.equal(r.path.length,2);
 const future=r.path[0].edge.state;
 assert.notEqual(readout(table,future.values,h.relation)[0],m.target[0]);
 assert(satisfied(m.target,readout(table,r.path[1].edge.state.values,h.relation)));
 assert.deepEqual(operation(m,s,controls[0],new Map([[controls[0],[1,1]]])).values,[1,1]);
 assert(!explain(m,{...s,measures:[2,0]}).length);
});

function fixture(w,h){
 const rows=range(h).map(()=>range(w).map(()=>0));
 function block(x,y,a,b,ink){
   for(let i=y;i<y+b;i++)rows[i].fill(ink,x,x+a);
 }
 return {rows,block};
}
function signal(offset=0,target=3){
 const {rows,block}=fixture(36,34);
 block(1,1,6,4,8);block(2,2,4,2,1);block(10,2,4,2,2);
 const shape=[0,1,3,2],other=[2,0,2,1,0,1];
 for(let i=0;i<36;i++){
   const h=shape[(36+i-offset)%4],k=other[i%6];
   block(i,10-h,1,h,1);
   block(i,17-k,1,k,2);
 }
 block(0,18,36,13,9);
 block(11,28,5,1,3);block(11,20,1,8,4);block(15,20,1,8,4);
 const level=shape[(36+13-offset)%4]+other[13%6];
 block(12,28-level,3,level,1);block(9,28-target,2,1,5);block(16,28-target,2,1,5);
 return scan(rows);
}
test('a phase proposal survives the exchange of axes, reversed readings and an unseen palette',()=>{
 const s=signal(),v=signal(-1);
 for(const [facing,cross] of [[4,2],[4,1],[3,1],[2,4],[1,3]]){
   const f=basis({facing,cross},s.w,s.h);
   const turn=t=>scan(f.view(t).rows.map(row=>row.map(i=>(3*i+2)%16)));
   const menu=menus.map(d=>f.command({d},true).d);
   const study=new Contributions(),p=study.propose(turn(s),menu,3);
   assert.equal(p?.proof.remaining,1);
   assert.equal(p.terminal,true);
   assert.deepEqual(p.command,f.command({d:3},true));
   assert(study.effect(turn(v),p));
 }
 assert.equal(new Contributions().propose(signal(0,7),menus,10),undefined);
});

test('a false terminal assertion is withdrawn when the measurement arrives without credit',()=>{
 const m=new Contributions(),s=signal(),trial=m.propose(s,menus,2);
 const change=m.observe(s,signal(-1),trial.command,false,trial);
 assert(change.removed>0);
 assert(!change.ok);
 assert.equal(m.errors,1);
 assert.equal(m.effects.size,0);
 assert.equal(m.refused.size,0);
 assert.equal(m.propose(signal(-1),menus,5),undefined);
});

test('an orthogonal beam preserves its entire menu and the order inside each axis',()=>{
 const input=[1,2,3,4,5,-1,-2].map(command=>({command}));
 assert.deepEqual(transverse(input).map(t=>t.command),[3,4,1,2,5,-1,-2]);
 assert.deepEqual(transverse(transverse(input)),input);
 assert(!transverse(input.slice(1)));
 const flags=configuration('factoredindicationwithoutcontributionscoverordercalibration');
 assert(flags.noCoverOrder&&flags.noCalibration&&flags.noContributions);
});

function twins(direction=-1,matching=true){
 const {rows,block}=fixture(36,31);
 for(const [x,y,p]of [[2,2,14],[3,19,8]]){
   block(x,y,1+2*p,1+p,8);
   if(p===8)block(x+p,y+3,1,3,5);
   for(let i=0;i<2;i++){
     const a=x+p*(i+.5),b=y+p/2,f=i?-1:1;
     block(x+1+p*i,y+1,p-1,p-1,7);
     if(p===14){
       block(a+3*f-2,b-2,5,5,4);block(a+3*f-1,b-1,3,3,7);
     }
     block(a+(p===14?3:1)*direction*f-1,b-1,3,3,i&&p===8&&!matching?6:1+i);
   }
 }
 return scan(rows);
}
test('paired illustrations explain opposite influences across scales and reject an unmatched pairing',()=>{
 const a=new Contributions(),trial=a.propose(twins(),[6],1);
 assert.equal(trial?.proof.kind,'relations');
 assert.deepEqual(trial.command,{d:6,p:[11,23]});
 assert.deepEqual(trial.proof.observed,[-1,0,1,0]);
 assert.deepEqual(trial.proof.projection,[1,0,-1,0]);
 assert(a.effect(twins(1),trial));
 assert.equal(new Contributions().propose(twins(-1,false),[6],2),undefined);
});

function dial(energy=false,extra=false){
 const {rows,block}=fixture(40,26);
 block(0,19,40,7,6);
 block(3,21,13,1,1);block(16,21,1,3,4);block(17,21,14,1,2);
 block(3,24,4,1,2);block(8,24,4,1,2);
 block(12,6,3,3,4);
 if(extra)block(27,10,3,3,4);
 if(energy)block(17,21,2,1,1);
 return scan(rows);
}
test('a paired mark licenses one adjustment and only a measured response licenses the second experiment',()=>{
 const s=dial(),n=dial(true);
 const a=new Calibration(),entry=a.propose(s,menus,2);
 assert.equal(entry.command.d,4);
 assert(a.effect(n,entry));
 assert(a.observe(s,n,entry.command,false,entry).ok);
 assert.deepEqual(a.propose(n,menus,1).command,{d:6,p:[13,7]});
 assert(!calibration(dial(false,true),menus));
 assert(!calibration(dial(),[3,4]));
 a.boundary();
 const trial=a.propose(s,menus,2);
 assert(!a.observe(s,s,trial.command,false,trial).ok);
 assert(!a.propose(s,menus,1));
});

test('a shared input can drive several contours without a selector or a click',()=>{
 const rows=signal().rows.map(row=>row.slice());
 rows[1].fill(0);rows[4].fill(0);
 for(const y of [2,3]){rows[y][1]=0;rows[y][6]=0}
 const s=scan(rows),menu=[3,4];
 assert(!new Contributions().propose(s,menu,4));
 const study=new Contributions({vectorLaws:true});
 const p=study.propose(s,menu,4);
 assert.equal(p.proof.shared,true);assert.equal(p.proof.remaining,2);
 assert(p.proof.projected.every(x=>x>0));assert(menu.includes(p.command.d));
});
