// Exact 64×64 public grids. No overlays inside the four views.
import {data} from './relecture.mjs';
import assert from 'node:assert/strict';
const a=data['A-all'],b=data['B-all'];
assert.equal(a.views[54].hash,b.views[54].hash);
const pages=[a.views[0],a.views[1],b.views[1],a.views[54]];
const labels=['Départ commun','Après le clic 1 en A','Après le clic 1 en B','Avant le clic 55'];
const detail=['L’œil gauche lit la goutte','Deux disques verticaux','Deux disques horizontaux','Même choix à gauche'];
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="452" viewBox="0 0 1160 452" role="img" aria-labelledby="title desc">\n';
svg+='<title id="title">Les deux conduites · Deux mesures différentes, un même choix</title>\n';
svg+='<desc id="desc">Le premier clic lit la goutte. Ses deux disques sont verticaux en A et horizontaux en B. Sur un écran identique SIC choisit la gauche dans les deux cas.</desc>\n';
svg+='<rect width="1160" height="452" fill="#0e162a"/>\n';
function text(x,y,s,size,color,bold=false){
  svg+='<text x="'+x+'" y="'+y+'" font-family="DejaVu Sans, sans-serif" font-size="'+size+'" fill="'+color+'" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>\n';
}
text(32,37,'BCA-02   /   LES DEUX CONDUITES',15,'#47e5d0',true);
text(32,78,'Deux mesures différentes, un même choix',32,'#f1f8ff',true);
for(const [i,view] of pages.entries()){
  const x=32+280*i;
  text(x,120,labels[i],18,i===1||i===2?'#ff9ed7':'#bfd4ef',true);
  svg+='<g transform="translate('+x+' 137) scale(4)" shape-rendering="crispEdges">\n';
  const {frame,palette}=view.packet;
  const paths=palette.map(()=>[]);
  for(const [y,row] of frame.entries()){
    for(let j=0;j<64;) {
      let k=j+1;
      while(k<64&&row[k]===row[j])k++;
      if(row[j]!==0) paths[row[j]].push('M'+j+' '+y+'H'+k+'v1H'+j+'Z');
      j=k;
    }
  }
  for (const [j,path] of paths.entries()) if(path.length)svg+='<path fill="'+palette[j]+'" d="'+path.join('')+'"/>\n';
  svg+='</g>\n';
  text(x,425,detail[i],16,'#f1f8ff');
}
console.log(svg+'</svg>');
