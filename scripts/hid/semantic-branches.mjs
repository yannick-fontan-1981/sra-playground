// Teacher only. Execute a second intervention from the same public state.
// Use native rollback, compare the restored observation, and verify the
// factual successor as well. Engines without undo replay the prefix instead.
import {dispatcher} from './native.mjs';
import {readdirSync,readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

const [src,out,slot='0',count='1',only='']=process.argv.slice(2);
const games=readdirSync(src).filter(f=>f.endsWith('.json.gz')).sort().map(f=>({code:f.split('.')[0]}));
const seed=c=>parseInt(createHash('sha256').update('I1/'+c).digest('hex').slice(0,8),16);
const grid=b=>b.frame.map(row=>row.map(p=>p.toString(16)).join('')).join('');
const same=(a,b)=>a.id===b.id&&a.data?.x===b.data?.x&&a.data?.y===b.data?.y&&!!a.cycle===!!b.cycle;
const act=a=>a.cycle?{type:'nextMerchant'}:{type:'action',actionId:a.id,data:a.data};
const command=({id,data,cycle})=>({id,data,cycle});
function alternative(s,next) {
 if(next&&s.allowed.includes(next.id)&&!same(s,next))return {...command(next),test:'omit'};
 if(s.id<=4){
   const inverse=((s.id-1)^1)+1;
   if(s.allowed.includes(inverse))return {id:inverse,test:'reverse'};
 }
 if(s.id===6&&s.data){
   const {x,y}=s.data,p=x+y*64;
   let best=-1,cost=Infinity;
   for(let q=0;q<s.grid.length;q++) {
     const d=Math.max(Math.abs(q%64-x),Math.abs((q>>6)-y));
     if(d<6||s.grid[p]!==s.grid[q])continue;
     let diff=0;
     for(const a of [-64,64,-1,1,-65,65,-63,63])if(s.grid[p+a]!==s.grid[q+a])diff++;
     if(diff*100+d<cost){cost=diff*100+d;best=q}
   }
   return {id:6,data:best<0?{x:63-x,y:63-y}:{x:best%64,y:best>>6},test:best<0?'reflect':'analog'};
 }
 const id=s.allowed.find(n=>n!==s.id&&n!==6&&n!==7)??s.allowed.find(n=>n!==s.id);
 assert(id);
 return {id,data:id===6?{x:31,y:31}:undefined,test:'substitute'};
}
mkdirSync(out,{recursive:true});
for(const [index,{code}] of games.entries()){
 if(only?!only.split(',').includes(code):index%Number(count)!==+slot)continue;
 const target=join(out,code+'.json.gz');
 if(!only&&existsSync(target))continue;
 const traces=JSON.parse(gunzipSync(readFileSync(join(src,code+'.json.gz'))));
 const result=[];let resets=0;
 const e=dispatcher(seed(code));
 try{
  let campaign;
  for(const [level,t] of traces.entries()){
   let start=t.l;
   let prefix=[];
   const reconstruct=async()=>{
     let b=await e.send({type:'load',code,level:start});
     for(const a of prefix)b=await e.send(act(a));
     resets++;
     return b;
   };
   let b;
   if(campaign?.b.level===t.l&&grid(campaign.b)===t.steps[0].grid){
     ({start,prefix,b}=campaign);
   }else try{b=await reconstruct()}catch{}
   if(!b||grid(b)!==t.steps[0].grid||b.level!==t.l){
     start=1;prefix=traces.slice(0,level).flatMap(u=>u.steps);b=await reconstruct();
   }
   const seq=[];
   for(const [j,s] of t.steps.entries()){
    const id=code+'/'+t.l+'/'+j;
    assert.equal(b.level,t.l,id);
    assert(grid(b)===s.grid,id+' prefix');
    const credit=b.levelsCompleted, expected=t.steps[j+1]?.grid??t.end;
    const a=alternative(s,t.steps[j+1]);
    assert(!same(a,s)&&b.availableActionIds.includes(a.id),id+' alternative');
    const alt=await e.send(act(a));
    const altWon=alt.levelsCompleted>credit||alt.level>t.l||alt.state==='WIN';
    let back;
    if(alt.canUndo)try{back=await e.send({type:'undo'})}catch{}
    if(!back||grid(back)!==s.grid||back.level!==t.l||back.levelsCompleted!==credit||
       String(back.availableActionIds)!==String(b.availableActionIds))back=await reconstruct();
    assert(grid(back)===s.grid&&back.level===t.l,id+' restored');
    let actual=await e.send(act(s));
    if(grid(actual)!==expected){
      await reconstruct();actual=await e.send(act(s));
    }
    assert(grid(actual)===expected,id+' successor');
    const won=actual.levelsCompleted>credit||actual.level>t.l||actual.state==='WIN';
    assert.equal(won,t.won&&j===t.steps.length-1,id+' credit');
    seq.push({...a,grid:grid(alt),won:altWon});
    prefix.push(s);b=actual;
   }
   campaign=t.won?{start,prefix,b}:undefined;
   result.push(seq);
  }
  writeFileSync(target,gzipSync(JSON.stringify(result)));
  console.log(code,result.flat().length,resets);
 }catch(err){console.log('ERROR',code,err.message.slice(0,120),err.stack.split('\n')[1]?.slice(0,140))}
 finally{e.close()}
}