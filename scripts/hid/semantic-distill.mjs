// Offline teacher. Compare do(A) to do(C), and, where C=B, do(A;B)
// to do(B). The latter contrast includes one extra time step.
import {laws,distill,context,poolContexts} from '../../src/gsa/semantic-laws.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';

const [src,alternatives,out]=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p));
const load=(dir,c)=>JSON.parse(gunzipSync(readFileSync(join(dir,c+'.json.gz'))));
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
const previous=read('docs/hid/HID-08/results.json').games;
const waves=read('docs/hid/HID-08-waves.json');
const order=Object.values(waves).flat();
assert.equal(new Set(order).size,137);
mkdirSync(out,{recursive:true});
const different=(a,b)=>{const d=[];for(let p=0;p<a.length;p++)if(a[p]!==b[p])d.push(p);return d};
function transport(x,y,id,d){
  const step=[0,-64,64,-1,1][id],pairs=[];
  const byInk=new Map();
  for(const p of d){
    if(!byInk.has(x[p]))byInk.set(x[p],{loss:[],gain:[]});
    if(!byInk.has(y[p]))byInk.set(y[p],{loss:[],gain:[]});
    byInk.get(x[p]).loss.push(p);byInk.get(y[p]).gain.push(p);
  }
  for(const [ink,{loss,gain}] of byInk){
    if(loss.length<2||loss.length!==gain.length||loss.length>512)continue;
    const offset=gain[0]-loss[0];
    if(!Number.isInteger(offset/step)||offset/step<=0)continue;
    if(loss.some((p,i)=>p+offset!==gain[i]||
      (id>2&&(p>>6)!==(gain[i]>>6))))continue;
    pairs.push([ink,loss[0],gain[0],loss.length]);
  }
  return pairs;
}

function predict(memory,s,c){
  const point=s.id===6&&s.data;
  const context=[s.allowed.join('.'),s.id,point?s.grid[point.x+64*point.y]:'-',c.test,c.id].join('/');
  const book=memory.get(context)??{};
  memory.set(context,book);
  const tests=[point?'linkedChange':null,point&&c.id===6?'pointContrast':s.id!==c.id?'commandContrast':null,
    s.id<=4?'directed':null,s.id<=4?'sharedMovement':null,
    ...c.test==='omit'?['ordered','retained']:[]].filter(Boolean);
  // First encounter: explicitly challenge the positive hypothesis.
  // Later: only earlier decisions for this context may set its polarity.
  const proposal={};
  for(const k of tests){
    const h=book[k]??={yes:0,n:0};
    proposal[k]=[Number(2*h.yes>=h.n),h.yes,h.n];
  }
  return {proposal,book};
}
function inspect(t,i,c,memory){
  const s=t.steps[i],x=s.grid;
  const {proposal,book}=predict(memory,s,c);
  const y=t.steps[i+1]?.grid??t.end,z=c.grid;
  const won=t.won&&i+1===t.steps.length;
  const two=c.test==='omit',ab=two?t.steps[i+2]?.grid??t.end:null;
  const won2=two&&t.won&&i+2===t.steps.length;
  if(two){
    const b=t.steps[i+1];
    assert(b&&c.id===b.id&&b.data?.x===c.data?.x&&b.data?.y===c.data?.y);
  }
  assert(x.length===4096&&y.length===4096&&z.length===4096);
  const change=different(x,y),contrast=different(y,z);
  const w={delta:change.length,contrast:contrast.length,common:change.length};
  const test={};
  const footprint=change.filter(p=>y[p]!==z[p]);
  w.common-=footprint.length;
  if(contrast.length)w.difference=contrast[0];
  if(won||c.won||won2)w.credit=[+won,+c.won,+won2];
  const distinct=won!==c.won||contrast.length>=2;
  for(const k of ['commandContrast','pointContrast'])if(k in proposal)test[k]=distinct;
  if(!won&&!c.won){
    if('linkedChange' in proposal){
      const radius=p=>Math.max(Math.abs(p%64-s.data.x),Math.abs((p>>6)-s.data.y));
      const near=footprint.filter(p=>radius(p)<=4),far=footprint.filter(p=>radius(p)>=10);
      w.near=[near.length,near[0]];w.far=[far.length,far[0]];
      test.linkedChange=near.length>=2&&far.length>=2;
    }
    if('directed' in proposal){
      w.moves=transport(x,y,s.id,change).filter(([,a,b])=>y[a]!==z[a]||y[b]!==z[b]);
      test.directed=w.moves.length>0;test.sharedMovement=w.moves.length>=2;
    }
    if(two&&!won2){
      const stay=footprint.filter(p=>ab[p]===y[p]);
      const enabled=different(y,ab).filter(p=>x[p]===y[p]&&x[p]===z[p]);
      w.keep=[stay.length,stay[0]];w.new=[enabled.length,enabled[0]];
      test.retained=stay.length>=2;
      test.ordered=enabled.length>=3&&footprint.length>=2;
      // For one witness track its next revision or censor at credit.
      if(test.retained){
        let age=2;
        while(i+age+1<t.steps.length&&t.steps[i+age+1].grid[stay[0]]===y[stay[0]])age++;
        w.keep.push(age);
      }
    }
  }
  const signs={};
  for(const [k,v] of Object.entries(test)){
    signs[k]=Number(v);book[k].n++;book[k].yes+=Number(v);
  }
  const role=won&&c.won?'alternativeFinish':won?'finish':c.won?'missedFinish':won2?'pairFinish':
    !distinct?'equivalent':test.sharedMovement?'commonDrive':test.directed?'transport':
    test.ordered?'conditional':test.linkedChange?'coupling':test.retained?'memory':
    !change.length?'inert':!footprint.length?'common':'selective';
  const cmd=a=>[a.id,a.data?.x,a.data?.y,!!a.cycle];
  return {action:cmd(s),alternative:cmd(c),test:c.test,proposal,signs,role,w,
    hashes:[x,y,z,...two?[ab]:[]].map(digest)};
}

const journal={},tables={},profiles={},stats=[];
for(const code of order){
  const g=previous.find(p=>p.code===code);
  tables[code]={};
  const traces=load(src,code),alt=load(alternatives,code);
  assert.equal(traces.length,g.levels);assert.equal(alt.length,g.levels);
  const memory=new Map(),profile={},roles={};
  journal[code]=traces.map((t,l)=>{
    assert.equal(l+1,t.l);assert.equal(alt[l].length,t.steps.length);
    return {level:t.l,source:t.source,won:t.won,steps:t.steps.map((s,i)=>{
      const row=inspect(t,i,alt[l][i],memory);
      row.keys=context(s.grid,s.id,s.data);
      roles[row.role]=(roles[row.role]??0)+1;
      for(const [k,v] of Object.entries(row.signs)){
        for(const key of row.keys){
          const a=tables[code][key]??={};
          const b=a[k]??={yes:0,tests:0};
          b.yes+=v;b.tests++;
        }
        const f=profile[k]??={yes:0,tests:0,levels:new Set(),correct:0,repeat:0,repeatedCorrect:0};
        const [prediction,,n]=row.proposal[k];
        f.yes+=v;f.tests++;f.correct+=+(prediction===v);
        if(n){f.repeat++;f.repeatedCorrect+=+(prediction===v)}
        if(v)f.levels.add(l);
      }
      return row;
    })};
  });
  for(const f of Object.values(profile))f.levels=f.levels.size;
  profiles[code]=profile;
  stats.push({code,wave:g.wave,group:g.group,roles,profile});
}
const save=(arm,codes)=>{
  const prior=distill(codes.map(c=>profiles[c]));
  prior.contexts=poolContexts(codes.map(c=>tables[c]));
  writeFileSync(join(out,arm+'.mjs'),'export default '+JSON.stringify(prior)+';\n');
  console.log(arm,codes.length,Object.values(prior).map(p=>p.donors).join('/'));
};
let pool=[];
for(const [wave,codes] of Object.entries(waves)){pool.push(...codes);save(wave,pool)}
for(const group of new Set(previous.map(p=>p.group)))
  save('outside-'+group,previous.filter(g=>g.group!==group).map(g=>g.code));
writeFileSync(join(out,'journal.json.gz'),gzipSync(JSON.stringify(journal)));
writeFileSync(join(out,'teachers.json'),JSON.stringify({laws,stats},null,2)+'\n');
