// Cross-link the shared live contract with the retained lot sessions. Some tickets omit click coordinates.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const root='docs/diagnostics/sic-clarity-lot-1/';
const games=JSON.parse(readFileSync(root+'campaign-2/bilan-21.json')).games;
const shared=[];
for(const file of process.argv.slice(2))for(const line of readFileSync(file,'utf8').trim().split(/\r?\n/)){
  const data=JSON.parse(line), game=data.code;
  const row=games.find(g=>g.game===game);
  if(!row)continue;
  const dir=root+'native-'+row.sourceSha.slice(0,8)+'/'+game;
  const proof=JSON.parse(gunzipSync(readFileSync(dir+'-source-proof.json.gz')));
  const receipt=JSON.parse(readFileSync(dir+'-receipt.json'));
  assert.equal(proof.sourceSha,row.sourceSha);
  assert.equal(receipt.sourceSha,row.sourceSha);
  const tickets=data.executedTickets;
  const groups=[], resets=[];
  for(const [i,t] of tickets.entries()){
    if(t.resets!==(i?tickets[i-1].resets:0))resets.push(i);
    if(!t.actionIndex)groups.push(0);
    groups[groups.length-1]++;
  }
  const series=groups.filter(n=>n>1);
  assert.deepEqual(tickets.map(t=>[t.level,t.action]),proof.examples.map(e=>[e.level,'ACTION'+e.command.id]));
  assert.deepEqual(resets,(proof.recoveryExamples??[]).filter(e=>e.operation==='reset').map(e=>e.sequence));
  assert.deepEqual(series,receipt.series);
  assert.equal(data.resets,receipt.recoveries.reset);
  assert.equal(data.start,1);
  assert.equal(data.parallelWorkers,1);
  shared.push(game);
  console.log('WITNESS '+JSON.stringify({game,commands:tickets.length,continued:tickets.length-groups.length,series:series.length,resets}));
}
assert.deepEqual(shared.sort(),['DC22','ETAG','SS03','SS04']);
