// Action families describe a syntax. Learn it on public rounds of
// arbitrary length. No individual action, click, length or order is
// transmitted. Antecedent and outcome counts serve different purposes.
import {total as sum} from './collections.mjs';
import {family,offers} from './interaction.mjs';
const kinds=['point','activate','direction'];
const mode=menu=>offers(menu).reduce((v,k)=>v|(1<<kinds.indexOf(k)),0);
const vector=()=>kinds.map(()=>0);
export class Syntax{
  constructor(){this.rules=new Map()}
  see(menu,d,credit){
    const which=mode(menu),token=kinds.indexOf(family(d));
    if(!which||token<0){this.previous=undefined;return}
    if(!this.rules.has(which))
      this.rules.set(which,{op:'syntax',which,open:vector(),follow:kinds.map(vector),end:vector()});
    const row=this.rules.get(which);
    if(this.previous==null)row.open[token]++;
    else row.follow[this.previous][token]++;
    if(credit)row.end[token]++;
    this.previous=credit?undefined:token;
  }
}
function valid(a){
  return Array.isArray(a)&&a.length===kinds.length&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=100000);
}
export function syntaxRule(t){
  return Object.keys(t).length===5&&t.op==='syntax'&&Number.isInteger(t.which)&&t.which>0&&t.which<8&&
    [t.open,t.end].every(valid)&&Array.isArray(t.follow)&&t.follow.length===kinds.length&&t.follow.every(valid);
}
export function syntax(experiences){
  const out=new Map();
  for(const records of experiences)for(const record of records){
    if(!syntaxRule(record))throw Error('Invalid verb counts');
    const {which}=record;
    if(!out.has(which))out.set(which,{op:'syntax',which,open:vector(),follow:kinds.map(vector),end:vector()});
    const result=out.get(which);
    for(const i of kinds.keys()){
      result.open[i]+=record.open[i];result.end[i]+=record.end[i];
      for(const j of kinds.keys())result.follow[i][j]+=record.follow[i][j];
    }
  }
  return [...out.values()].sort((a,b)=>a.which-b.which);
}
export function predictVerb(records,menu,previous,closing){
  const row=records.find(t=>t.op==='syntax'&&t.which===mode(menu));
  if(!row)return;
  const i=kinds.indexOf(family(previous));
  const antecedent=i<0?row.open:row.follow[i];
  if(!sum(antecedent))return;
  const rank=[];
  for(const name of offers(menu)){
    const j=kinds.indexOf(name);
    const frequency=(antecedent[j]+1)/(sum(antecedent)+kinds.length);
    const ends=(row.end[j]+1)/(sum(row.end)+kinds.length);
    const starts=(row.open[j]+1)/(sum(row.open)+kinds.length);
    rank.push({name,support:antecedent[j],frequency,ends,starts,
      score:frequency*(closing?ends/starts:1)});
  }
  rank.sort((a,b)=>b.score-a.score);
  const [first,next]=rank;
  if(first.support===0||next?.score===first.score)return;
  return {name:first.name,compared:rank,observations:sum(row.end),
    advantage:Math.log2(first.score/(next?.score||first.score))};
}
