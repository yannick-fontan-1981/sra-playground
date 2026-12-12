import {createReadStream,readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {measureComponentTranslations} from '../src/sic/observed-translation.ts';
const baseline = JSON.parse(readFileSync('reader/fields.json'));
const candidate = JSON.parse(readFileSync('revised/fields.json'));
const losses={};
for(const [i,a] of baseline.entries()){
  const b=candidate[i];
  if(!b||a.game!==b.game||a.n!==b.n||a.before!==b.before||a.after!==b.after||a.command!==b.command)throw Error('public mismatch '+a.game+' '+a.n);
  for(const [j,f] of a.fields.entries())if(f.display.status==='composed_qualified'&&b.fields[j].display.status!=='composed_qualified'){
    const g=b.fields[j], k=[a.game,a.criterion,f.field,g.legacy===f.legacy,g.options[0]?.text===f.options[0]?.text].join('/');
    (losses[k]??=[]).push(a.n);
  }
}
console.log('LOST '+JSON.stringify(losses));
const targets={RSWP:[67,110],SS06:[103,104,105,405],SS09:[448,449,450],SS08:[334,335,336],GLOB:[31,79],LS20:[346,393]};
for await(const line of createInterface({input:createReadStream('revised/run.jsonl.audit.jsonl'),crlfDelay:Infinity})){
 const r=JSON.parse(line), game=r.code,n=r.sequence;
 if(r.kind!=='action'||!targets[game]?.includes(n))continue;
 const ch=r.summary?.choice, f=ch?.facts??{},check=r.receipt?.nativeCheck;
 const frames=r.publicAfter?.frames??[];
 const pick=['actor','select','from','to','relay','relayStep','kind','requirements','command','moving','step','index','hold','platform'];
 const facts=Object.fromEntries(pick.map(k=>[k,f[k]]));
 const trace=r.acquiredState?.trace??[];
 const pub=trace.flatMap((t,i)=>(t.recorded_returns??[]).filter(x=>x.action===n||x.sequence===n).map(x=>[i,x.action,x.sequence,Object.keys(x)]));
 const record={game,n,fields:Object.keys(f),matched:check?.matched,raw:check?.observationFacts,after:check?.observationRef,before:ch?.capturedAt?.observationRef,frames:frames.length,click:r.receipt?.clickPosition,pub,facts};
 if(game==='RSWP'){
   record.palette=r.publicBefore.palette;
   record.plan=r.decision?.resolutionEvidence?.choice?.facts?.requirements;
   record.cells=frames.map(frame=>[16,31,49].map(y=>frame.slice(y,y+3).flatMap(row=>row.slice(28,31)).join(',')));
 }
 if(game==='GLOB')record.movements=frames.slice(-5).map(frame=>measureComponentTranslations(r.publicBefore.frame,frame,p=>p.area>1&&p.area<1024).map(m=>[m.from.color,m.from.bbox,m.to.bbox]));
 console.log('WITNESS '+JSON.stringify(record).slice(0,14000));
}
