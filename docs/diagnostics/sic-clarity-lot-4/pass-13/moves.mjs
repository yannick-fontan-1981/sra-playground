// HANO only. Read the candidate sentences against a stack simulation driven by
// the independently locked F clicks. Native effect checks remain in audit.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const report=read(process.argv[2]);
const {effects}=read('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/HANO.json');
assert.equal(report.length,60);
assert.equal(effects.length,report.length);
const colors={7:'green',11:'yellow',15:'orange',19:'red'};
let count=0;
for(const [level,size] of [2,3,3,4].entries()) {
  const rows=report.filter(r=>r.level===level+1);
  const clicks=rows.map(r=>{
    const [id,{x,y}]=effects[r.n-1];
    assert.equal(id,6);
    return [x+1,y+1]; // UI pixels start at one
  });
  const xs=[...new Set(clicks.map(([x])=>x))].sort((a,b)=>a-b);
  const names=['leftmost',...(xs.length===3 ? ['central'] : ['leftmost support of the central pair','rightmost support of the central pair']),'rightmost']
    .map(s=>s.includes('pair')?s:s+' support');
  const goal=Object.keys(colors).map(Number).slice(0,size).reverse();
  const stacks=xs.map((_,i)=>i?[]:[...goal]);
  const plan=[];
  const texts=r=>r.result.map(({candidates})=>(candidates.find(c=>c.same)??candidates[0]).text);
  for(let i=0;i<rows.length;i+=2){
    const [a,b]=rows.slice(i,i+2), [from,to]=clicks.slice(i,i+2);
    const [src,dst]=[from,to].map(([x])=>xs.indexOf(x));
    const [f,t]=[names[src],names[dst]], w=stacks[src].pop(), color=colors[w];
    const exposed=stacks[src].at(-1), under=stacks[dst].at(-1);
    const check=(s,...parts)=>parts.forEach(p=>assert.ok(s.includes(p),'A'+a.n+'/'+b.n+' missing '+p));
    const pixel=xy=>'at pixel ('+xy.join(', ')+')';
    assert.ok(src!==dst && color && (!under || under>w));
    const [why,select,selected]=texts(a), [move,place,placed]=texts(b);
    for(const s of [why,move]) check(s,w+'-pixel-wide',color,f,t,(rows.length-i)/2+' remaining transfer',
      under?'fit on the '+under+'-pixel-wide':t+' is empty');
    check(why,f+' '+pixel(from),t+' '+pixel(to),'marks the rightmost support');
    check(move,'return of action '+a.n+' supported');
    check(select,color,f,pixel(from));
    check(selected,color,f,'width of '+w+' pixels');
    check(place,t+' '+pixel(to),exposed?f+' exposes the '+exposed+'-pixel-wide':f+' is empty');
    if(under) check(place,under+'-pixel-wide piece is under');
    if(i+2===rows.length) check(placed,'Frame 1',pixel(to),'from '+goal[0]+' pixels to '+goal.at(-1)+' pixels','completed level '+(level+1));
    else check(placed,color,'width of '+w+' pixels moved from the '+f+' to the '+t+'.',
        exposed?'exposed the piece with a width of '+exposed+' pixels':f+' is empty');
    stacks[dst].push(w);
    plan.push({f,t,w,exposed,why,move,check});
    count++;
  }
  assert.deepEqual(stacks.at(-1),goal);
  for(const [i,{f,t,w,exposed,why,move,check}] of plan.entries()){
    const later=plan.slice(i+1), next=later[0];
    for(const s of [why,move]){
      if(s.includes('temporary')) assert.ok(later.some(m=>m.f===t && m.w===w));
      if(s.includes('enable the following transfer')) {
        assert.ok(next.f===f && next.w===exposed);
        check(s,'exposes the '+exposed+'-pixel-wide piece at the '+f);
      }
      if(s.includes('This transfer frees')) check(s,'frees the '+next.t+' for the '+next.w+'-pixel-wide');
      if(s.includes('to receive')) assert.ok(next.t===f && s.includes('to receive the '+next.w+'-pixel-wide'));
      if(s.includes('placement enables')){
        const m=later.find(v=>v.t===t);
        check(s,(m===next?'next':'later')+' transfer of the '+m.w+'-pixel-wide piece from the '+m.f+' onto the '+colors[w]+' piece');
      }
    }
  }
}
assert.equal(count,30);
console.log('HANO: 30 selections and placements, stack states, widths and dependencies verified.');
