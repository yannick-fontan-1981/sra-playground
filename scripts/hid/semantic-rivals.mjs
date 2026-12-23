// Contrast a more restrictive physical account with a simpler rival.
// This diagnostic only looks at pre-credit observations. Bind symbols on past
// advances; do not use a glyph table. Count indistinguishable predictions.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {readChains,readEdges,readWords,slide,places,wordStep,focus} from '../../src/gsa/semantic-relations.mjs';
import {prefixObserved} from '../../src/gsa/semantic-policy.mjs';
const unpack=s=>s.match(/.{64}/g).map(row=>[...row].map(c=>parseInt(c,16)));
const load=(p,c)=>JSON.parse(gunzipSync(readFileSync(join(p,c+'.json.gz'))));
const summary={},records=[];
for(const {code} of JSON.parse(readFileSync('docs/hid/HID-09/teachers.json')).stats){
 const traces=load(process.argv[2],code),alt=load(process.argv[3],code);
 const learned=new Map();
 for(const [l,t] of traces.entries()){
  const opening=unpack(t.steps[0].grid),chains=readChains(opening),edges=readEdges(opening),words=readWords(opening);
  const vocab=new Set(words.flatMap(w=>w.symbols));
  const joint=words.length&&vocab.size>=2&&vocab.size<=4&&words.every(w=>w.symbols.length>=2&&focus(opening,w)===0);
  if(!edges&&!chains&&!joint)continue;
  let pose=edges&&{pieces:edges.pieces,hold:true};
  for(const [i,s] of t.steps.entries()){
   const x=unpack(s.grid),state=words.map(w=>focus(x,w));
   const factual={id:s.id,data:s.data,won:t.won&&i+1===t.steps.length,grid:t.steps[i+1]?.grid??t.end};
   for(const a of [alt[l][i],factual]){
    if(a.won)continue;
    const y=unpack(a.grid);
    const compare=(model,strong,weak)=>{
      const result=strong?(weak?'both':'model'):(weak?'rival':'neither');
      const arm=a===factual?'factual':'alternative',key=model+'/'+arm;
      const q=summary[key]??={model:0,rival:0,both:0,neither:0};
      q[result]++;records.push([code,l+1,i+1,arm,model,result]);
    };
    if(chains&&a.id===6&&a.data){
      const {x:u,y:v}=a.data;
      const k=chains.cells.findIndex(([x,y])=>Math.abs(x-u)<=2&&Math.abs(y-v)<=2);
      const chain=chains.chains.find(line=>line.includes(k));
      if(chain&&chain.every(p=>{const [u,v]=chains.cells[p];return x[v][u]===opening[v][u]})){
        compare('prefix',prefixObserved(chains,x,y,chain.slice(0,chain.indexOf(k)+1)),prefixObserved(chains,x,y,[k]));
      }
    }
    if(edges&&a.id>=1&&a.id<=5){
      const next=slide(edges,pose,a.id);
      const free=slide(edges,{...pose,hold:a.id===5},a.id),observed=readEdges(y);
      if(next&&free&&observed){
        const matches=p=>places(p.pieces)===places(observed.pieces);
        compare('retention',matches(next),matches(free));
        if(a===factual)pose={...next,pieces:observed.pieces};
      }
    }
    if(joint&&a.id<=4){
      const actual=words.map(w=>focus(y,w));
      if(learned.has(a.id)){
        const matches=revoke=>wordStep(words,state,learned.get(a.id),revoke).join()===actual.join();
        compare('reset',matches(true),matches(false));
      }
      if(a===factual){
        const k=actual.findIndex((p,j)=>p===state[j]+1);
        if(k>=0)learned.set(a.id,words[k].symbols[state[k]]);
      }
    }
   }
  }
 }
}
console.log(summary,[...new Set(records.map(row=>row[0]))]);
writeFileSync('docs/hid/HID-09/rivals.json',JSON.stringify({summary,records})+'\n');
