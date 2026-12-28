// Measure separately the executable checks of an extended model and
// its reasoning principle. This is NOT a measure of transfer or usage.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {run} from 'node:test';
import {createHash} from 'node:crypto';
import {basename} from 'node:path';
import {pathToFileURL} from 'node:url';

const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const doc=p=>JSON.parse(read('docs/unified/distillation/'+p+'.json'));
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function corpus(){
  const register=doc('active-hid');
  const initial=doc('widening');
  const pairs=initial.concat(register.extensions.flatMap(({code,proof})=>{
    const admission=doc('admissions/'+code);
    if(proof!==admission.session)throw Error('Stale admission '+code);
    return admission.links.map(t=>({...t,origin:code+'/'+t.index}));
  }));
  if(pairs.length!==register.totals.models||pairs.length!==register.totals.principles||
    new Set(pairs.map(p=>p.origin)).size!==pairs.length)throw Error('Incomplete register');
  return pairs.map(({model,principle,origin},i)=>{
    if(!model||!principle)throw Error('Incomplete pair '+origin);
    return {id:'W'+String(i+1).padStart(3,'0'),origin,initial:i<initial.length,contract:digest([origin,model,principle])};
  });
}
export function attach(pairs,events){
  const rows=pairs.map(p=>({...p}));
  const lookup=new Map(rows.map(t=>[t.id,t]));
  let tests=0;
  for(const event of events){
    const {name,file,skip,todo}=event;
    if(skip||todo)throw Error('Unexecuted check '+name);
    tests++;
    if(!/^W\d/.test(name))continue;
    const entry=/^(W\d{3}) ([MP]) · (.+)$/.exec(name);
    const row=lookup.get(entry?.[1]),side=entry?.[2];
    if(!row||row[side])throw Error('Unknown or repeated claim '+name);
    row[side]={file:basename(file),check:entry[3]};
  }
  const summary=xs=>({pairs:xs.length,models:xs.filter(x=>x.M).length,
    principles:xs.filter(x=>x.P).length,both:xs.filter(x=>x.M&&x.P).length});
  return {tests,initial:summary(rows.filter(x=>x.initial)),additional:summary(rows.filter(x=>!x.initial)),
    total:summary(rows),pending:rows.filter(x=>!x.M||!x.P).map(x=>x.id),
    checked:rows.filter(x=>x.M||x.P)};
}

export async function verify(){
  const files=readdirSync('tests/unified').filter(k=>/^expansion-[a-z-]+\.test\.mjs$/.test(k))
    .sort().map(k=>'tests/unified/'+k);
  const events=[],failed=[];
  for await(const {type,data} of run({files,concurrency:2})){
    if(type==='test:fail')failed.push(data.name);
    if(type==='test:pass')events.push(data);
  }
  if(!files.length||failed.length||!events.length)throw Error('Check failures '+failed.join(','));
  const suite=Object.fromEntries(files.map(f=>[basename(f),digest(read(f))]));
  const pairs=corpus();
  return {scope:'paired executable checks, independent of pilot activity or blind transfer',
    contracts:digest(pairs),suite,...attach(pairs,events)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,name]=process.argv.slice(2);
  const result=await verify();
  if(mode==='--save'||mode==='--check'){
    if(!/^U\d+[a-z]*$/.test(name))throw Error('Expected an evidence label');
    const file='docs/unified/evidence/'+name+'-expansion.json';
    const body=JSON.stringify(result,null,2)+'\n';
    if(mode==='--save')writeFileSync(file,body);
    else if(read(file)!==body)throw Error('Expansion evidence differs');
  }else if(mode)throw Error('Unsupported option');
  const {initial,additional,total,tests}=result;
  console.log({tests,initial,additional,total});
}
