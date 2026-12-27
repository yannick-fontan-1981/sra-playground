// Derive the candidate and the three preceding witnesses directly
// from a stable-image run. Colours here distinguish evidence status.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,evidence} from './harness.mjs';
import {contributed} from './glyph-novel.mjs';

const paper='#101924',panel='#192838',soft='#B6C6D5',white='#F3F7FA',mint='#8BE4C5',warm='#FFCE85';
const tile=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label=(x,y,s,size=19,color=soft,bold=400,align='start')=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold}" text-anchor="${align}">${s}</text>`;
function shape(form){
  const [shape,p]=form.split('/'),[w,h]=shape.split('x').map(Number);
  const cells=p.split(',').map(Number);
  assert.equal(cells.length,w*h);
  assert(cells.every(v=>v===-1||v===0));
  return {cells,w,h};
}
function figure(form,x,y,k,ink){
  const {cells,w,h}=shape(form);
  return cells.map((v,i)=>v<0?'':tile(x+(i%w-w/2)*k,y+(Math.floor(i/w)-h/2)*k,k,k,ink)).join('');
}
export function illustrate(t){
  const {hypotheses}=contributed(t);
  assert.equal(hypotheses.length,1);
  const [a]=hypotheses;
  const {profile,proof,witnesses}=a.readings[0];
  assert.equal(profile.axis,1);
  assert.deepEqual(proof.effect.map(v=>v.name),['first']);
  assert.deepEqual(proof.kept.map(v=>v.name),['agreement']);
  assert(a.judged&&a.matched);
  const r=t.packet.receipt;
  const infer=i=>r.unified.decisions[i].modeling.question.inference;
  const q=infer(a.at-1);
  const earlier=r.unified.decisions.slice(0,a.at-1).flatMap((_,i)=>infer(i).used);
  const before=witnesses.map(({form})=>earlier.find(t=>t.form===form&&t.observations>0));
  const mark=q.used.find(t=>a.form===t.form);
  assert.equal(mark.observations,0);
  const next=infer(a.at);
  assert(next.used.slice(0,next.active).some(t=>t.form===mark.form&&t.observations>0&&
    t.roles.join()===mark.roles.join()&&t.retained===mark.retained));
  const slots=new Set(),index=new Map();
  const cells=before.concat(mark).map(t=>{
    const {cells,w,h}=shape(t.form);
    const upper=cells.slice(0,w).filter(t=>t===0).length;
    const lower=cells.slice(-w).filter(t=>t===0).length;
    assert(w===3&&(h===1||h===3));
    assert([1,3].includes(upper)&&[1,3].includes(lower));
    assert.equal(t.retained,upper!==lower);
    const sign=t.effect[0];
    if(index.has(upper))assert.equal(index.get(upper),sign);
    index.set(upper,sign);
    const x=230+397*Number(lower===1),y=166+150*Number(upper===3);
    slots.add([x,y].join());
    const novel=t===mark,ink=novel?warm:white;
    return tile(x,y,385,138,novel?'#35312E':panel,12)+figure(t.form,x+65,y+69,22,ink)+
      label(x+130,y+32,novel?'PRÉVU AVANT LE CHOIX':'DÉJÀ OBSERVÉ',15,novel?warm:soft,650)+
      label(x+130,y+78,(sign>0?'+':'−')+Math.abs(sign),40,ink,700)+
      label(x+130,y+113,t.retained?'puis à chaque tour':'une seule fois',21,ink,500);
  }).join('');
  assert.equal(slots.size,4);
  const triplet=a.actual.join('   /   ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="660" viewBox="0 0 1080 660" font-family="Segoe UI, Arial, sans-serif">
  <title>Prévision d’un quatrième signe à partir de trois autres</title>
  <desc>Les deux extrémités du signe renseignent séparément sur la variation et sa répétition.</desc>
  `+tile(0,0,1080,660,paper)+
    label(56,48,'REGN    /    NIVEAU '+r.steps[a.at-1].level+'    /    GESTE '+a.at+'    /    IMAGES STABLES',16,mint,650)+
    label(56,96,'Un signe encore jamais choisi',39,white,700)+
    label(422,148,'Bas plein',21,soft,600,'middle')+
    label(820,148,'Bas réduit à un point',21,soft,600,'middle')+
    label(56,225,'Haut réduit',21,white,600)+label(56,251,'à un point',21,white,600)+
    label(56,393,'Haut plein',21,white,600)+cells+
    label(56,500,'Le haut indique le sens de la variation. Des extrémités différentes suggèrent la répétition.',21,soft)+
    tile(56,532,956,92,'#173B3C',12)+
    label(78,567,'VÉRIFIÉ APRÈS LE GESTE',16,mint,700)+
    label(78,599,'Les trois jauges ont la valeur prévue. Le signe reste actif.',21,white,500)+
    label(979,591,triplet,33,mint,700,'end')+'</svg>\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const t=read(evidence+'U183c-trials.json.gz').find(t=>t.start===null&&
    t.packet.receipt.policy==='counted-factoredmorphology'&&t.packet.receipt.view==='native');
  const svg=illustrate(t),file=evidence+'U183c-analogy.svg';
  if(mode==='--write')writeFileSync(file,svg);
  else assert.equal(svg,readFileSync(file,'utf8').replaceAll('\r\n','\n'));
}
