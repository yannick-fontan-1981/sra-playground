import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const [src,alt,reverse,out]=process.argv.slice(2);
const root='docs/hid/HID-09/';
const read=f=>JSON.parse(readFileSync(root+f));
const load=p=>JSON.parse(gunzipSync(readFileSync(p)));
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
const j=load(root+'journal.json.gz'),files={};
const {rows}=read('pairs.json');
for(const [code,levels] of Object.entries(j)){
 const [a,b,c]=[src,alt,reverse].map(p=>load(join(p,code+'.json.gz')));
 const views=levels.map((t,l)=>{
   const grids=[...a[l].steps.map(s=>s.grid),a[l].end],other=b[l].map(s=>s.grid);
   const order=c.filter(r=>r.level===t.level).map(r=>({...r,risk:rows.find(p=>p.code===code&&p.level===t.level&&p.i===r.i)?.risk}));
   for(const [i,r] of t.steps.entries()){
     const states=[grids[i],grids[i+1],other[i]];
     if(r.test==='omit')states.push(grids[i+2]);
     assert.deepEqual(states.map(digest),r.hashes);
   }
   return {...t,grids,other,order};
 });
 files[code]=gzipSync(JSON.stringify(views)).toString('base64');
}
const write=(suffix,text)=>writeFileSync(join(out,'HID-09'+suffix),text);
const data=read('results.json');
write('.html',readFileSync('scripts/hid/semantic-view.html','utf8').replace('__RESULTS__',JSON.stringify(data)).replace('__FILES__',JSON.stringify(files)));
const csv=(suffix,rows)=>write(suffix+'.csv','\ufeff'+rows.map(r=>r.join(';')).join('\r\n')+'\r\n');
const {forecasts}=read('validation.json');
csv('-137-jeux',[['Jeu','Collection','Vague','Niveaux','Gestes enseignement','Niveaux démontrés','Avant','A','B','C','D','E','Collection exclue','Gain E','Gestes avant','Gestes E','Brier marginal hors collection','Brier contextuel hors collection'],...data.games.map(g=>{
 const score=forecasts.cross.byGame[g.code];
 return [g.code,g.group,g.wave,g.levels,j[g.code].reduce((a,t)=>a+t.steps.length,0),j[g.code].filter(t=>t.won).length,...data.summary.reports.map(t=>g.runs[t.name].won),g.runs.E.won-g.runs.base.won,g.runs.base.steps,g.runs.E.steps,score.marginal.toString().replace('.',','),score.context.toString().replace('.',',')];
})]);
csv('-ordre',[['Jeu','Niveau','Geste','Comparaison','Signature','Sensible observé','Risque estimé hors collection'],...rows.map(p=>[p.code,p.level,p.i+1,p.terminal?'victoire':'grille',p.paths[0],p.actual,p.risk.toFixed(5).replace('.',',')])]);
