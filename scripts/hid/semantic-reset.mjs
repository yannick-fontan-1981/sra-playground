// Diagnose a failed rival comparison using the same erroneous command
// after a shorter arrival at the same visible focus configuration.
import {dispatcher} from './native.mjs';
import {readWords,focus} from '../../src/gsa/semantic-relations.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const [src,alt,root]=process.argv.slice(2);
const {records}=JSON.parse(readFileSync('docs/hid/HID-09/rivals.json'));
for(const [code,level,step,branch,rule,verdict] of records){
 if(verdict!=='neither'||rule!=='reset'||branch!=='alternative')continue;
 const file=readdirSync(root,{recursive:true}).find(p=>p.startsWith('semantic-E-')&&p.endsWith(code+'.json'));
 const receipt=JSON.parse(readFileSync(join(root,file))).receipt;
 const load=dir=>JSON.parse(gunzipSync(readFileSync(join(dir,code+'.json.gz'))))[level-1];
 const t=load(src),wrong=load(alt)[step-1],short=receipt.steps.filter(v=>v.level===level).map(v=>v.action).slice(0,-1);
 const long=t.steps.slice(0,step-1).map(s=>s.id);
 const e=dispatcher(parseInt(createHash('sha256').update('I1/'+code).digest('hex').slice(0,8),16));
 try{
  for(const path of [short,long]){
    const initial=await e.send({type:'load',code,level});
    const words=readWords(initial.frame);
    const run=id=>e.send({type:'action',actionId:id});
    let b=initial;
    for(const id of path)b=await run(id);
    const y=await run(wrong.id);
    const view=b=>words.map(w=>focus(b.frame,w));
    const grid=b=>b.frame.flat().map(p=>p.toString(16)).join('');
    if(path===long)assert.equal(grid(y),wrong.grid);
    console.log(code,level,path.length+1,view(b),wrong.id,view(y),grid(initial)===grid(y),y.state);
  }
 }finally{e.close()}
}
