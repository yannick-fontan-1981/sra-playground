// Offline, inside each test process only. We never inspect the game server
// or an autonomous run. A function hit is a binding, not causal evidence.
import {Session} from 'node:inspector';
import {beforeEach,afterEach,after} from 'node:test';
import {fileURLToPath} from 'node:url';
import {appendFileSync,readFileSync} from 'node:fs';
import {resolve,relative,join} from 'node:path';
import {promisify} from 'node:util';

const folder=process.env.GSA_TEST_FUNCTIONS;
if(folder){
  const session=new Session();
  session.connect();
  const post=promisify(session.post.bind(session)),locations=new Map();
  const base=resolve('src/gsa');
  let started=false;
  beforeEach(async()=>{
    if(!started){
      await post('Profiler.enable');
      await post('Profiler.startPreciseCoverage',{callCount:true,detailed:false});
      started=true;
    }
    await post('Profiler.takePreciseCoverage');
  });
  afterEach(async t=>{
    const {result}=await post('Profiler.takePreciseCoverage');
    if(!/^W\d{3} [MP] · /.test(t.name))return;
    const hits=new Map();
    for(const entry of result){
      if(!entry.url.startsWith('file:'))continue;
      const file=fileURLToPath(entry.url),path=relative(base,file).replaceAll('\\','/');
      if(path.startsWith('..')||!path.endsWith('.mjs'))continue;
      for(const f of entry.functions){
        const span=f.ranges[0];
        if(!span?.count||!f.functionName)continue;
        if(!locations.has(file))locations.set(file,readFileSync(file,'utf8'));
        const line=locations.get(file).slice(0,span.startOffset).split('\n').length;
        const symbol=path.slice(0,-4)+'#'+f.functionName+'@'+line;
        hits.set(symbol,(hits.get(symbol)??0)+span.count);
      }
    }
    const methods=[...hits.keys()].sort();
    const item={name:t.name,methods};
    appendFileSync(join(folder,process.pid+'.ndjson'),JSON.stringify(item)+'\n');
  });
  after(async()=>{
    if(started)await post('Profiler.stopPreciseCoverage');
    session.disconnect();
  });
}
