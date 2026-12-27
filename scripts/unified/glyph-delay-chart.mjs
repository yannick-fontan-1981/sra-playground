// An illustration extracted from the measured contrast. No annotation
// is passed to the solver. Abort if this particular comparison changes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fallbackPalette} from '../../src/runtime/display-palette.ts';
import {read,evidence} from './harness.mjs';

const paper='#101924',panel='#192838',soft='#B6C6D5',white='#F3F7FA',mint='#8BE4C5',bad='#FFAB91';
const tile=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text=(x,y,s,size=19,color=soft,bold=400,align='start')=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold}" text-anchor="${align}">${s}</text>`;
const side=d=>d===3?'gauche':'droite';
function figure(t,x,y,k,inks){
  const [shape,p]=t.form.split('/'),[w,h]=shape.split('x').map(Number);
  return p.split(',').map((j,i)=>+j<0?'':tile(x+(i%w-w/2)*k,y+(Math.floor(i/w)-h/2)*k,k,k,inks[t.roles[j]])).join('');
}

export function illustrate(batch){
  const selected=batch.results.filter(t=>t.distinguishes);
  assert.equal(selected.length,1);
  const {level,route,values,limits,colors,common,branches}=selected[0];
  const paints=colors.map(i=>fallbackPalette[i]);
  const [a,b]=branches;
  const [index]=a.unique[0].roles;
  assert.equal(index,0);assert.equal(common.length,2);
  assert.deepEqual(a.first.values,b.first.values);
  assert.deepEqual(a.unique[0].effect,b.unique[0].effect);
  const next=a.next.find(p=>p.safe!==p.rivalSafe);
  assert.deepEqual(branches.map(t=>t.unique[0].kept),[true,false]);
  const label=(x,y,nums)=>nums.map((v,i)=>text(x+i*68,y,v,34,paints[i],700,'middle')).join('');
  const [lo,hi]=limits[index];
  const rows=branches.map((q,j)=>{
    const y=254+j*144,mark=q.unique[0],future=q.next.find(t=>t.action===next.action);
    const c=future.advanced?mint:bad;
    const effect=String(mark.effect[0]).replace('-','−');
    assert.equal(future.advanced,future.safe);
    assert.deepEqual(future.actual,future.values);
    return [
      tile(30,y,1020,126,panel,12),tile(50,y+24,78,78,paper,8),
      figure(mark,89,y+63,16,paints),
      text(147,y+51,'Choix de '+side(q.action),20,white,650),
      text(147,y+84,effect+(mark.kept?' à chaque tour':' une fois'),19),
      label(383,y+75,q.observed.actual),text(570,y+73,'→',30,soft,600),
      label(658,y+75,future.actual),tile(834,y+40,194,48,future.safe?'#193E39':'#4A2D2D',9),
      text(931,y+71,future.safe?'Suite possible':'Niveau repris',19,c,650,'middle')
    ].join('');
  });
  const divergence=b.next.find(t=>t.action===next.action).actual[0]-next.actual[0];
  const comparison=a.next.find(t=>t.action!==next.action);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="660" viewBox="0 0 1080 660" font-family="Segoe UI, DejaVu Sans, sans-serif">',
    '<title>REGN · Conséquence différée d’un signe</title>',
    '<desc>Après une même baisse, une répétition évite le dépassement au prochain geste.</desc>',
    tile(0,0,1080,660,paper,18),
    text(35,40,'REGN    /    NIVEAU '+level+'    /    APRÈS DEUX CHOIX À DROITE',15,mint,700),
    text(1046,40,'DEUX BRANCHES REJOUÉES',14,soft,650,'end'),
    text(34,90,'Même résultat immédiat, deux effets différents',35,white,700),
    text(36,135,'Départ',18),label(145,139,values),
    text(361,135,'Signes communs',18),...common.map((t,i)=>figure(t,546+46*i,129,10,paints)),
    text(670,135,'Intervalle permis par jauge',18),text(1028,136,lo+' à '+hi,21,white,650,'end'),
    tile(35,173,1009,1,'#344A60'),
    text(50,219,'SIGNE QUI CHANGE',15,soft,650),
    text(451,219,'APRÈS LE GESTE '+(route.length+1),15,soft,650,'middle'),
    text(726,219,'PUIS À '+side(next.action).toUpperCase(),15,soft,650,'middle'),
    text(931,219,'RÉSULTAT',15,soft,650,'middle'),...rows,
    text(36,576,'L’effet persistant retire encore '+divergence+' unités au rouge. La jauge reste sous la limite de '+hi+'.',21,mint,600),
    text(36,621,'Avec le geste suivant à '+side(comparison.action)+', les deux branches passent. Le rouge vaut '+comparison.actual[0]+' ou '+comparison.rival[0]+'.',19,soft),
    '</svg>'
  ].join('\n')+'\n';
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  const path=evidence+'U183a-contrast.svg',body=illustrate(read(evidence+'U183a-delayed.json'));
  if(mode==='--check')assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),body);
  else{assert.equal(mode,'--write');writeFileSync(path,body)}
}
