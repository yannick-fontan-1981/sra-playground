// Offline observations only. No replay or training IO in the runtime.
import {dispatcher} from './native.mjs';
import {readdirSync,readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const [reference,oracles,out,only]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const demos=new Map();
function add(code,l,actions,source){
 const key=code+'/'+l;
 if(actions?.length&&(!demos.has(key)||demos.get(key).actions.length>actions.length))
   demos.set(key,{actions,source});
}
for(const f of readdirSync(oracles,{recursive:true}).filter(f=>f.endsWith('manual_oracle.json')).sort()){
 const d=read(join(oracles,f));
 add(d.game_code,d.level,d.actions.map(t=>({id:+t.action_ref.slice(6),data:t.data})),'manual');
}
for(let i=2;i<=25;i++){
 const c='SS'+String(i).padStart(2,'0');
 for(const t of read('experiments/sinking-star-'+c.toLowerCase()+'/tests/witnesses.json'))
   add(c,t.level,t.actions.map(a=>typeof a==='number'?{id:a}:a),'author');
}
for(const t of read('docs/games/hdl2-witnesses.json').levels)
 add('HDL2',t.level,t.actions.map(a=>a.action?{id:a.action,data:{x:a.x,y:a.y}}:{id:a}),'author');
// Native validation path, interpreted offline. No witness is imported by the agent.
const packed=readFileSync('tests/ss01-routes.ts','utf8').match(/"[UDLRXC0-9]+"/g);
for(const [i,line] of packed.entries()) add('SS01',i+1,
 [...JSON.parse(line).replace(/([A-Z])(\d+)/g,(_,c,n)=>c.repeat(+n))].map(c=>({id:' UDLRXC'.indexOf(c),cycle:c==='C'})),'author');
// The authored two-phase demonstration is only available in the standalone
// test. Decode literal public inputs offline without executing test code.
const fixture=readFileSync('experiments/sic-g03-r04/arc3-v3/test.mjs','utf8');
const inputs=['probe','pick'].map(k=>{
 const [,right,left,y]=fixture.match(new RegExp('const '+k+'=i=>act\\(i\\?(\\d+):(\\d+),(\\d+)'));
 return digit=>({id:6,data:{x:Number(+digit?right:left),y:+y}});
});
for(const [i,pair] of JSON.parse(fixture.match(/const witness=(.*);/)[1].replaceAll("'",'"')).entries())
 add('PRSM',i+1,pair.flatMap((word,k)=>Array.from(word,inputs[k])),'author');
mkdirSync(out,{recursive:true});
const files=readdirSync(reference,{recursive:true}).filter(f=>f.startsWith('intentions-after-')&&f.endsWith('.json')).sort();
const view=b=>({frame:b.frame,level:b.level,levelsCompleted:b.levelsCompleted,state:b.state,availableActionIds:b.availableActionIds});
const compact=b=>b.frame.map(row=>row.map(p=>p.toString(16)).join('')).join('');
for(const file of files){
 const {receipt:r,sha256}=read(join(reference,file));
 if(hash(r)!==sha256)throw Error(file);
 const code=r.code;
 if(only&&!only.split(',').includes(code))continue;
 const path=join(out,code+'.json.gz');
 if(existsSync(path)&&!only)continue;
 const traces=[];
 let live,continuation;
 for(let l=1;l<=r.levels;l++){
  const ref=r.steps.filter(s=>s.level===l);
  const demo=demos.get(code+'/'+l);
  const recorded=ref.map(t=>({id:t.action,data:t.point}));
  const choices=[...(demo?[demo]:[]),...(recorded.length?[{source:'autonomous',actions:recorded}]:[]),{source:'probe'}];
  let best;
  for(const option of choices){
   const engine=live??dispatcher(r.seed);live=undefined;
   try{
    let b=continuation??await engine.send({type:'load',code,level:l});continuation=undefined;
    const previous=b.levelsCompleted;
    if(b.level!==l)throw Error('level not accessible '+b.level);
    const trace={code,l,source:option.source,won:false,steps:[]};
    const actions=option.actions??b.availableActionIds.filter(id=>id>=1&&id<=6).map(id=>({id}));
    for(let i=0;i<Math.min(actions.length,option.actions?9999:6);i++){
     let {id,data,cycle}=actions[i];
     if(!b.availableActionIds.includes(id))break;
     if(!cycle&&id===6&&!Number.isInteger(data?.x)){
       const freq=new Map();for(const p of b.frame.flat())freq.set(p,(freq.get(p)??0)+1);
       const color=[...freq].sort((a,b)=>a[1]-b[1])[0][0];
       const y=b.frame.findIndex(row=>row.includes(color));data={x:b.frame[y].indexOf(color),y};
     }
     const row={grid:compact(b),allowed:b.availableActionIds,id,data:id===6?data:undefined,cycle};
     b=await engine.send(cycle?{type:'nextMerchant'}:{type:'action',actionId:id,data});
     if(option.source==='autonomous'&&hash(view(b))!==ref[i].after)break;
     trace.steps.push(row);
     if(b.levelsCompleted>previous||b.level>l||b.state==='WIN'){
       trace.won=true;
       if(b.level===l+1&&l<r.levels){live=engine;continuation=b}
       break;
     }
     if(b.state==='GAME_OVER')break;
    }
    trace.end=compact(b);
    if(trace.won||!best||trace.steps.length>best.steps.length)best=trace;
    if(best.won||best.steps.length&&option.source!=='manual'&&option.source!=='author')break;
   }catch(e){console.log('ERROR',code,l,option.source,e.message.slice(0,120))}
   finally{if(!live)engine.close()}
  }
  traces.push(best??{code,l,source:'unavailable',steps:[],won:false});
 }
 writeFileSync(path,gzipSync(JSON.stringify(traces)));
 console.log(code,traces.filter(t=>t.won).length+'/'+r.levels,traces.reduce((n,t)=>n+t.steps.length,0),traces.filter(t=>!t.steps.length).length);
}