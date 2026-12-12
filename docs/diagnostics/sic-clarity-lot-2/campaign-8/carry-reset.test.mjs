import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {observedCarryReset} from '../../../../src/sic/observed-carry-reset.ts';
import {isReasoningClause,renderSentence} from '../../../../src/sic/reasoning-english.ts';

const digest = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
function trial(release=false){
  const cargo=[3,7,11].map((ink,i)=>({ink,centers:[[2,2+5*i],[18,2+5*i]]}));
  const banks=release?[0,0,1]:[0,1,1], afterBanks=release?[1,0,1]:banks.slice();
  const command=release?5:4;
  const draw=(before)=>{
    const grid=Array.from({length:16},()=>Array(21).fill(0));
    function mark([x,y],ink){
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(!dx||!dy)grid[y+dy][x+dx]=ink;
    }
    mark(before?[14,9]:[6,5],2);
    cargo.forEach(({ink,centers},i)=>mark(before&&release&&!i?[14,4]:centers[before?banks[i]:[0,0,1][i]],ink));
    return grid;
  };
  const before=draw(true),after=draw(false),intermediate=structuredClone(before);
  intermediate[4][6]=8;
  const boards={before,after,entry:structuredClone(after),frames:[intermediate,after]};
  const ref=(n,grid)=>'session:epoch:2:revision:'+n+':frame:'+digest(grid);
  const receipt={sessionId:'session',fromLevel:2,toLevel:2,command,sequence:7,frameCount:2,
    nativeCheck:{family:'sic_carry_to_frame',matched:false,reason:'check_ferry_return_for_a_contradiction',
      experimentVerdict:'refuted',observationRef:ref(8,after),boardFingerprint:digest(after)}};
  const held=release?0:null, phase=release?'release':'cross';
  const choice={criterion:'carry_identity.'+phase+'.next_obligation',evidence:[ref(7,before)],expected:{kind:'sentences',clauses:[]},
    capturedAt:{observationRef:ref(7,before),sequence:6,level:2},
    facts:{phase,command:'ACTION'+command,actor:[13,8,15,10],held:release?[13,3,15,5]:null,
      guarded:{bank:1,afterBank:release?1:0,banks,afterBanks,held,afterHeld:null,hazards:release?[]:[[0,2]]},
      display:{beforeActor:[14,9],afterActor:release?[14,9]:[6,9],active:held,terminal:false,cargo}}};
  return {boards,receipt,choice,read:()=>observedCarryReset(choice,receipt,boards)};
}

test('a reset after an empty crossing tests the projected pair, not the previous one',()=>{
  const {read,receipt}=trial();
  receipt.nativeCheck.observed='A later explanation cannot pick the pair.';
  const clause=read();
  assert.ok(isReasoningClause(clause));
  assert.match(renderSentence(clause),/Frame 2 restored the initial board\. The carrier ended at pixel \(7, 6\)\..*from pixel \(19, 8\) to pixel \(3, 8\).*together in column 19\. This pairing may explain the reset\./);
  const [a,b]=[clause.clauses[3].object.left,clause.clauses[3].object.right];
  assert.deepEqual([a.ink,b.ink],[7,11]);
});

test('a failed release does not place the held object on its projected site',()=>{
  const clause=trial(true).read();
  assert.ok(isReasoningClause(clause));
  assert.match(renderSentence(clause),/returned to pixel \(3, 3\)/);
  assert.deepEqual([clause.clauses[3].object.left.ink,clause.clauses[3].object.right.ink],[3,11]);
});

test('no reset without the exact opening, complete animation and refuted projection',()=>{
  for(const change of [
    t=>delete t.boards.entry, t=>t.boards.entry[0][0]++, t=>t.boards.frames.pop(),
    t=>t.boards.frames[0]=t.boards.after, t=>t.boards.frames[1]=t.boards.before,
    t=>t.receipt.nativeCheck.matched=true, t=>t.receipt.nativeCheck.experimentVerdict='undecided',
    t=>t.receipt.nativeCheck.boardFingerprint='invalid', t=>t.receipt.toLevel++,
    t=>t.choice.facts.display.afterActor=[6,5], t=>t.choice.facts.display.cargo[0].ink=7,
    t=>t.choice.facts.guarded.afterBanks.fill(1), t=>t.choice.facts.display.cargo[2].centers[1][0]--,
    t=>t.choice.facts.command='ACTION9', t=>t.choice.evidence=[],
  ]){
    const t=trial(); change(t); assert.equal(t.read(),undefined,String(change));
  }
});
