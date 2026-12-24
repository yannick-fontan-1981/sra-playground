// Offline teacher only. Inventory and provenance, never a proxy for comprehension.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const digest = x => createHash('sha256').update(x).digest('hex');
const [root, cache, mode] = process.argv.slice(2);
assert(root && ['--check','--write'].includes(mode), 'Provide oracle root, HID-08 capture directory and --check or --write');
const old = JSON.parse(gunzipSync(readFileSync('docs/hid/HID-08/lessons.json.gz')));
const names = readdirSync(root).filter(c => /^[A-Z0-9]{4}$/.test(c)).sort();
const same = (a,b) => a.action_ref === 'ACTION' + b.id &&
  (b.id !== 6 || a.data.x === b.data.x && a.data.y === b.data.y);
const games = {};
for (const c of names) {
  const prior = old.find(t => t.code === c);
  assert(prior, c);
  const dir = join(root,c);
  const files = readdirSync(dir,{recursive:true}).map(p => p.replaceAll('\\','/')).sort();
  const source = c + '_description_raisonnement.md';
  function record(file) {
    const data = readFileSync(join(dir,file));
    return {file, sha256:digest(data), lines:data.toString('utf8').trimEnd().split('\n').length};
  }
  const main = files.includes(source) ? record(source) : null;
  const dialogues = files.filter(f => f.endsWith('/simplified_dialogue.md')).map(record);
  const manuals = files.filter(f => f.endsWith('/manual_oracle.json')).map(file => {
    const data = readFileSync(join(dir,file));
    const {game_code, level, actions} = JSON.parse(data.toString('utf8').replace(/^\uFEFF/,''));
    assert.equal(game_code,c);
    return {file, level, actions, sha256:digest(data)};
  });
  const tape = join(cache,c+'.json.gz');
  assert(existsSync(tape),tape);
  const frames = gunzipSync(readFileSync(tape));
  const traces = JSON.parse(frames);
  assert.equal(traces.length,prior.levels.length,c);
  const levels = traces.map(({l,source,steps,won,code},i) => {
    assert.equal(code,c);
    assert.equal(l,i+1);
    const matches = manuals.filter(m => m.level === l && steps.length <= m.actions.length &&
      steps.length && steps.every((s,k) => same(m.actions[k],s)));
    const compatible = matches.map(m => m.file.split('/')[0]+(steps.length===m.actions.length?'':'-prefix'));
    const hist=prior.levels[i];
    return {n:l, source, steps:steps.length, won, compatible,
      sameAsHID08:hist.level===l&&hist.rows.length===steps.length&&hist.source===source&&hist.won===won};
  });
  games[c] = {
    main, dialogues,
    matchHID08:main ? main.sha256 === prior.doc?.digest : prior.doc ? false : null,
    manualFiles:manuals.length, manualLevels:new Set(manuals.map(m=>m.level)).size,
    manualsSHA256:digest(JSON.stringify(manuals.map(m=>[m.file,m.sha256]))),
    traceSHA256:digest(frames), levels,
  };
}
const rows = Object.values(games), levels=rows.flatMap(r=>r.levels);
const count = fn => rows.filter(fn).length;
const sum = (array,f) => array.reduce((a,t)=>a+f(t),0);
const summary = {
  games:names.length, descriptions:count(t=>t.main), identicalToHID08:count(t=>t.matchHID08),
  dialogueOnly:count(t=>!t.main&&t.dialogues.length), recordsOnly:count(t=>!t.main&&!t.dialogues.length),
  manualFiles:sum(rows,r=>r.manualFiles), manualLevels:sum(rows,r=>r.manualLevels),
  publicTraces:levels.length, publicSteps:sum(levels,t=>t.steps),
  winningTraces:levels.filter(t=>t.won).length, matchingActions:levels.filter(t=>t.compatible.length).length,
  matchingPriorCounts:levels.filter(t=>t.sameAsHID08).length,
};
assert.equal(summary.games,100);
assert.equal(summary.descriptions,100);
const target='docs/unified/distillation/sources.json';
const output = '{\n  "summary": '+JSON.stringify(summary)+',\n  "games": {\n'+
  names.map(c=>'    "'+c+'": '+JSON.stringify(games[c])).join(',\n')+'\n  }\n}\n';
if(mode==='--write') writeFileSync(target,output);
else assert.equal(digest(output),digest(readFileSync(target,'utf8').replaceAll('\r\n','\n')));
console.log(summary);
