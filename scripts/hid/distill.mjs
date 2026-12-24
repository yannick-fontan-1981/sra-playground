// Teacher process only. Learn abstract relative commands and perceptual roles.
// No board, game key, ink, route, action ticket or coordinate is emitted to GSA.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {kind,context,affordances,actionRole,outcome,anticipate,regions,mode,rival,expected} from '../../src/gsa/interaction-evidence.mjs';
const [inputs,oracle,out,additional]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const hash=x=>createHash('sha256').update(x).digest('hex');
const waves=read('docs/hid/HID-08-waves.json');
const catalog=read('docs/hid/HID-intentions.json').games;
const order=Object.values(waves).flat();
assert.equal(new Set(order).size,137);assert.equal(order.length,137);
const increment=(table,key,label,n=1)=>{
  const row=table[key]??={};
  row[label]=(row[label]??0)+n;
};
const lexicon={aligned:/déplacement|translation|pousser/i,coupled:/simultan|solidair|chaîne|liaison/i,
  transformation:/transform|rotation|bascule|inverse/i,remote:/distance|indirect|à travers/i,
  local:/sélection|cliqu|activer/i,still:/immobile|bloqué|sans effet/i};
function glossary(code){
 const path=join(oracle,code,code+'_description_raisonnement.md');
 if(!existsSync(path))return;
 const text=readFileSync(path,'utf8'),lines=text.split(/\r?\n/);
 const mentions=Object.fromEntries(Object.entries(lexicon).map(([k,re])=>[k,lines.findIndex(line=>re.test(line))+1]).filter(([,l])=>l));
 return {digest:hash(text),mentions};
}
function lesson(code,allowPractice=false,root=inputs,withGlossary=true){
 const file=code+'.json.gz';
 const path=allowPractice&&additional&&existsSync(join(additional,file))?join(additional,file):join(root,file);
 const levels=JSON.parse(gunzipSync(readFileSync(path)));
 assert.equal(levels.length,catalog.find(g=>g.code===code).levels);
 return summarize(levels,code,withGlossary?glossary(code):undefined);
}
function summarize(levels,code,doc){
 const effects={},actions={},sites={},ledger=[];
 let total=0;
 for(const [i,t] of levels.entries()){
   assert(t.l===i+1&&t.code===code&&t.steps.length);
   const rows=[];let prev;
   for(const [j,s] of t.steps.entries()){
     assert.equal(s.grid.length,4096);assert(s.allowed.includes(s.id));
     const ctx=context(s.allowed,prev),family=kind(s.id);
     const at=s.data?s.data.x+64*s.data.y:undefined;
     const role=actionRole(s.id,prev,at);
     const k=ctx+'/'+role;
     const site=family==='point'&&at!=null?regions(s.grid):null;
     const chosen=site?.parts[site.labels[at]];
     // Lock the interpretation from the prefix only. A document can
     // suggest a rival effect, never supply its truth value.
     const alternatives=s.allowed.filter(a=>a>=1&&a<=6).map(a=>actionRole(a,prev));
     const predictionRow=actions[ctx]??{};
     const preferred=alternatives.sort((a,b)=>(predictionRow[b]??0)-(predictionRow[a]??0)
       ||Number(b==='point')-Number(a==='point'))[0]??'unknown';
     const prediction=anticipate({effects},ctx,role,s.id);
     const alternative=[rival(s.id),expected(s.id),'still','coupled','remote','transformation']
       .find(e=>e!==prediction&&doc?.mentions[e])??(prediction==='still'?rival(s.id):'still');
     const next=t.steps[j+1]?.grid??t.end;
     const actual=outcome(s.grid,next,s.id,at,t.won&&j===t.steps.length-1);
     const verdict=actual==='credit'?'credit':prediction===actual?'match':actual===alternative?'rival':'refuted';
     rows.push([ctx,preferred,role,chosen?.features??[],prediction,alternative,
       doc?.mentions[alternative]??0,actual,verdict,hash(s.grid),hash(next)]);
     // A completed level supplies preference evidence. A failed episode
     // still supplies testable effects, never positive imitation labels.
     if(actual!=='credit'){
       increment(effects,k,actual);increment(effects,family,actual);
     }
     if(t.won&&actual!=='still'&&s.id!==7){
       increment(actions,ctx,role);
       increment(actions,affordances(s.allowed),family);
       if(chosen){
         const candidates=site.parts.filter(p=>p.area<s.grid.length/3);
         if(candidates.length)for(const key of [ctx,'*']){
           for(const tag of chosen.features)increment(sites,key,tag,1);
           for(const p of candidates)for(const tag of p.features)increment(sites,key,tag,-1/candidates.length);
           increment(sites,key,'observations');
         }
       }
     }
     total++;
     prev={id:s.id,at,effect:actual};
   }
   ledger.push({level:t.l,source:t.source,won:t.won,rows});
 }
 return {code,doc,ledger,total,actions,effects,sites};
}
// Equal donor weight, limited context, smoothing and an independent game for
// a generalization label. A one-donor rule remains exploratory.
export function combine(lessons){
 const model={effects:{},actions:{},sites:{},support:{}};
 for(const key of ['effects','actions','sites']){
  const donors={};
  for(const l of lessons)for(const [ctx,row] of Object.entries(l[key])){
    const n=row.observations??Object.values(row).reduce((a,b)=>a+b,0);
    if(!n)continue;
    donors[ctx]=(donors[ctx]??0)+1;
    for(const [label,v] of Object.entries(row)){
      if(label==='observations')continue;
      increment(model[key],ctx,label,v/(n+2));
      if(key==='effects'&&v>0)increment(model.support,ctx,label);
    }
  }
  for(const [ctx,row] of Object.entries(model[key]))for(const k of Object.keys(row))
    row[k]=+((row[k]/donors[ctx]).toFixed(4));
 }
 return model;
}
// Export only sufficient statistics. The evaluation parent never needs
// a glossary, the raw gestures or the level labels of a teacher.
// Public observations up to the last attempted level, without a glossary.
// The same projection applies to a failed run and a complete one.
export function observedProfile(episodes){
 const levels=episodes.map(({steps,end,won},i)=>({steps,end,won,l:i+1,code:'anonymous'}));
 const {effects,actions,sites}=summarize(levels,'anonymous');
 return {effects,actions,sites};
}
export function profile(code,root){
 const {effects,actions,sites}=lesson(code,false,root,false);
 return {effects,actions,sites};
}
if(process.argv[1]===fileURLToPath(import.meta.url))main();
function main(){
mkdirSync(out,{recursive:true});
const lessons=order.map(c=>lesson(c));
function save(name,selected){
 const m=combine(selected);
 const text='// Generated only from aggregate predicates. See scripts/hid/distill.mjs.\nexport default '+JSON.stringify(m)+';\n';
 writeFileSync(join(out,name+'.mjs'),text);
 console.log(name,selected.length,hash(text).slice(0,12));
}
let n=0;
for(const [name,cohort] of Object.entries(waves)){
 n+=cohort.length;save(name,lessons.slice(0,n));
}
for(const [group,rows] of Object.entries(Object.groupBy(catalog,g=>g.group)))
 save('outside-'+group,lessons.filter(l=>!rows.some(r=>r.code===l.code)));
// Test every prediction against a pool excluding the current game.
// Only diagnostics, never circulated to the autonomous runtime.
const summaries=[];
for(const [i,l] of lessons.entries()){
 const other=combine(lessons.filter(g=>g!==l));
 const review=additional?lesson(l.code,true):l;
 const stats={code:l.code,levels:l.ledger.length,won:0,steps:0,agreements:0,refuted:0,rivals:0,independent:0,contrasts:0,documented:0,blocked:[]};
 for(const t of review.ledger){
   if(t.won)stats.won++;else stats.blocked.push(t.level);
   for(const row of t.rows){
     const [ctx,,role,,,,line,actual,verdict]=row;
     const key=ctx+'/'+role,peer=mode(other.effects[key],null);
     const votes=other.support[key]??{};
     const agreement=peer===actual&&(votes[actual]??0)>=1;
     const contrast=Object.keys(votes).some(k=>k!==actual);
     row.push(peer,agreement,contrast);
     stats.steps++;
     if(line)stats.documented++;
     if(agreement)stats.independent++;
     if(contrast)stats.contrasts++;
     if(verdict==='match')stats.agreements++;
     if(verdict==='refuted')stats.refuted++;
     if(verdict==='rival')stats.rivals++;
   }
 }
 summaries.push(stats);
 lessons[i].audit={code:l.code,doc:l.doc,levels:review.ledger};
}
writeFileSync(join(out,'lessons.json.gz'),gzipSync(JSON.stringify(lessons.map(l=>l.audit))));
writeFileSync(join(out,'inventory.json'),JSON.stringify(summaries)+'\n');
}