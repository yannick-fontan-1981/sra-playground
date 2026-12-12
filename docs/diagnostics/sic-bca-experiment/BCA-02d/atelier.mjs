// Stipulated worlds. Never import this file into the observer.
// All routes are fixed by the experimenter, never a rollout of advice.
import assert from 'node:assert/strict';
import {fixture} from '../BCA-02c/montage.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {watch} from './acces.mjs';

export const layouts=[
  {cue:'rim',cross:false,turn:0},
  {cue:'inset',cross:true,turn:1},
  {cue:'rim',cross:true,turn:2},
  {cue:'inset',cross:false,turn:3},
];
function tile(rows,[x,y],mark,rectangular) {
  for(let j=-5;j<=5;j++) for(let i=-8;i<=8;i++) {
    if(Math.abs(j)+Math.abs(i)>=13) continue;
    const rim=Math.abs(j)===5 || Math.abs(i)===8 || (!rectangular && Math.abs(j)+Math.abs(i)===11 && Math.abs(j)===4);
    rows[y+j][x+i]=rim?13:6;
  }
  const shapes=[
    ['..#..','..#..','#####','..#..','..#..'],
    ['..#..','...#.','#####','...#.','..#..'],
    ['..#..','.#...','#####','.#...','..#..'],
    ['..#..','.###.','#####','.###.','..#..']
  ];
  shapes[mark].forEach((line,j)=>[...line].forEach((c,i)=>{
    if(c==='#') rows[y+j-2][x+i-2]=11;
  }));
}

export function world(options={}) {
  const {turn=0,request=0,swap=false,values=[0,1],cross=false,cue='rim',
    gateAt=2,lightAt=gateAt,flip=false,back='live',rule='copy',receipt='normal',
    conflict=false,header='one',signal='value'}=options;
  const draw=(...a)=>tile(...a,options.rectangular);
  const args={request,swap,values,cross,cue,early:true,page:true};
  const g=fixture(args),asked=flip?1-request:request;
  const bank=fixture({...args,request:asked,fault:header==='double'?'twoRequests':null});
  const opposite=fixture({...args,values:values.map(n=>1-n)});
  const first=g.reads.find(r=>r.source===request),other=g.reads.find(r=>r.source!==request);
  const points={first:first.xy,other:other.xy,gate:[31,31],exit:[31,54],
    moved:[49,54],dummy:[12,54],recover:[31,55],banner:[31,9]};
  const map=([x,y])=>{
    for(let i=0;i<turn;i++) [x,y]=[63-y,x];
    return [x,y];
  };
  const coords=Object.fromEntries(Object.entries(points).map(([k,v])=>[k,map(v)]));
  const correct=String(map(bank.answer));
  const oppositeChoice=String(map(bank.choices.find(c=>String(c)!==String(bank.answer))));
  const transform=rows=>{
    const a=rows.map(r=>r.slice());
    rows.forEach((row,y)=>row.forEach((c,x)=>{
      const [u,v]=map([x,y]);
      a[v][u]=(c*(1+2*turn)+turn)%16;
    }));
    return a;
  };
  const seen=new Set();
  let phase='board',last,terminal=null,animation=false,visits=0;
  function grid() {
    let rows;
    if(phase==='board') {
      rows=structuredClone(g.initial);
      draw(rows,points.gate,animation?3:+(seen.size>=lightAt));
    } else if(phase==='receipt') {
      const changed=last===first && seen.size>1 && (conflict || signal==='progress');
      rows=structuredClone(changed?opposite.reads.find(r=>r.source===request).after:last.after);
      if(last===other && options.hideOther) {
        for(let y=25;y<=37;y++) rows[y].fill(1,34,47);
      }
      const moved=last===other && ['competition','tie'].includes(receipt);
      draw(rows,moved?points.moved:points.exit,2);
      if(moved) draw(rows,points.dummy,receipt==='tie'?2:3);
    } else {
      rows=structuredClone(bank.final);
      if(header==='none') for(let y=7;y<18;y++) rows[y].fill(0);
      draw(rows,points.recover,2);
    }
    if(terminal) rows[0][0]=15; // Same visible change for both verdicts.
    return transform(rows);
  }
  function send(xy) {
    assert.equal(terminal,null);
    const which=Object.keys(coords).find(k=>String(xy)===String(coords[k]));
    if(phase==='board') {
      if(which==='first'||which==='other') {
        last=which==='first'?first:other;
        seen.add(last.source);
        visits++;
        phase='receipt';
        animation=false;
      } else if(which==='gate' && (options.countVisits?visits:seen.size)>=gateAt) phase='bank';
      else if(which==='banner') animation=!animation;
    } else if(phase==='receipt') {
      const moved=last===other && ['competition','tie'].includes(receipt);
      if(which===(moved?'moved':'exit')) {
        if(receipt==='trap') terminal='wrong';
        else if(receipt!=='passive') phase='board';
      }
    } else if(which==='recover') {
      if(back==='live') phase='board';
      if(back==='trap') terminal='wrong';
    } else if([correct,oppositeChoice].includes(String(xy)) && rule!=='passive') {
      const good=rule==='exclude' || signal!=='value'?oppositeChoice:correct;
      terminal=String(xy)===good?'right':'wrong';
    }
    return grid();
  }
  return {coords,grid,send,correct,oppositeChoice,status:()=>({terminal,phase,visits:seen.size})};
}

// Force a predeclared list of points. A final individual intervention, if
// requested, uses the very same sent/returned boundary as a recorded point.
export function run(options,route) {
  const w=world(options);
  const start=w.grid(),o=watch(start),trace=[];
  const history=[id(start)];
  function step(xy) {
    const pre=o.before();
    assert.equal(pre.frame,history.at(-1));
    const sent=o.sent(xy),seal=id([pre,sent]);
    const after=w.send(xy);
    const observed=o.returned(after);
    assert.equal(observed.outcome.after,id(after));
    assert.equal(id([pre,sent]),seal);
    trace.push({pre,sent,seal,observed,status:w.status()});
    history.push(xy,observed.outcome.after);
  }
  for(const key of route) {
    assert.ok(w.coords[key],key);
    step(w.coords[key]);
  }
  return {w,o,trace,step,history:()=>id(history),pre:o.before(),status:w.status()};
}
export const one=['first','exit'], more=['other','exit'], both=[...one,...more];
