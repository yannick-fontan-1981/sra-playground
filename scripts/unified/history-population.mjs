// Examiner only. No random draw at import time. Both fixed sets
// of source episodes are crossed with every geometry and action law.
import assert from 'node:assert/strict';
import {read} from './indicator-transfer.mjs';
import {sample,block} from './indicator-population.mjs';
import {fingerprint} from './indicator-study.mjs';
import {plain,links,openings,distance,episode} from './history-world.mjs';
import {rules} from './history-study.mjs';
import {sources} from './history-choice.mjs';

export const families=['neighbor','rays','leap'];
export const lanes=['tight','middle','long'];
export const laws=[...rules,'1122','2211','12/21','21/12'];
export const donors={a:['12','112','121','122'],b:['21','211','212','221']};

export function kind(word){
  if(word.includes('/'))return 'changing';
  if(word.length>3)return 'longer';
  for(const [key,values]of Object.entries(donors))if(values.includes(word))return key;
  return 'repetition';
}
export function memories(){
  const archive=sources();
  return Object.fromEntries(Object.entries(donors).map(([k,words])=>[k,words.map(w=>archive[rules.indexOf(w)])]));
}

export function settings(bank){
  return {
    cold:{},generated:{historyBank:[],enumerateHistory:true},
    simple:{historyBank:[],enumerateHistory:true,historyChoice:'near'},
    one:{historyBank:[],enumerateHistory:true,historyChoice:'protectOne'},
    noLinks:{historyBank:[],enumerateHistory:true,historyChoice:'compare'},
    all:{historyBank:sources()},
    a:{historyBank:bank.a},b:{historyBank:bank.b},
    directA:{historyBank:bank.a,direct:true},directB:{historyBank:bank.b,direct:true}
  };
}
export function budget(d,lane){
  const value={tight:3*d,middle:3*d+3,long:4*d+8}[lane];
  assert(value>0);
  return value;
}
export function minimum(d,law){
  const phases=law.split('/');
  return Array.from({length:d},(_,i)=>phases[i%phases.length].length).reduce((a,b)=>a+b,0);
}

// Group by the graph reachable from the initial site, separately
// marking the terminal. Treat colour-refinement collisions as one unit.
export function topology(m){
  const graph=links(m);
  graph[m.goal]=[];
  const ids=new Set([m.start]);
  for(const i of ids)for(const j of graph[i])ids.add(j);
  const list=[...ids];
  assert(ids.has(m.goal));
  const incoming=graph.map((_,j)=>list.filter(i=>graph[i].includes(j)));
  let labels=graph.map((_,i)=>i===m.start?'start':i===m.goal?'terminal':'');
  for(let n=0;n<list.length;n++){
    const keys=indices=>indices.map(i=>labels[i]).sort();
    const next=[];
    for(const i of ids)next[i]=fingerprint([labels[i],keys(graph[i]),keys(incoming[i])]);
    labels=next;
  }
  return fingerprint(list.map(i=>labels[i]).sort());
}
export function unit(m,id,family,known){
  const signature=topology(m),d=distance(m);
  const visible=fingerprint(episode(m,rules[0],1).show().frame);
  return {m,id,family,d,signature,visible,overlap:known.includes(signature)};
}
export function draw(seed){
  assert.match(seed,/^[a-f0-9]{32}$/);
  const earlier=read('docs/unified/evidence/U706b-transfer.json.gz').population;
  const known=openings().concat(earlier.filter(t=>!t.m.places).map(t=>plain(t.m))).map(topology);
  return families.flatMap(f=>Array.from({length:block},(_,i)=>
    unit(plain(sample(seed,f,i)),f+'-'+i,f,known)));
}
