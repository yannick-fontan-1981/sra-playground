// Reconstruct one masked choice and the competing interpretations
// from the proposals written before the observation and the later audit.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fallbackPalette as colors} from '../../src/runtime/display-palette.ts';
import {read,evidence} from './harness.mjs';

const bg='#0E1825',fg='#F2F8FF',muted='#B6C9DA',accent='#84E5CB',card='#192B3D',line='#304659';
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text=(x,y,s,z=20,c=muted,b=400,a='start')=>
  `<text x="${x}" y="${y}" font-size="${z}" font-weight="${b}" fill="${c}" text-anchor="${a}">${s}</text>`;
function drawing(x,y,s,shape,color){
  const [size,mask]=shape.split('/'),[w,h]=size.split('x').map(Number);
  return mask.split(',').map(Number).map((u,i)=>u<0?'':
    box(x+s*(i%w-w/2),y+s*(Math.floor(i/w)-h/2),s,s,color)).join('');
}
export function chart(data){
  const i=data.palettes.findIndex(t=>t.kind==='misleading'&&t.labels.every((k,j)=>k!==t.actual[j]));
  const {actual,labels}=data.palettes[i];
  const r=data.controls.find(t=>t.links&&t.stableOnly).runs[i].history;
  const at=r.findIndex(t=>t.binding?.checked?.common.some(q=>q.effect&&q.retained));
  const row=r[at],{scenarios,common,identity}=row.hypothesis.options;
  const {checked}=row.binding;
  const [novel]=common;
  const current=checked.among[0];
  assert.equal(checked.among.length,1);
  assert.equal(scenarios.length,6);
  assert.equal(novel.kept,true);
  assert.equal(checked.identity,false);
  const [k]=scenarios[current].novel[0].roles;
  const ink=labels[k];
  const target=actual[k];
  assert.deepEqual(scenarios[current].projection,row.actual);
  assert.equal(new Map(row.binding.links).get(ink),target);
  const stamp=(x,y,c)=>box(x,y-18,20,20,colors[c],3);
  const map=(x,y,t)=>[...t.links].map(([a,b],j)=>{
    const pos=x+78*j;
    return stamp(pos,y,a)+text(pos+24,y,'→',18)+stamp(pos+46,y,b);
  }).join('');
  const bars=(x,y,v)=>v.map((n,j)=>stamp(x+70*j,y,actual[j])+text(x+26+70*j,y,n,21,fg,650)).join('');
  const lines=scenarios.map((t,j)=>{
    const y=253+j*52;
    return (j===current?box(502,y-33,612,46,'#1E4D4B',7):'')+
      map(517,y,t)+bars(780,y,t.projection)+
      (j===current?text(1094,y,'observé',17,accent,700,'end'):
        j===identity?text(1094,y,'réfuté',17,'#FF9E8D',600,'end'):'');
  }).join('');
  const number=novel.effect[0];
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="675" viewBox="0 0 1180 675" font-family="Segoe UI, Arial, sans-serif">'+
    box(0,0,1180,675,bg)+
    text(46,43,'REGN   /   GESTE '+(at+1)+'   /   COULEURS PERMUTÉES   /   SANS ANIMATION',17,accent,700)+
    text(44,95,'Le signe est compris avant que sa cible soit connue',37,fg,670)+
    box(44,128,404,451,card,17)+box(470,128,665,451,card,17)+
    text(76,169,'AVANT LE CHOIX',17,accent,700)+
    drawing(132,257,30,novel.form,colors[ink])+
    text(211,249,(number<0?'−':'+')+Math.abs(number)+' unités',31,fg,650)+
    text(211,284,'Effet persistant',21,fg,500)+
    box(75,335,338,1,line)+
    text(76,379,'Les six lectures s’accordent',21,fg,550)+
    text(76,412,'sur ces deux propriétés.',21,fg,550)+
    text(76,476,'Pour ce signe inédit,',20)+
    text(76,508,'les trois jauges sont encore',20)+
    text(76,540,'des cibles possibles.',20)+
    text(515,169,'SIX HYPOTHÈSES AVANT LE GESTE',17,accent,700)+
    text(517,207,'Signe → jauge',18)+text(780,207,'Valeurs prévues',18)+lines+
    text(514,552,'La première ligne suppose que les couleurs coïncident.',17)+
    text(46,633,'Après le choix',22,fg,650)+stamp(232,634,ink)+text(259,633,'→',22)+stamp(291,634,target)+
    text(332,633,'Le nouvel état confirme une seule correspondance et les deux propriétés.',21,accent,550)+
    '</svg>\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U191a-reading.svg',value=chart(read(evidence+'U191a-palette.json.gz'));
  if(mode==='--write')writeFileSync(file,value);
  else assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),value);
}
