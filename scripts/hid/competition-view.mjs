import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
const out=process.argv[2],root='docs/hid/HID-12/';
mkdirSync(out,{recursive:true});
const {summary,games}=JSON.parse(readFileSync(root+'results.json'));
const views=JSON.parse(readFileSync(root+'views.json'));
const openings=JSON.parse(gunzipSync(readFileSync(root+'openings.json.gz')));
const frames=views.map(v=>JSON.parse(gunzipSync(readFileSync(root+v.code+'.json.gz'))));
const html=readFileSync('scripts/hid/competition-view.html','utf8').replace('__DATA__',()=>JSON.stringify({frames,games,summary,views,openings}));
writeFileSync(join(out,'HID-12.html'),html);
const rows=[['Jeu','Collection','Niveaux','Avant','Avec HID-12','Gain','Rôles fixes','Sans rappel','Exclusion avant','Exclusion après','Gestes avant','Gestes après','Parcours modifié','Décisions HID-12','Désaccords','Palette','Miroir','Transposition','Diagnostic initial']];
for(const {code,group,levels,runs:r} of games){
 const v=views.find(x=>x.code===code);
 rows.push([code,group,levels,r.base.won,r.full.won,r.full.won-r.base.won,r.fixed.won,r.fresh.won,r.reference.won,r.outside.won,r.base.steps,r.full.steps,Number(r.base.hash!==r.full.hash),r.full.actions.length,r.full.actions.filter(a=>a.outcome==='refuted').length,v?.palette,v?.mirror,v?.transpose,openings.find(t=>t.code===code)?.reason]);
}
writeFileSync(join(out,'HID-12-137-jeux.csv'),'\ufeff'+rows.map(v=>v.join(';')).join('\r\n')+'\r\n');
