// Post-training audit. Reconstruct each selected prefix in a separate load.
// Equal-length comparisons, never use BA if B has already ended the level.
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
const act=a=>a.cycle?{type:'nextMerchant'}:{type:'action',actionId:a.id,data:a.data};
const book=JSON.parse(gunzipSync(readFileSync('docs/hid/HID-09/journal.json.gz')));
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
mkdirSync(out,{recursive:true});
for(const [index,{code}] of games.entries()){
 if(only?!only.split(',').includes(code):index%Number(count)!==+slot)continue;
 const target=join(out,code+'.json.gz');
 if(!only&&existsSync(target))continue;
 const traces=JSON.parse(gunzipSync(readFileSync(join(src,code+'.json.gz'))));
 const result=[];
 const e=dispatcher(seed(code));
 try{
  for(const [level,t] of traces.entries()){
   const rows=book[code][level].steps;
   const ids=new Set([rows.findIndex(r=>r.signs.ordered===1),rows.findIndex(r=>r.signs.ordered===0),
     rows.findIndex(r=>r.role==='pairFinish')]);
   for(const i of ids){
    if(i<0)continue;
    const r=rows[i],a=t.steps[i],b=t.steps[i+1];
    assert(r.test==='omit'&&b&&!r.w.credit?.[1]);
    const run=async campaign=>{
      let packet=await e.send({type:'load',code,level:campaign?1:t.l});
      if(campaign)for(const u of traces.slice(0,level))for(const cmd of u.steps)packet=await e.send(act(cmd));
      for(const s of t.steps.slice(0,i))packet=await e.send(act(s));
      return packet;
    };
    let prefix;
    try{prefix=await run(false)}catch{}
    if(!prefix||grid(prefix)!==a.grid||prefix.level!==t.l)prefix=await run(true);
    assert(prefix.level===t.l&&grid(prefix)===a.grid,code+' prefix '+level+'/'+i);
    let alt=await e.send(act(b));
    if(digest(grid(alt))!==r.hashes[2]){
      // A direct level load may hide a different campaign history.
      prefix=await run(true);
      assert(prefix.level===t.l&&grid(prefix)===a.grid,code+' campaign');
      alt=await e.send(act(b));
    }
    assert.equal(digest(grid(alt)),r.hashes[2],code+' B '+level+'/'+i);
    const probe={level:t.l,i,expected:r.role==='pairFinish'?'credit':r.signs.ordered?'different':'same'};
    if(!alt.availableActionIds.includes(a.id)||alt.level!==t.l||alt.levelsCompleted!==prefix.levelsCompleted||alt.state==='GAME_OVER'){
      result.push({...probe,outcome:'blocked'});continue;
    }
    const ba=await e.send(act(a)),ab=t.steps[i+2]?.grid??t.end;
    assert.equal(digest(ab),r.hashes[3]);
    const win=ba.levelsCompleted>prefix.levelsCompleted||ba.level>t.l||ba.state==='WIN';
    const delta=[...grid(ba)].filter((p,k)=>p!==ab[k]).length;
    const outcome=probe.expected==='credit'?(win?'bothWin':'onlyAB'):win?'onlyBA':delta?'different':'same';
    result.push({...probe,outcome,delta,hash:digest(grid(ba)),grid:grid(ba)});
   }
  }
  writeFileSync(target,gzipSync(JSON.stringify(result)));
  console.log(code,result.length);
 }catch(err){console.log('ERROR',code,err.message.slice(0,120),err.stack.split('\n')[1]?.slice(0,140))}
 finally{e.close()}
}
