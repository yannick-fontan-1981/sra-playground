import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
const out=process.argv[2],root='docs/hid/HID-11/';
mkdirSync(out,{recursive:true});
const {summary,games}=JSON.parse(readFileSync(root+'results.json'));
const views=JSON.parse(readFileSync(root+'views.json'));
const frames=views.map(v=>JSON.parse(gunzipSync(readFileSync(root+v.code+'.json.gz'))));
const html=readFileSync('scripts/hid/strategy-view.html','utf8').replace('__DATA__',()=>JSON.stringify({frames,games,summary,views}));
writeFileSync(join(out,'HID-11.html'),html);
const rows=[['Jeu','Collection','Niveaux','Avant','Avec HID-11','Gain','Direct','Sans rappel','Exclusion avant','Exclusion après','Gestes avant','Gestes après','Parcours modifié','Décisions HID-11','Désaccords','Palette','Miroir','Transposition']];
for(const {code,group,levels,runs:r} of games){
 const v=views.find(x=>x.code===code);
 rows.push([code,group,levels,r.base.won,r.full.won,r.full.won-r.base.won,r.direct.won,r.fresh.won,r.reference.won,r.outside.won,r.base.steps,r.full.steps,Number(r.base.hash!==r.full.hash),r.full.actions.length,r.full.actions.filter(a=>a.outcome==='refuted').length,v?.palette,v?.mirror,v?.transpose]);
}
writeFileSync(join(out,'HID-11-137-jeux.csv'),'\ufeff'+rows.map(v=>v.join(';')).join('\r\n')+'\r\n');
