// Select an intervention using a forecast, then ask the acquisition
// device for that one cell. Original locations, groups and outcomes
// are available only to the evaluator. These are partial observations
// of existing choices, not new games or additional independent wins.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,check} from './harness.mjs';
import {observations,parse,verify} from './glyph-forks.mjs';
import {fit} from './glyph-forecast.mjs';
import {readPhrase,interpretPhrase} from '../../src/gsa/factors/glyph-phrase.mjs';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';
import {signs} from '../../src/gsa/factors/meters.mjs';
import {advance} from '../../src/gsa/factors/horizon.mjs';

const file=evidence+'U181b-masks.json.gz';
const blank='.',screen='?';
function strips(g,side){
  const {x,y,r,s}=g.boxes[side];
  const raw=g.rows.slice(y+1,s).map(row=>row.slice(x+1,r).map(c=>g.colors.get(c)??blank));
  const joined=raw.map(row=>row.filter((c,i)=>raw.some(v=>v[i]!==blank)));
  return {raw,joined};
}
const portion=(board,at,n)=>board.map(row=>row.map((v,x)=>x>=at&&x<at+n?screen:v));
const same=(a,b)=>a!=null&&b!=null&&JSON.stringify(a)===JSON.stringify(b);

function pieces({board,inks},effect){
  const locations=board.flatMap((row,y)=>row.map((_,x)=>[x,y]));
  const list=signs(locations,(x,y)=>inks.has(board[y]?.[x])?board[y][x]:undefined,true);
  return list&&effect(list);
}

export function examine(surface,alphabet,effect,acquire,first=false){
  const board=surface.board.map(row=>row.slice());
  const log=[];
  let prior;
  for(;;){
    const analysis=readPhrase({...surface,board},alphabet);
    const response=interpretPhrase(analysis,effect);
    prior??={status:response.status,candidates:analysis.readings.length};
    if(!response.question)return {...prior,log,value:response.value,final:response.status};
    let {x,y}=response.question;
    if(first){
      y=board.findIndex(row=>row.includes(screen));
      x=board[y].indexOf(screen);
    }
    assert.equal(board[y][x],screen);
    const c=acquire(x,y);
    assert.notEqual(c,screen);
    board[y][x]=c;
    log.push({x,y,c});
  }
}

const grade=(v,t)=>v==null?null:same(v,t);
function score(g,j,reader,acquired,id,board,at,n,actual){
  const {book,alphabet}=reader;
  const masked=portion(board,at,n);
  const surface={board:masked,inks:new Set(g.colors.values()),ground:blank};
  const effect=marks=>book.combined({values:g.values},marks);
  const sensor=(x,y)=>board[y][x];
  const r=examine(surface,alphabet,effect,sensor);
  const serial=r.log.length?examine(surface,alphabet,effect,sensor,true):r;
  const connected=pieces(surface,effect);
  const assumed=interpretPhrase(readPhrase(surface,alphabet,{assumeVisible:true}),effect);
  // Check after readings are fixed. The true positions of the original
  // marks are never passed to the parser.
  const truth=effect(g.choices[0][j]);
  assert(truth);
  const final=grade(r.value,truth);
  assert.deepEqual(serial.value,r.value);
  const next=r.value&&advance({values:g.values,rate:acquired},r.value);
  const measured=grade(next?.values,actual);
  return {id,at,width:n,status:r.status,candidates:r.candidates,log:r.log,serial:serial.log.length,
    connected:grade(connected,truth),unguarded:grade(assumed.value,truth),final,measured};
}

export function summarize(rows){
  const sum=fn=>rows.reduce((n,t)=>n+Number(fn(t)),0);
  return {n:rows.length,connected:sum(t=>t.connected===true),connectedErrors:sum(t=>t.connected===false),
    immediate:sum(t=>!t.log.length&&t.final===true),wrongBefore:sum(t=>!t.log.length&&t.final===false),
    unguardedErrors:sum(t=>t.unguarded===false),directed:sum(t=>t.log.length),serial:sum(t=>t.serial),
    worst:Math.max(0,...rows.map(t=>t.log.length)),answer:sum(t=>t.final===true),
    heights:sum(t=>t.measured===true),
    inspections:Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.log.length)).map(([k,v])=>[k,v.length]))};
}

export function audit(data,ref,forecast){
  const graph=verify(data,ref);
  assert.equal(forecast.source,digest(data));
  const calibration=graph.training.slice(0,7);
  assert.deepEqual(calibration,forecast.calibration);
  const {book}=fit(data,calibration);
  const alphabet=[...book.study.examples.values()].map(glyph);
  const reader={book,alphabet};
  const records=[],cases=[];
  for(const [i,row]of data.rows.entries()){
    if(row.start<calibration.length)continue;
    const g=parse(data.states[row.before]),j=g.directions.indexOf(row.action);
    const active=book.combined(g,g.stock);
    assert(active&&!active.impulse.some(Boolean));
    const actual=forecast.records[i].actual;
    assert.equal(forecast.records[i].i,i);
    for(const [kind,board]of Object.entries(strips(g,j))){
      const id=cases.length;
      cases.push({i,j,kind,board,values:g.values,active:active.rate,actual});
      for(let width=0;width<=Math.min(board.length,board[0].length);width++){
        const count=width?board[0].length-width+1:1;
        for(let at=0;at<count;at++)
          records.push(score(g,j,reader,active.rate,id,board,at,width,actual));
      }
    }
  }
  assert.equal(book.study.at,calibration.length);
  const groups=Object.groupBy(records,t=>cases[t.id].kind+'-'+t.width);
  const byView=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,summarize(v)]));
  return {source:forecast.source,calibration,cases,records,byView,
    masks:summarize(records.filter(t=>t.width))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,code]=process.argv.slice(2);
  assert(['--check','--write'].includes(mode));
  const r=check(read(evidence+'U173p-results.json.gz').arms.at(-1).rows.find(t=>t.code===code));
  const result=audit(read(observations),r,read(evidence+'U179-predictions.json.gz'));
  if(mode==='--write')save(file,result);
  else assert.equal(digest(result),digest(read(file)));
  console.log(result.masks);
}
