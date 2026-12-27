// Show the two measured argument conventions on exactly one physical
// transition. This chart is rebuilt from the intervention receipts.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fallbackPalette} from '../../src/runtime/display-palette.ts';
import {read,evidence,digest} from './harness.mjs';
import {observations,parse} from './glyph-forks.mjs';

const paper='#101924',panel='#192838',soft='#B6C6D5',white='#F3F7FA',mint='#8BE4C5';
const tile=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label=(x,y,s,size=19,color=soft,bold=400,align='start')=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold}" text-anchor="${align}">${s}</text>`;
function mark(t,x,y,k,paints,swap){
  const [dims,mask]=t.form.split('/'),[w,h]=dims.split('x').map(Number);
  const cells=mask.split(',').map(Number);
  assert.equal(cells[0],0);assert.equal(cells[w-1],1);
  assert.equal(t.roles.length,2);
  return cells.map((v,i)=>v<0?'':tile(x+(i%w-w/2)*k,y+(Math.floor(i/w)-h/2)*k,
    k,k,paints[t.roles[swap[v]]])).join('');
}
function trial(data,s){
  const row=data.rows[s.index],g=parse(data.states[row.before]);
  const chosen=g.choices[0][g.directions.indexOf(row.action)];
  return {g,chosen:chosen.filter(t=>t.roles.length===2)};
}
export function illustrate(){
  const ref=read(evidence+'U186a-variations.json.gz');
  const {paired,checks}=read(evidence+'U186a-swaps.json.gz');
  const data=read(observations);
  assert.equal(ref.archive,digest(data.rows));
  const [a,b]=[ref,paired[1]].map(batch=>{
    const i=batch.scores.findIndex(t=>t.index===0&&t.family==='original');
    const t=batch.scores[i],probe=t.entries.find(s=>s.effects?.some(v=>v.length===2&&v.includes(null)));
    assert.equal(checks[i].identical,true);
    const test=t.entries[t.entries.indexOf(probe)+1];
    const {g,chosen}=trial(data,test),earlier=trial(data,probe);
    const signature=chosen[0].form;
    const [source,target,swap]=batch.alphabets[i].pairs.find(([s])=>s===signature);
    assert.equal(source,target);
    assert(earlier.chosen.concat(chosen).every(x=>x.form===target));
    assert.deepEqual(earlier.chosen.map(v=>v.roles),[[2,0],[0,2]]);
    assert.deepEqual(chosen.map(v=>v.roles),[[2,1],[1,0]]);
    assert.equal(probe.survivors,3);
    assert.equal(test.survivors,1);
    assert.deepEqual(probe.actual,g.values);
    const [effects]=test.effects;
    const measured=g.values.slice();
    for(const t of chosen)swap.forEach((k,j)=>measured[t.roles[k]]+=effects[j]);
    assert.deepEqual(measured,test.actual);
    return {g,chosen,earlier,swap,effects,measured};
  });
  assert.deepEqual(a.swap,[0,1]);assert.deepEqual(b.swap,[1,0]);
  assert.deepEqual(a.effects,[-6,6]);assert.deepEqual(b.effects,[6,-6]);
  assert.deepEqual(a.measured,b.measured);
  const paints=a.g.meters.map(({ink})=>fallbackPalette[ink]);
  const cards=[a,b].map(({chosen,swap,effects},i)=>{
    const x=50+502*i;
    return tile(x,232,478,272,panel,12)+
      label(x+28,270,'GESTE 7    /    ÉCRITURE '+(i?'B':'A'),17,mint,700)+
      chosen.map((t,j)=>{
        const c=x+126+222*j;
        return mark(t,c,346,32,paints,swap)+effects.map((v,h)=>
          label(c+(h?37:-37),430,v>0?'+'+v:'−'+Math.abs(v),25,paints[t.roles[swap[h]]],700,'middle')).join('');
      }).join('')+label(x+239,477,'La couleur de '+(i?'droite':'gauche')+' donne 6.',23,white,600,'middle');
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="660" viewBox="0 0 1080 660" font-family="Segoe UI, Arial, sans-serif">
  <title>Un transfert et deux conventions graphiques</title>
  <desc>Dans les deux écritures, la troisième jauge cède six unités à la première par la deuxième.</desc>
  `+tile(0,0,1080,660,paper)+label(50,48,'REGN    /    NIVEAU 3    /    EXPÉRIENCE SUR LES COULEURS',16,mint,650)+
    label(50,94,'Un transfert, deux écritures',39,white,700)+
    tile(50,122,980,90,panel,12)+a.earlier.chosen.map((t,i)=>mark(t,110+i*105,167,18,paints,a.swap)).join('')+
    label(163,174,'+',24,soft,600,'middle')+
    label(288,161,'Au geste 6, les deux signes se compensent.',22,white,600)+
    label(288,190,'La somme est nulle. Le sens du transfert reste inconnu.',20,soft)+cards+
    label(50,552,'Même résultat observé avec les deux écritures',23,white,600)+
    [2,1,0].map((i,j)=>label(58+j*335,615,['Rouge','Vert','Bleu'][i]+'   '+a.g.values[i]+'  →  '+a.measured[i],29,paints[i],700)).join('')+
    '</svg>\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U186a-roles.svg',v=illustrate();
  if(mode==='--write')writeFileSync(f,v);
  else assert.equal(readFileSync(f,'utf8').replaceAll('\r\n','\n'),v);
}
