// A compact rendering of the symbolic measurements, using the same inks as
// the public display. No trajectory, prediction or label flows to a student.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fallbackPalette} from '../../src/runtime/display-palette.ts';
import {read,evidence} from './harness.mjs';
import {observations,parse} from './glyph-forks.mjs';

const out=evidence+'U179-signs.svg';
const white='#F2F6F9',muted='#C4D0DF',quiet='#9BAEC3',accent='#8FEAD5',base='#0F1724';
const font="font-family='Segoe UI, DejaVu Sans, sans-serif'";
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
const label=(x,y,text,size=18,color=white,weight=400)=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const value=n=>n<0?'−'+Math.abs(n):n>0?'+'+n:'0';
function mark(form,colors,x,y,scale){
  const [size,items]=form.split('/'),[a,b]=size.split('x').map(Number);
  return items.split(',').map((v,i)=>+v<0?'':rect(x+scale*(i%a-a/2),y+scale*(Math.floor(i/a)-b/2),scale,scale,colors[v])).join('');
}
export function chart(results,data){
  const {calibration,vocabulary,heldOut}=results;
  assert.equal(vocabulary.length,5);
  const paint=new Map();
  for(const i of calibration){
    const {before,action}=data.rows[i],g=parse(data.states[before]);
    for(const t of g.choices[0][g.directions.indexOf(action)]){
      if(!paint.has(t.form))paint.set(t.form,t.roles.map(k=>fallbackPalette[g.meters[k].ink]));
    }
  }
  const ordered=vocabulary.slice().sort((p,q)=>p.slots.length-q.slots.length||
    p.law.kept-q.law.kept||p.law.effect[0]-q.law.effect[0]);
  const rows=ordered.map(({form,slots,law},i)=>{
    const colors=paint.get(form),y=174+80*i;
    const n=slots.flatMap(t=>t.parts).reduce((v,p)=>v+p.strokes.length,0);
    const different=results.comparisons.find(t=>t.whole===form);
    const [size,body]=form.split('/'),[w,h]=size.split('x').map(Number);
    const paintParts=(left,right,caption)=>mark(left,colors,151,y,11)+label(181,y+6,'+',19,quiet,600)+
      mark(right,colors,223,y,11)+label(259,y+6,caption,16,muted);
    let detail=label(134,y+6,n+(n===1?' trait':' traits'),18,muted);
    if(different){
      const {base,extra}=different;
      const m=Array(w*h).fill(-1);
      for(const [x,y,k]of extra)m[y*w+x]=k;
      const side=extra.every(t=>t[1]===0)?' en haut':extra.every(t=>t[1]===h-1)?' en bas':'';
      detail=paintParts(base,size+'/'+m,extra.length+' pixels'+side);
    }else if(slots.length===2){
      const split=k=>size+'/'+body.split(',').map(x=>+x===k?x:-1).join();
      detail=paintParts(split(0),split(1),'2 parties liées');
    }
    const amount=law.effect.map((v,j)=>rect(427+108*j,y-8,16,16,colors[j],3)+
      label(453+108*j,y+8,value(v),24,white,600)).join('');
    const learned=results.lessons.find(v=>v.observed.analysis.paired&&
      law.causes.every(t=>t.proof.every(s=>s.source.ref.turn<=v.observed.analysis.turn))&&
      law.installed.turn<=v.observed.analysis.turn)?.observed.analysis.turn;
    return [rect(34,y-35,1012,71,'#1B283A',10),rect(45,y-28,66,56,'#101A29',8),
      mark(form,colors,78,y,14),detail,
      amount,label(673,y+6,law.kept?'À chaque tour':'Une seule fois',18,law.kept?accent:white,600),
      label(954,y+6,learned,19,white,600)].join('');
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="660" viewBox="0 0 1080 660" ${font}>`,
    '<title>REGN · Effets des glyphes appris sur les images stables</title>',
    '<desc>La couleur indique la jauge concernée. Les marques bicolores agissent simultanément sur deux jauges.</desc>',
    rect(0,0,1080,660,base,18),label(36,37,'GSA–HID  /  REGN',15,accent,700),label(698,37,'APPRENTISSAGE SUR IMAGES STABLES',14,quiet,600),
    label(34,83,'La forme indique l’effet, la couleur désigne la jauge',32,white,650),
    label(49,125,'SIGNE',14,quiet,650),label(134,125,'DÉCOMPOSITION',14,quiet,650),
    label(427,125,'VARIATION PAR ACTIVATION',14,quiet,650),label(673,125,'RÉPÉTITION',14,quiet,650),
    label(877,125,'APPRIS AU GESTE',14,quiet,650),...rows,
    rect(36,552,1008,1,'#334860'),label(37,590,'La couleur change la jauge visée. Le signe bicolore transfère six unités par tour.',18,muted),
    label(37,627,'Après '+calibration.length+' gestes, le modèle figé prédit correctement les jauges pour '+heldOut.predicted.correct+' choix sur '+heldOut.count+' aux niveaux 4 à 6.',20,accent,600),'</svg>'
  ].join('\n')+'\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  const body=chart(read(evidence+'U179-predictions.json.gz'),read(observations));
  if(mode==='--check')assert.equal(readFileSync(out,'utf8').replaceAll('\r\n','\n'),body);
  else{assert.equal(mode,'--write');writeFileSync(out,body)}
}
