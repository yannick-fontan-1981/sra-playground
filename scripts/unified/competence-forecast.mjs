// One-way forecast on the archived reference. Re-open no titles to
// design a change. Use only decisions up to the last credited frame,
// never a decision, prediction, score delta or image from a failed level.
import assert from 'node:assert/strict';
import {join,relative,isAbsolute} from 'node:path';
import {readFileSync,realpathSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {read,evidence,digest} from './harness.mjs';
import {classify} from './competence-inventory.mjs';

export const families=[
  ['Effets liés',['reconciliation','assignment','contributions']],
  ['Mobiles liés',['relative','dependent','formation','field']],
  ['Trajet et transformation',['transformation','precondition','contact']]
];
export function score(row,steps,decisions,proof){
  const {won,levels,code,teacher}=row;
  assert(won>0&&won<levels);
  assert.equal(proof.code,code);
  assert.equal(proof.reached.length,won);
  const end=proof.reached.at(-1);
  assert(Number.isSafeInteger(end)&&end>0&&end<=steps.length);
  const votes=families.map(()=>0);
  for(let i=0;i<end;i++){
    assert(steps[i].level>0&&steps[i].level<=won);
    const k=classify(steps[i],decisions[i]);
    const j=families.findIndex(([,names])=>names.includes(k));
    if(j>=0)votes[j]++;
  }
  const top=Math.max(...votes);
  const link=top*2>end?families[votes.indexOf(top)][0]:'Indéterminé';
  return {code,won,levels,left:levels-won,teacher,link,progress:won/levels};
}
export function forecast(dir){
  const {manifest,rows}=read(evidence+'U209n-milestones.json');
  const proof=read(join(dir,'checked.json.gz'));
  const eligible=rows.filter(r=>r.won>0&&r.won<r.levels);
  const items=eligible.map(r=>{
    const {receipt,sha256}=read(join(dir,r.code+'.json.gz'));
    assert.equal(digest(receipt),sha256);
    assert.equal(receipt.source,manifest.source);
    assert.equal(receipt.policy,manifest.policy);
    const check=proof.runs.find(t=>t.code===r.code);
    assert.equal(check.hash,r.hash);
    assert.equal(check.physical,r.physical);
    assert.equal(digest(receipt.steps),r.hash);
    return score(r,receipt.steps,receipt.unified.decisions,check);
  }).sort((a,b)=>b.progress-a.progress||b.won-a.won||a.code.localeCompare(b.code,'en'));
  assert.equal(items.length,18);
  return items;
}
export function present(items){
  return ['# Prévision sur les 78 jeux ouverts','',
    'Les quatre premières lignes sont mon pronostic de proximité, classé selon la part du jeu déjà franchie. À part égale, je privilégie le plus grand nombre de niveaux gagnés. Cette part ne mesure ni la difficulté restante ni une probabilité de victoire.','',
    'La dernière colonne indique si une des familles envisagées avant le test a choisi plus de la moitié des gestes des niveaux gagnés. Cette parenté ne garantit pas que le travail en cours lèvera le blocage. Aucun geste des niveaux non franchis ne sert à la sélection.','',
    '**Quatre premiers selon la progression** — '+items.slice(0,4).map(r=>r.code+' ('+r.won+'/'+r.levels+')').join(', ')+'.','',
    '**Parmi ces quatre, avec parenté mesurée** — '+(items.slice(0,4).filter(r=>r.link!=='Indéterminé').map(t=>t.code).join(', ')||'aucun')+'.','',
    '| Jeu | Niveaux franchis | Restent | Professeur initial | Famille observée |',
    '| --- | ---: | ---: | --- | --- |',
    ...items.map(r=>'| '+r.code+' | '+r.won+' / '+r.levels+' | '+r.left+' | '+(r.teacher?'Oui':'Non')+' | '+r.link+' |'),'',
    'Les 60 autres jeux ouverts n’ont pas encore de niveau crédité. Cette méthode ne les classe pas. Une victoire indépendante devra être constatée après gel et vérifiée par retrait du mécanisme concerné. Les anciens professeurs sont déjà connus.','',
    'Référence U209n. Lecture réservée à Yannick, hors dépôt et sans retour des identités au développement.',''].join('\n');
}
if(import.meta.main){
  try{
    const [folder,destination,action]=process.argv.slice(2);
    const out=realpathSync(destination);
    const rel=relative(realpathSync('.'),out);
    assert(isAbsolute(rel)||rel==='..'||rel.startsWith('../')||rel.startsWith('..\\'));
    assert.equal(spawnSync('git',['rev-parse','--is-inside-work-tree'],{cwd:out,windowsHide:true,stdio:'ignore'}).status,128);
    const path=join(out,'HID-GSA-pronostic.md');
    const png=join(out,'HID-GSA-pronostic.png');
    const items=forecast(folder);
    const check=action==='--verify';
    if(!check){
      assert(!existsSync(path)&&!existsSync(png));
      writeFileSync(path,present(items),{flag:'wx'});
    }
    assert.equal(readFileSync(path,'utf8'),present(items));
    const script=fileURLToPath(new URL('./competence-table.ps1',import.meta.url));
    const cli=spawnSync('pwsh.exe',['-NoProfile','-NonInteractive','-File',script,png,check?'check':'create'],
      {input:JSON.stringify(items),windowsHide:true,stdio:['pipe','ignore','ignore']});
    assert.equal(cli.status,0);
    const bytes=readFileSync(png);
    assert.equal(bytes.readUInt32BE(0),0x89504e47);
    console.log('18 entries verified, closed output.');
  }catch{
    console.error('No conclusion. Check on public fixtures.');
    process.exitCode=1;
  }
}
