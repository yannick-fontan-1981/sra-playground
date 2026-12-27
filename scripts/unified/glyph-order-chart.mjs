// Reconstruct one contrast of each kind from the measured colors,
// masks, slot positions and quantities. These fixtures are display only.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {fallbackPalette as colors} from '../../src/runtime/display-palette.ts';
import {read,evidence} from './harness.mjs';
import {observations,parse} from './glyph-forks.mjs';

const bg='#0E1825',fg='#F2F8FF',muted='#B6C9DA',accent='#84E5CB',card='#192B3D',line='#304659';
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text=(x,y,s,z=20,c=muted,b=400,a='start')=>
  `<text x="${x}" y="${y}" font-size="${z}" font-weight="${b}" fill="${c}" text-anchor="${a}">${s}</text>`;
const chip=(x,y,c)=>box(x-25,y-25,50,50,colors[c],2);
function drawing(x,y,s,shape,palette){
  const [size,mask]=shape.split('/'),[w,h]=size.split('x').map(Number);
  return mask.split(',').map(Number).map((u,i)=>u<0?'':
    box(x+s*(i%w-w/2),y+s*(Math.floor(i/w)-h/2),s,s,palette[u])).join('');
}
function amount(n){return (n>0?'+':'−')+Math.abs(n)}
function frame(x,caption,notice,explanation){
  return box(x,137,530,461,card,17)+text(x+32,178,caption,17,accent,700)+
    text(x+32,217,notice,26,fg,650)+box(x+30,342,470,1,line)+
    box(x+30,454,470,1,line)+explanation.map((q,i)=>text(x+32,493+32*i,q,19)).join('');
}
export function chart({meter,stores},data){
  const a=meter.pairs[0],b=stores[0].pairs[0];
  const {id:[k]}=a;
  const scene=parse(data.states[data.rows[k].before]);
  const palette=scene.meters.map(t=>colors[t.ink]);
  assert.deepEqual(a.prior.args,a.next.args.slice().reverse());
  assert.deepEqual(b.prior.args,b.next.args.slice().reverse());
  const parts=[a.prior,a.next].map((p,i)=>{
    const y=284+i*113;
    const g=drawing(115,y,24,p.symbol,p.args.map(n=>palette[n]));
    return g+a.prior.args.map((n,j)=>{
      const x=216+j*171,delta=new Map(p.effect.changes).get(n);
      return box(x,y-12,23,24,palette[n],3)+text(x+36,y+11,amount(delta),31,palette[n],700);
    }).join('');
  });
  const rows=[b.prior,b.next].map((p,i)=>{
    const y=284+i*113;
    const [symbol,ink]=JSON.parse(p.symbol);
    const [[to,n]]=p.effect.changes.filter(([,v])=>v>0);
    assert.equal(n,1);
    return chip(712,y,p.args[0])+text(773,y+9,'+',28,fg,600,'middle')+chip(834,y,p.args[1])+
      drawing(934,y,14,symbol,[colors[ink]])+chip(1045,y,to);
  });
  const mr=meter.results.all,sr=stores[0].results.all;
  assert.equal(mr.roles,mr.n);assert.equal(mr.same,0);assert.equal(sr.same,sr.n);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="675" viewBox="0 0 1180 675" font-family="Segoe UI, Arial, sans-serif">'+
    '<title>Le rôle de la place dans deux opérations dessinées</title>'+
    '<desc>Sur les jauges, inverser les couleurs inverse le transfert. Charger les mêmes objets en ordre inverse conserve le produit.</desc>'+
    box(0,0,1180,675,bg)+text(46,45,'GSA    /    ORDRE DES ARGUMENTS',17,accent,700)+
    text(46,103,'Que change l’inversion des deux entrées ?',39,fg,650)+
    frame(46,'REGN    /    NIVEAU '+a.level,'Le transfert change de sens',[
      'Deux activations isolées dans le même tour.',
      mr.n+' comparaisons sur '+meter.contexts+' tours observés.',
      'La partie gauche désigne la jauge qui cède.'
    ])+parts.join('')+
    frame(604,'CRAF    /    NIVEAU '+b.level,'Le produit reste le même',[
      'Seules les positions de chargement changent.',
      sr.n+' essais sur '+sr.n+' conservent le bilan.',
      'Le cadre d’indication peut pourtant changer.'
    ])+rows.join('')+
    text(46,642,'Les quantités et les couleurs proviennent des observations publiques. Une même paire peut réapparaître.',19)+
    '</svg>\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U190a-order.svg',value=chart(read(evidence+'U190a-order.json.gz'),read(observations));
  if(mode==='--write')writeFileSync(file,value);
  else assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),value);
}
