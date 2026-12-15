// Isolate forecast cost from image extraction, candidate search and assertion time.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { forecast, budget } from '../03/forecast.mjs';
import { tracker } from '../06/transfer.mjs';
import { gridPermanence } from '../../../../src/sic/algebra/grid-permanence.ts';
import { runForecast } from '../../../../src/sic/algebra/procedures.ts';

const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const {warmups,rounds}=read('../06/protocol.json').benchmark;
const queries=[];
for(const code of read('protocol.json').training){
  const observer=tracker(gridPermanence(),undefined,{evaluate(h,q,b){
    queries.push([h,q,b]);
    return forecast(h,q,b);
  }});
  for(const line of readFileSync(join(process.argv[2],code+'.public'),'utf8').trim().split(/\r?\n/)){
    const row=JSON.parse(line);
    observer.prepare(row,row.before).end(row.after);
  }
}
const samples={original:[],shared:[]};
const versions={original:forecast,shared:(h,q,b)=>runForecast(h,q,b,budget).result};
for(let i=-warmups;i<rounds;i++){
  const order=Object.keys(versions);
  if(i%2)order.reverse();
  for(const name of order){
    const run=versions[name];
    for(const [h,q,b] of queries){
      const start=performance.now();
      run(h,q,b);
      const us=1000*(performance.now()-start);
      if(i>=0)samples[name].push(us);
    }
  }
}
const results={node:process.version,queries:queries.length,warmups,rounds};
for(const [name,values] of Object.entries(samples)){
  values.sort((a,b)=>a-b);
  const at=p=>Math.round(values[Math.ceil(p*values.length)-1]);
  results[name]={medianUs:at(.5),p95Us:at(.95)};
}
console.log(JSON.stringify(results));
