// Diagnostic only. Draw the public opening and interventions, never a move for the pilot.
import assert from 'node:assert/strict';
import {fallbackPalette as colors} from '../../src/runtime/display-palette.ts';

const bg='#0E1825',fg='#F2F8FF',muted='#B6C9DA',accent='#84E5CB',card='#192B3D',line='#304659';
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text=(x,y,s,z=20,c=muted,b=400,a='start')=>
  `<text x="${x}" y="${y}" font-size="${z}" font-weight="${b}" fill="${c}" text-anchor="${a}">${s}</text>`;
function pixels(rows,x,y,s){
  return rows.map((row,j)=>{
    let svg='',u=0;
    for(let i=1;i<=row.length;i++)if(row[i]!==row[u]){
      svg+=box(x+u*s,y+j*s,(i-u)*s,s,colors[row[u]]);
      u=i;
    }
    return svg;
  }).join('');
}
export function chart(cases){
  const opening=cases[0].initial.frame;
  const cut=(x,y,r)=>opening.slice(y-r,y+r+1).map(t=>t.slice(x-r,x+r+1));
  const win=cases.filter(t=>t.mask<8&&t.actions.at(-1).after.levelsCompleted);
  assert.equal(win.length,1);
  const command=win[0].actions.slice(0,-1).map(t=>t.command);
  const targets=cases.find(t=>t.mask===7).actions.slice(0,-1).map(t=>t.command);
  const probes=cases.find(t=>t.mask===8).actions.slice(0,-1).map(t=>t.command);
  const terrain=cut(29,17,1),sign=cut(...targets[0],1);
  const bits=r=>r.flat().map(t=>t===r[2][0]);
  assert.deepEqual(bits(terrain),bits(sign));
  const flag=(x,y,c,n)=>`<rect x="${30+x*8+4-23}" y="${107+y*8+4-23}" width="46" height="46" rx="6" fill="none" stroke="${c}" stroke-width="3"/>`+
    (n?text(30+x*8-30,107+y*8+10,n,18,c,750,'end'):'');
  const warm='#FFBF88';
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="675" viewBox="0 0 1180 675" font-family="Segoe UI, Arial, sans-serif">'+
    box(0,0,1180,675,bg,18)+text(30,47,'RSWP   /   Deux réglages, deux effets',32,fg,700)+
    text(31,81,'Niveau 1   ·   Image initiale et expériences contrôlées dans le moteur natif',20)+pixels(opening,30,107,8);
  for(const [x,y] of probes)s+=flag(x,y,warm);
  for(const [i,[x,y]]of targets.entries())s+=flag(x,y,command.some(([a,b])=>x===a&&y===b)?accent:fg,String(i+1));
  s+=box(574,107,576,162,card,12)+text(597,140,'Même dessin, deux couleurs',22,fg,650)+
    pixels(terrain,600,164,16);
  s+=pixels(sign,705,164,16)+text(674,198,'=',24,muted,500,'middle')+
    text(624,242,'Terrain',16,muted,500,'middle')+text(729,242,'Panneau',16,muted,500,'middle')+
    text(790,185,'Six pixels occupent les mêmes',19,fg)+text(790,214,'positions dans les deux grilles.',19,fg);
  s+=box(574,282,576,190,card,12)+text(597,315,'Que faut-il activer avant Espace ?',22,accent,650);
  for(const [i,t] of targets.entries()){
    const x=599+i*181,click=command.some(([a,b])=>a===t[0]&&b===t[1]);
    s+=pixels(cut(...t,2),x,335,12)+text(x+76,356,'Nº '+(i+1),17,muted,550)+
      text(x+76,384,click?'Cliquer':'Garder',19,click?accent:fg,650);
  }
  s+=text(597,426,'Le cadre blanc du milieu est déjà présent.',18,fg)+
    text(597,452,'Un clic au milieu le retire et fait échouer l’essai.',18,fg);
  s+=box(574,485,576,134,card,12)+text(597,519,'Ce que le pilote a essayé',22,warm,650)+
    text(597,551,'Les deux autres cases encadrées en orange',19,fg)+
    text(597,577,'changent une sélection. Avec Espace, le terrain',19,fg)+
    text(597,603,'est identique à celui obtenu avec Espace seul.',19,fg)+
    text(30,652,'Huit combinaisons testées à partir de la même image. Une seule franchit le niveau en un tour.',19,accent,600)+'</svg>\n';
  return s;
}
