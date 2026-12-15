import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bind, instantiate } from '../src/sic/algebra/terms.ts';
import { groupBy, join, project, row, select } from '../src/sic/algebra/relations.ts';
import { contrasts, type Trial } from '../src/sic/algebra/contrasts.ts';
import { supportGraph } from '../src/sic/inner-voice-support.ts';

const { click } = JSON.parse(readFileSync(new URL('./fixtures/gsr-algebra/protocol.json', import.meta.url), 'utf8'));
const trials: Trial[] = click.x.map((x: number, i: number) => ({
  source: 'trial/' + (i + 1), scope: 'session/1', revision: i + 1, command: 'ACTION6', role: 'cell',
  before: { color: click.initial, x, neighbor: click.neighbor[i] }, outcome: click.result[i],
}));

test('Logos bindings respect repeated variables, alpha renaming, typed values and literal $', () => {
  const domain = [0, 1, false, true, '1', '$x'];
  const rows = domain.flatMap(a => domain.map(b => row({a,b}, 'observed')));
  for (const variable of ['x','other']) {
    const pattern = {a:{variable}, b:{variable}};
    const answers = select(rows, pattern);
    assert.deepEqual(answers.map(r => r.values), domain.map(x => ({a:x,b:x})));
    for (const r of answers) assert.deepEqual(instantiate(pattern, bind(pattern,r.values)!), r.values);
  }
  assert.equal(select(rows,{a:1,b:true}).length,1);
  assert.equal(bind({a:{variable:'x'}},{}), undefined);
  assert.throws(() => instantiate({a:{variable:'missing'}},{}));
  assert.throws(() => bind({a:{variable:'bad.path'}},{a:1}));
  for (const n of [NaN,Infinity,-0,0.5,2**53]) assert.throws(() => row({n}, 's'));
  assert.throws(() => row({}, ''));
});

test('all 256 pairs of small relations agree with exhaustive natural join and projection', () => {
  const bits = [0,1];
  const domain = bits.flatMap(k => bits.map(v => ({k,v})));
  const subset = (mask: number) => domain.filter((_,i) => mask & (1 << i));
  for (let i=0; i<16; i++) for (let j=0; j<16; j++) {
    const a = subset(i), b = subset(j);
    const result = join(a.map(({k,v}) => row({k,x:v},'a')), b.map(({k,v}) => row({k,y:v},'b')), ['k'],16);
    assert.equal(result.status,'complete');
    const expected = a.flatMap(l => b.filter(r => l.k === r.k).map(r => ({k:l.k,x:l.v,y:r.v})));
    assert.deepEqual(result.rows.map(r => r.values),expected);
    assert.deepEqual(project(result.rows,['k']).map(r => r.values.k), [...new Set(expected.map(e => e.k))]);
  }
});

test('missing keys, incompatible roles and incomplete exploration remain distinguishable', () => {
  const a = row({id:1, role:'x'},'A'), b = row({id:1,role:'y'},'B'), c = row({role:'x'},'C');
  const g = groupBy([a,b,c],['id']);
  assert.equal(g.groups.size,1);
  assert.deepEqual(g.missing,[c]);
  const result = join([a,c],[b],['id'],1);
  assert.equal(result.status,'complete');
  assert.deepEqual(result.rows,[]);
  assert.deepEqual(result.missing,[c]);
  assert.equal(join([a],[a,b],['id'],1).status,'incomplete');
  assert.throws(() => join([a],[b],[],-1));
});

test('projected evidence retains alternatives and withdrawals follow the existing graph', () => {
  const a = row({k:1},'A'), b = row({k:1},'B');
  const result = join([a,a,b],[row({k:1,v:2},'A')],['k'],2);
  assert.equal(result.status,'complete');
  assert.deepEqual(result.rows.map(r => r.sources),[['A'],['A','B']]);
  const alternatives = project([a,b,a],['k']);
  const graph = supportGraph('trial',[
    {id:'A',kind:'observation',aliases:['alias']}, {id:'B',kind:'observation'},
  ],[
    ...alternatives.map(r => ({claim:'access',all:r.sources,rule:'project',version:'1'})),
    {claim:'value',all:['A'],rule:'read',version:'1'},
  ]);
  const reduced = graph.withdraw('alias')!;
  assert.equal(reduced.explain('value').status,'unknown');
  assert.deepEqual(reduced.explain('access').positive,[['B']]);
  assert.equal(graph.explain('value').status,'supported');
});

test('frozen clicks: exact conflicts at each cutoff, without selecting a relevant property', () => {
  for (let asOf=0; asOf<=trials.length; asOf++) {
    const result = contrasts([...trials].reverse(),'session/1',asOf,28);
    assert.equal(result.status,'complete');
    const prefix = trials.slice(0,asOf);
    const expected = prefix.flatMap((b,j) => prefix.slice(0,j).filter(a => a.outcome !== b.outcome)
      .map(a => [a.source,b.source]));
    assert.deepEqual(result.pairs.map(p => p.sources),expected);
    if (asOf >= 3) assert.deepEqual(result.pairs[0],{
      sources:['trial/1','trial/3'],shared:{color:1,x:2},
      changes:[{key:'neighbor',from:6,to:7}],missing:[],
    });
    if (asOf === 8) assert.equal(result.pairs.length,16);
  }
  assert.equal(contrasts(trials,'session/1',8,27).status,'incomplete');
});

test('scope, role, command, missing observations and duplicate sources', () => {
  const [a,,b] = trials as [Trial,Trial,Trial];
  const other = (source:string) => ({...b,source});
  const hidden = {...other('hidden'),outcome:undefined};
  const result = contrasts([a,a,{...other('level'),scope:'session/2'}, {...other('role'),role:'other'},
    {...other('command'),command:'ACTION1'}, hidden, hidden,
    {...b,before:{color:1,x:2}}],a.scope,3,1);
  assert.equal(result.status,'complete');
  assert.deepEqual(result.unreadable,['hidden']);
  assert.deepEqual(result.pairs[0]?.missing,['neighbor']);
  assert.deepEqual(result.pairs[0]?.changes,[]);
  assert.throws(() => contrasts([a,{...a,outcome:4}],a.scope,3,1));
});

test('renaming measurements and withdrawing a source preserves unrelated conflicts', () => {
  const renamed = trials.map(t => ({...t, before:{
    p:t.before.x!, q:t.before.neighbor!, r:t.before.color!,
  }}));
  const full = contrasts(renamed,'session/1',8,28);
  const cut = contrasts(renamed.slice(1),'session/1',8,28);
  assert.equal(full.status,'complete');
  assert.equal(cut.status,'complete');
  assert.deepEqual(full.pairs[0]?.changes,[{key:'q',from:6,to:7}]);
  assert.deepEqual(cut.pairs,full.pairs.filter(p => !p.sources.includes('trial/1')));
  assert.equal(cut.pairs.length,12);
});
