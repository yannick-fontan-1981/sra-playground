import test from 'node:test';
import assert from 'node:assert/strict';
import {GlyphFamilies,profiles} from '../../src/gsa/factors/glyph-families.mjs';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';
import {glyphCells} from '../../src/gsa/factors/glyph-parts.mjs';
import {orient} from '../../src/gsa/factors/orbits.mjs';
import {Rates} from '../../src/gsa/factors/rates.mjs';
import {observations,parse} from '../../scripts/unified/glyph-forks.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

function letter(a,b,ink=8,orientation=0,scale=1,body='#####'){
  const ends=['##.##','..#..'];
  const lines=[ends[a],body,ends[b]];
  const raw=lines.join('').split('').map(x=>x==='#'?ink:undefined);
  const symbol=orient({a:lines[0].length,b:lines.length,tokens:raw},orientation);
  const points=[];
  for(const [i,c]of symbol.tokens.entries())if(c!=null)
    for(let y=0;y<scale;y++)for(let x=0;x<scale;x++)
      points.push([7+(i%symbol.a)*scale+x,10+Math.floor(i/symbol.a)*scale+y,c]);
  const mark={points};
  return {...mark,roles:[ink],form:glyph(mark).shape};
}
const fields=['amount','persists'];
const states=[[0,0],[1,0],[0,1],[1,1]];

test('hold out one novel combination under all eight orientations, remapped substances, magnification and reversed meanings',()=>{
  let tested=0;
  for(let d=0;d<8;d++)for(let size=1;size<=3;size++)
    for(let field=0;field<2;field++)for(const reversed of [true,false])for(let missing=0;missing<4;missing++){
      const dictionary=new GlyphFamilies();
      const label=pair=>({amount:(!!pair[field]===reversed?17:-9),persists:(pair[0]===pair[1])===reversed});
      for(const [i,pair]of states.entries())if(i!==missing)
        dictionary.record(letter(...pair,i+1,d),label(pair),i);
      const query=letter(...states[missing],0,d,size),p=dictionary.propose(query,fields);
      assert(p?.conjecture);
      assert.deepEqual(p.outcome,label(states[missing]));
      assert(!p.readings.some(t=>t.witnesses.some(w=>w.form===p.form)));
      assert(!dictionary.measured.has(query.form));
      tested++;
    }
  assert.equal(tested,384);
});
test('the middle strokes and ordered arguments must be explained, and two observations do not determine a third',()=>{
  const a=new GlyphFamilies();
  const [p,q,r,s]=states.map(pair=>letter(...pair));
  a.record(p,{amount:0,persists:false},1);
  a.record(q,{amount:1,persists:true},2);
  assert.equal(a.propose(s,fields),undefined);
  a.record(r,{amount:0,persists:true},3);
  assert.deepEqual(a.propose(s,fields).outcome,{amount:1,persists:false});
  const different=letter(1,1,8,0,1,'##.##');
  assert.equal(a.propose(different,fields),undefined);
  const two={points:s.points.map(([x,y,c])=>[x,y,x<9?1:c])};
  assert.equal(a.propose(two,fields),undefined);
  assert.equal(profiles(s).length,2);
  assert.equal(glyphCells(glyph(s)).length,s.points.length);
  a.record(q,{amount:0,persists:true},4);
  assert.equal(a.propose(s,fields),undefined);
});
test('a single effect dimension can be inferred while its persistence remains unidentified',()=>{
  const a=new GlyphFamilies({noAgreement:true});
  for(const [i,p]of states.slice(0,3).entries())
    a.record(letter(...p),{amount:p[0],persists:p[0]===p[1]},i);
  assert.deepEqual(a.propose(letter(1,1),['amount']).outcome,{amount:1});
  assert.equal(a.propose(letter(1,1),fields),undefined);
});
test('the first stable observations support an unobserved effect, followed by independent confirmation or refutation',()=>{
  const frames=read(observations),experiment=read(evidence+'U183b-families.json.gz');
  const first=read(evidence+'U179-predictions.json.gz').calibration;
  assert.deepEqual(Object.values(experiment.scores).map(t=>t.proposed),[4,3,1]);
  const transition=i=>{
    const r=frames.rows[first[i]],g=parse(frames.states[r.before]);
    return {g,j:g.directions.indexOf(r.action),next:parse(frames.states[r.after])};
  };
  for(const exception of [false,true]){
    const book=new Rates({enabled:true,stableOnly:true,morphology:true});
    const open=transition(0),fresh=transition(2);
    book.see(open.g,open.j,undefined,open.next);
    const mark=fresh.g.choices[0][fresh.j].find(t=>book.law(t)?.analogy);
    assert(mark);
    const idea=book.law(mark);
    assert.equal(idea.n,0);
    assert.equal(book.study.forecast(mark),undefined);
    const role=mark.roles[0],next=structuredClone(fresh.next.values);
    if(exception)next[role]+=1;
    const result=book.see(fresh.g,fresh.j,undefined,{...fresh.next,values:next});
    assert.equal(result.analysis.readings[0].verified,!exception);
    assert.equal(book.law(mark).analogy,undefined);
    assert.equal(book.law(mark).effect[0],idea.effect[0]+Number(exception));
  }
});

test('a failed aggregate suspends uncertain meanings without erasing independent measurements',()=>{
  const book=new Rates({enabled:true,stableOnly:true,morphology:true});
  const first=read(evidence+'U179-predictions.json.gz').calibration;
  const frames=read(observations);
  const before=frames.rows[first[0]],g=parse(frames.states[before.before]);
  book.see(g,g.directions.indexOf(before.action),undefined,parse(frames.states[before.after]));
  const fresh=parse(frames.states[frames.rows[first[2]].before]);
  const guessed=fresh.choices[0].flat().find(t=>book.law(t)?.analogy);
  const old=g.choices[0][g.directions.indexOf(before.action)][0];
  const direct=book.law(old);
  assert(direct.n);
  const analogy=book.law(guessed).analogy;
  assert.deepEqual(book.study.suspend([{reading:{analogy}},{form:old.form}]),[guessed.form]);
  assert.equal(book.law(guessed),undefined);
  assert.deepEqual(book.law(old),direct);
});
