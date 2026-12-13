// Score geometric predictions on every point of each distinct public grid,
// including the portions of the buttons never tried in the archived sessions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addressed} from './indices.mjs';
import {annotate} from '../BCA-02/reserve/controle.mjs';

const report=JSON.parse(readFileSync(new URL('archives.json',import.meta.url)));
const unique=new Map();
for(const {name,history} of report.files) {
  const {grids,events}=report.histories[history];
  const prefix=[];
  for(const e of events) {
    if(!unique.has(e.view)) unique.set(e.view,{board:grids[e.view].board,prefix:[...prefix],variant:name[0]});
    prefix.push(e.command);
  }
}
const rows=[];
for(const [frame,{board,prefix,variant}] of unique) {
  const counts={frame,linked:!!board,positive:0,correct:0,wrongSubject:0,falsePositive:0,missed:0,trueNegative:0};
  for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
    const links=board?addressed(board,[x,y]):[];
    const forecast=links.length===1 ? links[0].source : null;
    const actual=annotate(variant,[...prefix,[x,y]]).at(-1).lecture;
    if(!actual) {
      if(forecast) counts.falsePositive++; else counts.trueNegative++;
    } else {
      counts.positive++;
      if(!forecast) counts.missed++;
      else if(forecast===board.subjects[Number(actual.source==='goutte')].source) counts.correct++;
      else counts.wrongSubject++;
    }
  }
  rows.push(counts);
}
const sum=key=>rows.reduce((n,row)=>n+row[key],0);
const total={frames:rows.length,points:rows.length*64*64,
  ...Object.fromEntries(['positive','correct','wrongSubject','falsePositive','missed','trueNegative'].map(k=>[k,sum(k)]))};
assert.equal(total.positive,total.correct+total.wrongSubject+total.missed);
assert.equal(total.points,total.positive+total.falsePositive+total.trueNegative);
console.log(JSON.stringify({total,rows},null,2));
