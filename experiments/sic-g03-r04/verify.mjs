// Run with Node 24. Public development corpus, never a reserve.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { start, observe, act, zone } from './game.mjs';
import { subject } from './witness.mjs';
import { prove, clicks } from './oracle.mjs';
import { checkPhysics } from './conformity.mjs';

const json = JSON.stringify;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = x => hash(json(x));
const wire = s => JSON.parse(json(observe(s)));
const binary = [0,1];
const domain = [];
for (const mode of ['clear','repair','conflict','blind'])
  for (const skin of binary) for (const fork of binary)
    for (const origin of binary) for (const cross of binary)
      for (const pair of ['00','01','10','11'])
        domain.push({ mode, skin, fork, origin, cross, pair });
const cases = mode => domain.filter(w => w.mode === mode);
const solvable = domain.filter(w => w.mode !== 'blind');
const clear = cases('clear');
const files = ['PROTOCOLE.md','game.mjs','oracle.mjs','conformity.mjs','witness.mjs','verify.mjs'];
const result = {
  schema:'prismes-r04-v1', engineRuns:0, reserve:false, node:process.version,
  sha256:Object.fromEntries(files.map(f => [f, hash(readFileSync(new URL(f,import.meta.url)))])),
  physics:checkPhysics(domain), search:{}, witness:{}, examples:[],
};

// The only deleted evidence is the wire layer between sockets and buttons at
// step 3. Both copies are edited. The full readings remain in the transcript.
function eraseLink(p) {
  if (p.stepIndex === 3) for (const f of [p.frame,...p.frames])
    for (let y=12; y<=24; y++) f[y].fill(f[0][0]);
  return p;
}
function eraseReading(side) {
  return s => {
    const p = wire(s);
    // Clear worlds only. Redact any return of one source, preserving wiring.
    if (s.step >= 4 && s.lastRead === side)
      for (const f of [p.frame,...p.frames])
        for (let y=40; y<=44; y++) f[y].fill(f[39][31],24,39);
    return p;
  };
}
// Track the measured side outside the public game for the channel ablations.
function markedMove(s, a) {
  const t = act(s,a), i = 'LR'.indexOf(zone(a));
  if (i >= 0 && s.step >= 3) t.lastRead = s.split ? i ^ s.cross : s.origin;
  return t;
}
const trees = {};
function test(name, worlds, expected, opts={}) {
  const r = prove({ worlds, initial:start, move:act, project:observe, ...opts });
  const { guaranteed, nodes, edges, tree, roots } = r;
  assert.equal(guaranteed, expected, name);
  assert.ok(roots.every(n => n.winning.join() === (expected ? 'C' : '')), name);
  result.search[name] = { worlds:worlds.length, guaranteed, nodes, edges, treeSha256:digest(tree) };
  trees[name] = tree;
  if (process.argv.includes('--trees')) process.stderr.write(json({name,tree})+'\n');
  return tree;
}
const joint = test('joint',solvable,true);
const main = test('clear',clear,true);
test('repair',cases('repair'),true);
test('conflict',cases('conflict'),true);
test('blind',cases('blind'),false);
test('withBlind',domain,false);
test('short',solvable,false,{cap:5});
test('shortClear',clear,false,{cap:5});
test('withoutLink',clear,false,{project:s=>eraseLink(wire(s))});
for (const i of binary)
  test('withoutSource'+i,clear,false,{move:markedMove,project:eraseReading(i)});

const byPath = tree => new Map(tree.map(n=>[json([n.history,n.packets]),n]));
const joints = byPath(joint), clears = byPath(main), dropped = byPath(trees.withoutLink);
const blind = byPath(trees.blind);
function histogram(p) {
  const h = Array(16).fill(0);
  for (const row of p.frame) for (const c of row) h[c]++;
  return h;
}
function mirror(p) {
  for (const f of [p.frame,...p.frames]) for (const row of f) row.reverse();
  return p;
}
function reflect(a) { return {id:6,data:{x:63-a.data.x,y:a.data.y}}; }
function label(w) { return [w.skin,w.fork,w.origin,w.cross,w.pair].join('/'); }

// No case argument reaches the controller. Only JSON packets cross the boundary.
function episode(w, flip=false, drop=false) {
  const next = subject(), actions=[], packets=[], decisions=[], names=[];
  let s = start(w);
  for (;;) {
    const p = wire(s);
    if (flip) mirror(p);
    if (drop) eraseLink(p);
    packets.push(p);
    if (p.state !== 'NOT_FINISHED') break;
    const before = json(p);
    const d = next(p);
    assert.equal(json(p),before);
    decisions.push(d);
    if (!d.action) break;
    const a = flip ? reflect(d.action) : d.action;
    assert.equal(a.id,6);
    assert.ok(actions.length < 6);
    names.push(zone(a)); actions.push(a);
    s = act(s,a);
  }
  return {w, names, actions, packets, decisions, state:packets.at(-1).state};
}
const transcripts = [];
const canonical = new Map();
for (const w of domain) {
  const log = episode(w), { actions, names, packets, decisions, state } = log;
  const ids = packets.map(digest), prefix = names.slice(0,4);
  const key = [w.mode,label(w)].join('/');
  assert.deepEqual(prefix,['C','C',w.skin ? 'c':'b','LR'[w.fork]],key);
  assert.equal(state, w.mode === 'blind' ? 'NOT_FINISHED' : 'WIN',key);
  assert.equal(actions.length,w.mode === 'blind' ? 5 : 6);
  const flipped = episode(w,true);
  assert.deepEqual(flipped.actions,actions);
  assert.equal(flipped.state,state);
  const repeat = names[3] === names[4];
  assert.equal(repeat,w.mode === 'clear' && (w.fork ^ w.cross) !== w.origin,key);
  if (repeat) assert.deepEqual(actions[3],actions[4]);
  else assert.ok(actions.slice(0,4).every(a => json(a)!==json(actions[4])));
  const expected = {clear:'clear',repair:'unreadable',conflict:'contradiction',blind:'unreadable'};
  assert.equal(decisions[4].diagnosis,expected[w.mode]);
  assert.equal(decisions[5].reason,({clear:'consume-both',repair:'consume-independent',
    conflict:'consume-independent',blind:'incomplete'})[w.mode]);
  assert.ok(decisions[5].seen[0] && decisions[5].seen[1] === (w.mode!=='blind'));
  const lookup = w.mode === 'blind' ? blind : joints;
  for (let i=0; i<decisions.length; i++) {
    const n = lookup.get(json([names.slice(0,i),ids.slice(0,i+1)]));
    assert.ok(n, key+' A'+(i+1));
    assert.deepEqual(n.winning,w.mode==='blind' ? [] : [names[i]],key+' A'+(i+1));
  }
  const stats = result.witness[w.mode] ??= {worlds:0, wins:0, abstentions:0, repeat:0,
    change:0, gestures:0, mirrored:0};
  stats.worlds++; stats.mirrored++; stats.gestures += actions.length;
  stats[repeat?'repeat':'change']++;
  stats[state==='WIN'?'wins':'abstentions']++;
  canonical.set(key,log);
  const trace = { key, ids, actions, decisions, state };
  transcripts.push(trace);
  if (process.argv.includes('--traces')) process.stderr.write(json(trace)+'\n');
  if (!w.skin && !w.fork && !w.cross && w.pair==='11' && (w.mode==='clear'||!w.origin))
    result.examples.push(trace);
}
result.transcriptsSha256 = digest(transcripts);
for (const w of cases('blind')) {
  const a = canonical.get('blind/'+label(w)), b = canonical.get('repair/'+label(w));
  assert.equal(json(a.packets.slice(0,5))===json(b.packets.slice(0,5)),true);
  assert.deepEqual(a.actions,b.actions.slice(0,5));
  assert.notEqual(digest(a.packets[5]),digest(b.packets[5]));
}

// Compute the remaining alternatives after either reader, using the actual
// responses. In particular a guessed answer can win on an individual board.
function partitions(logs, name) {
  const groups = new Map();
  for (const l of logs) {
    const s = l.actions.slice(0,4).reduce(act,start(l.w));
    const bytes = json(observe(act(s,clicks[name])));
    if (!groups.has(bytes)) groups.set(bytes,new Set());
    groups.get(bytes).add(l.w.pair);
  }
  return [...groups.values()].map(g=>g.size).sort();
}
const twins = new Map(), rivals = { repeat:0, change:0, left:0, right:0 };
for (const w of clear) {
  const l = canonical.get('clear/'+label(w)), {packets:p,actions:a,names} = l;
  const current = json(p[4]);
  if (!twins.has(current)) twins.set(current,[[],[]]);
  twins.get(current)[w.origin].push(l);
  const masked = episode(w,false,true);
  assert.deepEqual(masked.actions,a.slice(0,4));
  assert.equal(masked.decisions[4].reason,'missing-first-link');
  const short = dropped.get(json([names.slice(0,4),masked.packets.map(digest)]));
  assert.deepEqual(short.winning,[]);
  for (const [strategy,button] of Object.entries({
    repeat:names[3], change:names[3]==='L'?'R':'L', left:'L', right:'R',
  })) if (names[4] === button) rivals[strategy]++;
}
assert.equal(twins.size,16);
assert.deepEqual(Object.values(rivals),[32,32,32,32]);
result.rivalsSafeOnClear = rivals;
result.twins = [];
for (const [bytes, groups] of twins) {
  const first = groups[0][0];
  const record = { current:hash(bytes), skin:first.w.skin, fork:first.names[3],
    cross:first.w.cross, mark:first.w.pair[first.w.origin], choices:[] };
  for (const logs of groups) {
    const l = logs[0];
    assert.equal(logs.length,2);
    for (const item of logs) {
      assert.deepEqual(item.actions.slice(0,4),first.actions.slice(0,4));
      for (let i=0;i<=4;i++) {
        const a = item.packets[i], b = first.packets[i];
        assert.deepEqual(histogram(a),histogram(b));
        assert.ok(json(eraseLink(structuredClone(a))) === json(eraseLink(structuredClone(b))));
      }
    }
    const prefix = l.names.slice(0,4), ids = l.packets.slice(0,5).map(digest);
    const n = clears.get(json([prefix,ids]));
    assert.equal(n.size,2);
    const safe = n.winning[0], alternative = safe==='L'?'R':'L';
    assert.deepEqual(n.winning,[l.names[4]]);
    const gain = partitions(logs,safe), stale = partitions(logs,alternative);
    assert.deepEqual(gain,[1,1]); assert.deepEqual(stale,[2]);
    // One and the same later receipt can demand different submissions if the
    // first mark changed. Both terminal glyphs really enter the response.
    for (const item of logs) for (const i of binary) {
      const pair = [...item.w.pair]; pair[i] = String(1-Number(pair[i]));
      const other = canonical.get('clear/'+label({...item.w,pair:pair.join('')}));
      assert.deepEqual(item.actions.slice(0,5),other.actions.slice(0,5));
      assert.notEqual(item.names[5],other.names[5]);
      const changed = i===item.w.origin ? 4 : 5;
      assert.notEqual(digest(item.packets[changed]),digest(other.packets[changed]));
      assert.equal(digest(item.packets[9-changed]),digest(other.packets[9-changed]));
    }
    record.choices.push({prior:ids[3],safe,gain,stale});
  }
  assert.notEqual(record.choices[0].prior,record.choices[1].prior);
  assert.notEqual(record.choices[0].safe,record.choices[1].safe);
  result.twins.push(record);
}
console.log(JSON.stringify(result,null,2));
