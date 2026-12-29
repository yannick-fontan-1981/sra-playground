// No native scenes or per-title data. The renderer alone knows the
// spacing of these artificial inscriptions and the hidden source word.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {cards} from '../../src/gsa/factors/actor-registers.mjs';
import {calibrate,restore} from '../../src/gsa/factors/register-units.mjs';
export {calibrate,restore};

const range=n=>Array.from({length:n},(_,k)=>k);
const same=(a,b)=>a?.length===b.length&&a.every((v,i)=>v===b[i]);
const symbols=new Map([[1,true],[2,true]]);
export function display(word,width,density,{rotated=false,phase=0,offset=0}={}){
  const line=word.flatMap(c=>Array(typeof width==='function'?width(c):width).fill(c)).toReversed().concat(Array(offset).fill(0));
  const rows=rotated?[line]:line.map(v=>[v]);
  const ticks=range(line.length).filter(t=>t%density===phase);
  const point=y=>rotated?[y,0]:[0,y];
  return {scene:{rows},field:{register:{point,ticks,limit:line.length},symbols}};
}
const encoding=({scene,field},marks)=>cards(scene,{...field,tapeTests:marks}).map(t=>t.c);
function controls(width,density,settings){
  const show=word=>display(word,width,density,settings);
  return [1,2].map(entered=>({before:show([3-entered]),after:show([3-entered,entered]),entered,one:true}));
}
const empty=()=>({n:0,runs:0,marks:0,gained:0,lost:0,calibrated:0,silent:0});
function check(t,word,screen,unit){
  const a=same(encoding(screen,false),word),b=same(encoding(screen,true),word);
  const attempt=restore(screen,unit);
  t.n++;t.runs+=Number(a);t.marks+=Number(b);
  t.gained+=Number(!a&&b);t.lost+=Number(a&&!b);
  t.calibrated+=Number(same(attempt,word));t.silent+=Number(!attempt);
}
export function study(){
  const groups={equal:empty(),denser:empty(),sparser:empty(),otherWidths:empty(),changed:empty()};
  const totals=range(7).flatMap(i=>range(2**(i+1)).map(code=>range(i+1).map(k=>1+((code>>k)&1))));
  for(const width of [1,2,3,4])for(const density of [1,2,3,4]){
    const category=density===width?'equal':density<width?'denser':'sparser';
    const unit=calibrate(controls(width,density));
    const mixed=c=>c===1?width:5-width;
    const moved={rotated:true,phase:density-1,offset:1};
    const other=calibrate(controls(mixed,density,moved));
    for(const word of totals){
      check(groups[category],word,display(word,width,density),unit);
      const screen=display(word,mixed,density,moved);
      check(groups.otherWidths,word,screen,other);
      check(groups.changed,word,screen,unit);
    }
  }
  return {scope:'one independently observed insertion of each sign, followed by a new string',groups};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert(['--save','--check'].includes(mode)&&/^U\d+a$/.test(tag));
  const path='docs/unified/evidence/'+tag+'-scales.json';
  const data=study();
  if(mode==='--save')writeFileSync(path,JSON.stringify(data)+'\n');
  else assert.deepEqual(data,JSON.parse(readFileSync(path,'utf8')));
  console.log(data.groups);
}
