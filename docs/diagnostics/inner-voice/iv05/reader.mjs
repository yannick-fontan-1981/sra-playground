// Build an offline laboratory projection with the same dialogue and link
// renderers as the ordinary summary. No solver or privileged state here.
import {readFile,writeFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {labels} from '../iv03/common.mjs';
import assert from 'node:assert/strict';
const url=f=>new URL(f,import.meta.url);
const get=f=>readFile(url(f),'utf8');
const [s,p,l,t,guard,view,template]=await Promise.all([
  ...['ss11','prsm','../iv03/life','../iv03/ss10','protected'].map(async n=>JSON.parse(await get(n+'.json'))),
  get('../../../../src/sic/inner-voice-view.ts'),get('reader.html')]);
const at=(group,n)=>group.find(r=>r.n===n);
const actor=rows=>rows.map(({n,fields,phase,revision})=>({n,fields,phase,revision}));
const prism=rows=>rows.map(({n,fields,revision,alsoBefore})=>({n,fields,revision,alsoBefore,
  phase:revision?'after':'before'}));
const crossing=t.dialogue.filter(d=>d.view==='on request').map(d=>({n:d.at,phase:'after',fields:d.fields}));
const repaired=guard.find(g=>g.game==='SS10'&&g.mode==='active').notice;
const fault=structuredClone(crossing.filter(r=>[295,296].includes(r.n)));
Object.assign(fault[0],{revision:'applied'});
for(const k of labels.slice(3))fault[0].fields[k]=repaired[k];
const data=[
  ['SS11 · Observation',actor(s.observation.rows),[[17,18]],36],
  ['SS11 · Temporary exclusion',actor(s.active.rows),[[17,18],[27,36]],36],
  ['PRSM · Observation',prism(p.reference),[],17],
  ['PRSM · Scoped revision',prism(p.active),[[17,24]],17],
  ['LIFE · Original request',l.rows.map(r=>({n:r.n,fields:r.display,phase:'after'})),[[37,38],[45,46]],37],
  ['LIFE · Constructed pauses',['moved','ambiguous'].map(n=>({n,fields:l.mutations.response[n].post,phase:'pause'})),[],'moved'],
  ['SS10 · Access',crossing,[[295,296]],295],
  ['SS10 · Injected fault',fault,[[295,296]],295]
];
for(const [,rows,links] of data){
  for(const row of rows){
    assert.deepEqual(Object.keys(row.fields),labels);
    if(row.phase==='pause')assert.ok(!row.fields.observed.text);
    if(row.fields.usedAt.text)assert.ok(links.some(([a])=>a===row.n));
  }
  for(const [a,b] of links)assert.ok(at(rows,a).fields.usedAt.text&&at(rows,b));
}
const render=stripTypeScriptTypes(view,{mode:'strip'}).replaceAll('export ','');
const html=template.replace('/* VIEW */',()=>render).replace('/* DATA */',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
if(process.argv.includes('--write'))await writeFile(url('IV-05.html'),html);
else assert.equal(await get('IV-05.html'),html);
console.log('Laboratory timeline',data.reduce((n,x)=>n+x[1].length,0),'decisions and suspensions');
