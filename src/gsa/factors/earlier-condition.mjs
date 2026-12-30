// Retrospective relevance to the timing of the demonstrated outcome.
// A new trajectory starts uncommitted. A repeated observation outside
// that moment weakens the timing cue without refuting the action.
import {EvolvingMeasures,quantities} from './evolving-measures.mjs';

export const lenses=['scene','local','balance','trend'];
const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);

export function premises(episode,index){
  if(!episode[index])return;
  const rows={};
  for(const kind of lenses){
    const votes=new Map(),n=episode.length;
    // In this teaching episode equal truth tables constitute one
    // witness. Divide its vote when predicates diverge in a new scene.
    for(const predicate of episode[index][kind]){
      const profile=[];
      for(const [i,facts]of episode.entries())if(facts[kind].has(predicate))profile.push(i);
      if(profile.length===n)continue;
      const signature=profile.join(',');
      if(!votes.has(signature))votes.set(signature,{keys:[],weight:Math.log(n/profile.length)});
      votes.get(signature).keys.push(predicate);
    }
    rows[kind]=[...votes.values()];
  }
  return rows;
}
export function alignment(rules,facts,explain){
  const scores={};
  for(const k of lenses){
    const row=rules[k];
    if(!row.length)continue;
    let norm=0,value=0;
    for(const {keys,weight}of row){
      let votes=0;
      for(const s of keys)if(facts[k].has(s))votes++;
      value+=weight*votes/keys.length;norm+=weight;
      if(explain&&votes)explain({k,keys,votes,weight});
    }
    scores[k]=value/norm;
  }
  scores.combined=mean(Object.values(scores));
  return scores;
}
export class EarlierCondition{
  constructor(options={}){
    this.limit=options.history??8;
    this.fields=new EvolvingMeasures(options);this.memory=[];this.break();
  }
  break(){
    this.episode=[];this.fields.restart();this.current=undefined;
  }
  before(s,explain){
    const receipt=this.fields.observe(quantities(s));
    const {facts,near,at}=receipt;
    const votes=this.memory.map(m=>alignment(m,facts,explain));
    const values={uniform:0,approach:Number(near.some(t=>t.steps===2)),
      immediate:Number(near.some(t=>t.steps===1)),pressure:near.length/Math.max(1,receipt.changes),
      attained:at.length/Math.max(1,receipt.changes)};
    for(const k of [...lenses,'combined'])values[k]=mean(votes.map(v=>v[k]).filter(Number.isFinite));
    values.best=Math.max(0,...votes.map(t=>t.combined));
    this.current=facts;
    return {values,near,at,witnesses:votes.length};
  }
  after(ordinary,credit){
    if(!ordinary)return this.break();
    if(!this.current)throw Error('Observe the scene before acting');
    this.episode.push(this.current);this.current=undefined;
    if(!credit)return;
    const r=premises(this.episode,this.episode.length-2);
    if(r){
      this.memory.push(r);
      if(this.memory.length>this.limit)this.memory.shift();
    }
    this.break();
  }
}
