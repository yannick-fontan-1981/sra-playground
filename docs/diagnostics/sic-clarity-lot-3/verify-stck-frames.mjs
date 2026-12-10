import assert from 'node:assert/strict';
import { decodeProgramStacks, renderProgramLayers } from '../../../src/logos-engine/v6-program-geometry.ts';

// This fixture checks a frozen native trace, not the runtime choice producer.
export function verifyStackFrames(read, series) {
  // Public cross observed after the very first one-instruction insertion in L2.
  // Coordinates in this script start at zero. The editorial review adds one.
  const first = read(4);
  const shape = [];
  first.after.frame.forEach((row,y) => row.forEach((ink,x) => {
    if (x>10 && y<53 && ink === 9 && first.before.frame[y][x] !== ink) shape.push([x-32,y-22]);
  }));
  assert.deepEqual(shape,[[1,0],[0,1],[1,1],[2,1],[1,2]]);
  const model = {step:[0,1],shape};
  const controls = new Set([7,8,9,10,11,14]);
  const exclusions = [[0,0,10,63],[0,53,63,63]];
  const stacks = rows => decodeProgramStacks(rows, model, controls, exclusions);
  const count = (items,x,y) => items.find(s=>s.base[0]===x && s.base[1]===y)?.word.length ?? 0;
  const checkWord = (frame,word,[x,y]) => {
    for (const [where,ink] of renderProgramLayers(word,shape,model.step)) {
      const [dx,dy] = where.split(',').map(Number);
      assert.equal(frame[y-word.length+dy][x+dx], ink);
    }
  };
  const size = items => items.reduce((s,t)=>s+t.word.length,0);
  const samples = [
    [3,9,36,25,4],[3,14,36,25,4],[3,14,44,25,0],
    [9,26,44,21,5],[9,26,48,27,2],[10,14,48,27,1],[10,18,48,27,0],[10,18,48,23,5],
    [13,3,42,35,2],[13,6,38,37,2],[13,13,34,15,2],[13,24,58,23,3],
    [28,10,38,13,2],[28,14,38,13,1],[28,18,38,13,0],[28,18,34,15,5],
    [33,8,42,24,3],[33,15,42,24,0],[33,15,38,22,4],
    [39,38,28,27,10],[39,40,28,27,0],[39,40,48,29,2],
    [52,11,18,26,1],[52,15,18,26,0],[52,28,34,26,8],
  ];
  let returns=0, projections=0, checks=0;
  for(let i=1;i<=52;i++){
    const d=read(i),f=d.facts, after=d.after.frame;
    const frames=d.after.frames.map(stacks);
    assert.equal(frames.length,d.receipt.frameCount);
    returns+=frames.length;
    for(const [n,t,x,y,c] of samples) if(n===i) assert.equal(count(frames[t-1],x,y),c);
    if(d.candidate.Check) checks++;
    if (i === 9 || i === 10) {
      const [stop, remaining] = i === 9 ? [[44,21],2] : [[48,23],0];
      const frame = i === 9 ? 26 : 18;
      checkWord(d.after.frames[frame-1], f.word, stop);
      assert.equal(count(frames[frame-1],48,27), remaining);
      if (series === '06c') {
        assert.deepEqual(f.next, stop);
        assert.deepEqual(f.target, {base:[48,27],remaining});
      }
    }
    if(i<=2 || f.edit){
      const visible = Array.from({length:9},(_,j)=>after[2+6*j][4]).filter(c=>controls.has(c));
      if(i<=2) assert.deepEqual(visible.sort((a,b)=>a-b),f.predicted);
      else if(i===30) assert.deepEqual(visible,[7,9]); // Before the click, the added effect is still unknown.
      else assert.deepEqual(visible,f.word);
    }
    if(f.editingSite || i>=50) {
      checkWord(after,f.word,f.editingSite ?? f.round.base);
      projections++;
    }
    const expected=d.proposal.steps[0].expected_after;
    if([16,17,18,26,27,28,38,39].includes(i)){
      assert.equal(expected.length,1);
      const view = frames.findLast(frame=>count(frame,...expected[0].base)===f.word.length);
      assert.ok(view);
      for(const t of expected[0].targets) assert.equal(count(view,...t.base),t.word.length);
      assert.equal(view.length,1+expected[0].targets.length);
    }
    if(i>=50){
      const neighbors=items=>items.filter(t=>t.base.join()!=='34,26');
      assert.equal(size(neighbors(stacks(d.before.frame))),[17,16,2][i-50]);
      assert.equal(size(neighbors(frames.at(-1))),[16,2,0][i-50]);
      assert.equal(f.round.initialLayers,[20,16,2][i-50]);
      assert.equal(expected.length,[1,27,1][i-50]);
      for(const turn of expected) assert.deepEqual(turn.base,[34,26]);
      assert.deepEqual(expected.map(turn=>size(turn.targets)),f.forecasts);
      assert.equal(Math.max(...f.forecasts),[16,12,0][i-50]);
    }
  }
  assert.deepEqual([returns,checks,projections],[620,series === '06b' ? 33 : 35,25]);
}
