import assert from 'node:assert/strict';
import test from 'node:test';
import { observedContactLimit } from '../../../../src/sic/observed-contact-limit.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';

function example(vertical = false, reversed = false, inks = [2,3], size = 2) {
  const start = reversed ? 6 : 1, end = reversed ? 1 : 6, dim = 6+size;
  const box = x => vertical ? [1,x,size,x+size-1] : [x,1,x+size-1,size];
  const piece = box(start), marker = box(end), middle = ([x,y,u,v]) => [x+u,y+v];
  const before = Array.from({length:dim},()=>Array(dim).fill(0));
  for (const [b,ink] of [[piece,inks[0]],[marker,inks[1]]])
    for(let y=b[1];y<=b[3];y++)for(let x=b[0];x<=b[2];x++)before[y][x]=ink;
  const command = vertical ? reversed ? 1 : 2 : reversed ? 3 : 4;
  const terminal = { witness:{before:'earlier-before',after:'earlier-after'}, currentMotionWitness:true,
    before:'here',distance:1,op:'ACTION'+command,from:middle(piece),to:middle(marker),goal:middle(marker),site:middle(marker),
    pitch:[10,10],contactBoxes:{piece,marker} };
  return { c:{criterion:'prepared.test_terminal_contact',facts:{terminal,b:terminal.op},capturedAt:{observationRef:'here'},
    evidence:['here','earlier-before','earlier-after']},
    r:{command,fromLevel:2,toLevel:2,frameCount:1,changes:{totalPixels:0},
      publicResponse:{commandsUnchanged:true,available:[],unavailable:[]},
      nativeCheck:{family:'sic_test_prepared_effects',reason:'measure_prepared_return',matched:null}},
    b:{before,after:structuredClone(before),frames:[structuredClone(before)]} };
}

test('An unchanged attempt locates both patches and bounds the contact result',()=>{
  const z=example(), text=renderSentence(observedContactLimit(z.c,z.r,z.b));
  assert.match(text,/piece stayed at pixel \(2\.5, 2\.5\)/);
  assert.match(text,/did not reach.*mark.*pixel \(7\.5, 2\.5\)/);
  assert.match(text,/level did not advance/);
  assert.match(text,/available inputs remained unchanged/);
});

test('The unchanged contact reader transfers across direction, scale and color',()=>{
  for(const z of [example(true,false,[5,7],3),example(false,true,[8,11]),example(true,true,[1,9])]) {
    const text=renderSentence(observedContactLimit(z.c,z.r,z.b));
    assert.match(text,/piece stayed/);
    assert.match(text,/did not reach/);
    assert.doesNotMatch(text,/always|never|learned|next|permanent/);
  }
});

test('Missing, ambiguous or contradictory observations do not certify contact failure',()=>{
  const damage = [
    z=>delete z.b.frames, z=>z.r.frameCount++, z=>z.b.frames[0][0][0]=8,
    z=>z.b.after[0][0]=8, z=>z.r.changes.totalPixels=1,
    z=>z.r.publicResponse.commandsUnchanged=false,z=>z.r.publicResponse.available.push(4),
    z=>z.r.publicResponse.unavailable.push(4),z=>z.r.publicResponse.transient={frame:0},
    z=>z.r.toLevel++,z=>z.r.gameOver=true,z=>z.r.command=3,z=>z.r.nativeCheck.matched=true,
    z=>z.c.evidence.pop(),z=>z.c.facts.terminal.before='another',z=>z.c.facts.terminal.site=[0,0],
    z=>z.c.facts.terminal.contactBoxes.marker[0]++,z=>z.c.facts.terminal.pitch[0]++,
    z=>{z.b.before[1][6]=2;z.b.after=structuredClone(z.b.before);z.b.frames=[structuredClone(z.b.before)];},
    z=>{z.b.before[1][1]=3;z.b.after=structuredClone(z.b.before);z.b.frames=[structuredClone(z.b.before)];},
    z=>z.c.criterion='ordered_contact.arrange_receiving_guides'
  ];
  for(const alter of damage){const z=example();alter(z);assert.equal(observedContactLimit(z.c,z.r,z.b),undefined,String(alter));}
});
