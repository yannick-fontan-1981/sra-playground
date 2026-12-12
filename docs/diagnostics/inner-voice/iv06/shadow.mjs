// Exploratory only, AFTER opening the results. Test the simplest exchange
// prediction at ticket issue. Never touch an offer, guard or family memory.
import {registerHooks} from 'node:module';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {laboratory} from './lab.mjs';
import {regulator} from './obligations.mjs';
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const tile=(rows,[x,y],{pitch:p,phase:[a,b]})=>rows.slice(b+y*p,b+y*p+p).flatMap(r=>r.slice(a+x*p,a+x*p+p));
const learned=[],predictions=[];
let pending;
globalThis.predictSwap=(p,rows)=>{
  pending=null;
  const {facts:f,shape}=p;
  const axis=f.directions?.find(x=>x.action===p.command)?.axis;
  if(!axis||!f.from||!shape||f.select!==undefined)return;
  const signature=JSON.stringify([p.before.split(':revision:')[0],f.actor,shape.pitch,shape.mask]);
  const prior=learned.filter(x=>x.signature===signature);
  const [dx,dy]=axis,[u,v]=f.from;
  const targets=[];
  for(let y=0;shape.phase[1]+(y+1)*shape.pitch<=rows.length;y++)
    for(let x=0;shape.phase[0]+(x+1)*shape.pitch<=rows[0].length;x++){
      if((x-u)*dy!==(y-v)*dx||(x-u)*dx+(y-v)*dy<=0)continue;
      const pattern=tile(rows,[x,y],shape),source=prior.find(r=>eq(pattern,r.pattern));
      if(source)targets.push({source:source.at,target:[x,y],pattern});
    }
  if(targets.length!==1){pending={signature};return;}
  const [option]=targets;
  const prediction={at:p.n,source:option.source,from:f.from,command:p.command,
    native:f.to??null,predicted:option.target};
  predictions.push(prediction);
  pending={signature,prediction};
};
globalThis.checkSwap=(p,e,b,a)=>{
  if(!pending)return;
  const {signature,prediction}=pending;
  pending=null;
  const valid=e.from&&e.to&&eq(e.from,p.facts.from)&&!eq(e.from,e.to)&&!e.otherChanges?.length;
  const pattern=valid&&tile(b,e.to,p.shape);
  const exchanged=!!valid&&new Set(pattern).size>1&&eq(pattern,tile(a,e.from,p.shape));
  if(prediction)Object.assign(prediction,{actual:e.to,confirmed:exchanged&&eq(prediction.predicted,e.to)});
  if(exchanged&&!learned.some(x=>x.signature===signature&&eq(x.pattern,pattern)))
    learned.push({signature,at:p.n,pattern});
};
const hook=registerHooks({load(url,context,next){
  const r=next(url,context);
  if(url.endsWith('/iv05/ss11-native.mjs')){
    const src=String(r.source);
    assert.equal(src.split("observe('prepare',beforeAct);").length,2);
    assert.equal(src.split("observe('acquire',effect);").length,2);
    r.source=src.replace("observe('prepare',beforeAct);","globalThis.predictSwap(beforeAct,board.frame); observe('prepare',beforeAct);")
      .replace("observe('acquire',effect);","observe('acquire',effect); globalThis.checkSwap(iv,effect,draft.before.frame,board.frame);");
  }
  return r;
}});
const r=await laboratory(regulator({info:true,cost:true,memory:true,write:true}));
hook.deregister();
const out={trace:r.trace,learned:learned.map(({at,pattern})=>({at,pattern})),predictions};
assert.ok(predictions.every(p=>p.source<p.at&&typeof p.confirmed==='boolean'));
console.log(out);
writeFileSync(process.argv[2]+'/shadow.json',JSON.stringify(out,null,1)+'\n');
