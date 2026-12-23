// Diagnostic after play: compare the pilot's command and a rival from
// exactly the same prefix. A new load reconstructs the alternative.
// No branch, receipt, objective, or outcome goes back into the pilot.
import {Inquiry} from '../../src/gsa/causal-inquiry.mjs';
import {dispatcher} from './native.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const [dir,out,slot='0',count='1']=process.argv.slice(2);
const paths=readdirSync(dir,{recursive:true}).filter(p=>p.startsWith('causal-focus-')&&p.endsWith('.json')).sort();
assert.equal(paths.length,86);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const view=({frame,level,levelsCompleted,state,availableActionIds})=>({frame,level,levelsCompleted,state,availableActionIds});
const command=t=>({action_ref:'ACTION'+t.action,data:t.point??{}});
const play=(e,c)=>e.send({type:'action',actionId:+c.action_ref.slice(6),data:c.data});
const dist=(v,u)=>v.reduce((s,x,i)=>s+(x-u[i])**2,0);
const mode=(h)=>({n:h.n,label:h.label,law:h.key});
function contrast(lab,b,c){
 const rows=b.rows;
 const a=lab.compare(b,c);
 const first=lab.keys(b,c)[2],options=[];
 for(const id of b.ids){
  if(id===7)continue;
  if(id!==6)options.push({action_ref:'ACTION'+id,data:{}});
  else{
   // Keep one representative per appearance, away from the chosen site.
   const sites=new Map();
   for(let y=1;y<rows.length-1;y+=2)for(let x=1;x<rows[y].length-1;x+=2){
    if(Math.max(Math.abs(x-c.data.x),Math.abs(y-c.data.y))<6)continue;
    const p={action_ref:'ACTION6',data:{x,y}},key=lab.keys(b,p)[2]+'/'+rows[y][x];
    if(!sites.has(key))sites.set(key,p);
   }
   options.push(...sites.values());
  }
 }
 let pick;
 for(const action of options){
  if(action.action_ref===c.action_ref&&action.action_ref!=='ACTION6')continue;
  const v=lab.compare(b,action);
  const rank=dist(a.best.p,v.best.p)+.01*Number(first!==lab.keys(b,action)[2]);
  if(!pick||rank>pick.rank)pick={action,rank,prediction:mode(v.best)};
 }
 assert(pick);
 return {chosen:mode(a.best),rival:mode(a.clock),...pick};
}
mkdirSync(out,{recursive:true});
for(const [i,f] of paths.entries()){
 if(i%Number(count)!==Number(slot))continue;
 const {receipt:r,sha256}=JSON.parse(readFileSync(join(dir,f)));
 assert.equal(hash(r),sha256);
 const e=dispatcher(r.seed),lab=new Inquiry();lab.boundary();
 try{
   const load=()=>e.send({type:'load',code:r.code,level:1});
   let packet=await load();assert.equal(hash(view(packet)),r.opening);
   const stop=Math.min(11,r.summary.levelStats[0].actions-1);
   for(let k=0;k<=stop;k++){
    const b={o:{frame_hash:hash(packet.frame)},rows:packet.frame,ids:packet.availableActionIds},c=command(r.steps[k]);
    const proposal=lab.before(b,c);
    const probe=k>=3||k===stop?contrast(lab,b,c):null;
    const chosen=probe&&(probe.rank>.04||k===stop);
    const actual=await play(e,c);
    assert.equal(hash(view(actual)),r.steps[k].after,r.code+'/'+k);
    lab.after(b,c,{rows:actual.frame},actual.levelsCompleted>0);
    assert.deepEqual(proposal,r.explanations[k]);
    if(!chosen){packet=actual;continue}
    let alt=await load();
    for(let j=0;j<k;j++)alt=await play(e,command(r.steps[j]));
    assert.equal(hash(view(alt)),hash(view(packet)));
    const other=await play(e,probe.action);
    const {effect}=await import('../../src/gsa/causal-inquiry.mjs');
    const second=other.levelsCompleted?{label:'credit'}:effect(alt.frame,other.frame,probe.action);
    const grids=[packet,actual,other].map(t=>t.frame.flat().map(p=>p.toString(16)).join(''));
    const delta=[...grids[1]].filter((p,j)=>p!==grids[2][j]).length;
    const record={code:r.code,step:k+1,prefix:hash(view(packet)),action:c,probe,actual:proposal.observed,
      alternative:second,delta,grids};
    writeFileSync(join(out,r.code+'.json'),JSON.stringify(record));console.log(r.code,k+1,delta);break;
   }
 }finally{e.close()}
}
