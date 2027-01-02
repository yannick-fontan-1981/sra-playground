// Examen hors GSA. Exemples de conception humaine, sans données de jeux.
// node GSA-croissance-separateurs.mjs
// node GSA-croissance-separateurs.mjs --check GSA-croissance-separateurs.json
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const bits=[0,1];
const pairs=a=>a.flatMap(x=>a.map(y=>[x,y]));
const mask=(v,i)=>Boolean(v & (1<<i));
const unique=a=>new Set(a).size;
function separate(name,cases,rules,invalid,base){
  const vectors=rules.map(r=>cases.map(c=>Number(r.decide(c))).join(''));
  const groups=new Map();
  vectors.forEach((v,i)=>{
    if(!groups.has(v))groups.set(v,[]);
    groups.get(v).push(rules[i].id);
  });
  const entries=[...groups.entries()];
  const classes=entries.map(([v,ids])=>({ids,accords:[...v].filter(x=>x==='1').length}));
  const distinctions=[];
  for(let i=0;i<entries.length;i++){
    for(let j=i+1;j<entries.length;j++){
      const [a,x]=entries[i], [b,y]=entries[j];
      const diff=[];
      for(let k=0;k<cases.length;k++)if(a[k]!==b[k])diff.push(k);
      assert(diff.length>0);
      const k=diff[0];
      distinctions.push({gauche:x[0],droite:y[0],ecarts:diff.length,exemple:cases[k],
        gaucheAccepte:a[k]==='1',droiteAccepte:b[k]==='1'});
    }
  }
  const partition=list=>unique(cases.map((c,k)=>list.map(v=>v[k]).join('')));
  const old=vectors[rules.findIndex(r=>r.id===base)];
  assert(old);
  assert.equal(unique(rules.map(r=>r.id)),rules.length);
  return {famille:name,cas:cases.length,combinaisonsEcartees:invalid,
    contrats:rules.length,classesDeRegles:groups.size,referenceIllustrative:base,
    groupesDeSituationsAvant:partition([old]),groupesDeSituationsApres:partition(vectors),
    classes,distinctions};
}

// Deux moyens sélectionnables une fois chacun. Les lignes donnent les apports aux deux besoins.
// Une décision vraie signifie qu'un sous-ensemble de moyens satisfait le contrat.
const qCases=[],qRules=[];
for(const matrix of pairs(pairs([0,1,2])))for(const target of pairs([1,2]))for(const budget of [1,2]){
  qCases.push({matrix,target,budget});
}
for(const clip of bits)for(const exact of bits)for(const single of bits){
  const id=[clip?'presence':'multiplicite',exact?'exact':'minimum',single?'unSeulBesoinParMoyen':'apportsConjoints'].join('.');
  function decide({matrix,target,budget}){
    for(const set of [1,2,3]){
      if(set===3 && budget<2)continue;
      // En usage exclusif un moyen choisi est affecté à un seul besoin.
      for(const assignment of single ? [0,1,2,3] : [0]){
        const sum=[0,0];
        for(const i of bits)if(mask(set,i))for(const j of bits){
          if(single && Number(mask(assignment,i))!==j)continue;
          sum[j]+=clip?Number(matrix[i][j]>0):matrix[i][j];
        }
        if(target.every((t,j)=>exact?sum[j]===t:sum[j]>=t))return true;
      }
    }
    return false;
  }
  // Vérification indépendante par génération des contributions possibles, moyen par moyen.
  function other({matrix,target,budget}){
    let states=[[0,0,0]];
    for(const row of matrix){
      const [a,b]=row.map(x=>clip?Math.min(x,1):x);
      const offers=single?[[a,0],[0,b]]:[[a,b]];
      states=states.flatMap(([x,y,n])=>[[x,y,n],...offers.map(([u,v])=>[x+u,y+v,n+1])]);
    }
    return states.some(([x,y,n])=>n<=budget&&(exact?x===target[0]&&y===target[1]:x>=target[0]&&y>=target[1]));
  }
  for(const c of qCases)assert.equal(decide(c),other(c));
  qRules.push({id,decide});
}

// Temps discret et entièrement observable. Au départ A est seul. Deux étapes et un usage final.
// 0 = aucun, 1 = A, 2 = B, 3 = A et B. Le chevauchement impose un porteur commun entre instants voisins.
const hCases=[],hRules=[],invalid=[];
for(const [x,y] of pairs([0,1,2,3]))for(const z of [0,1,2,3])hCases.push({porteurs:[1,x,y,z]});
for(const continuous of bits)for(const original of bits)for(const overlap of bits){
  const id=[continuous?'continu':'usage',original?'A':'libre',overlap?'chevauchement':'sansExigenceDeRelais'].join('.');
  if(overlap&&!continuous){invalid.push({id,motif:'Le contrat ponctuel ne porte sur aucun intervalle de relais.'});continue;}
  function decide({porteurs:p}){
    const need=original?1:3;
    if(!(p.at(-1)&need))return false;
    if(!continuous)return true;
    return p.every((v,i)=>(v&need)!==0&&(!overlap||i===0||(p[i-1]&v)!==0));
  }
  for(const c of hCases){
    const s=c.porteurs.map(v=>['','A','B','AB'][v]);
    const ok=x=>original?x.includes('A'):x.length>0;
    const common=s.slice(1).every((x,i)=>[...x].some(a=>s[i].includes(a)));
    assert.equal(decide(c),continuous?s.every(ok)&&(!overlap||common):ok(s[3]));
  }
  hRules.push({id,decide});
}

const quantite=separate('Affectation',qCases,qRules,[],'presence.minimum.apportsConjoints');
const maintien=separate('Conservation',hCases,hRules,invalid,'usage.libre.sansExigenceDeRelais');
assert.equal(quantite.cas,648);
assert.equal(maintien.cas,64);
assert.equal(maintien.classesDeRegles,5);
// Deux besoins strictement positifs et deux moyens exclusifs plafonnés à un.
// Une solution doit consacrer exactement un moyen à chaque besoin. Exact et minimum coïncident ici.
assert.equal(quantite.classesDeRegles,7);
assert.deepEqual(quantite.classes.find(c=>c.ids.length>1).ids,
  ['presence.minimum.unSeulBesoinParMoyen','presence.exact.unSeulBesoinParMoyen']);
const report={
  statut:"Exemples finis hors moteur. Aucun résultat de jeu, d’apprentissage ou de croissance mesurée de GSA.",
  unite:"Une classe regroupe des contrats de même réponse booléenne sur tout le domaine défini. Un groupe de situations partage le même vecteur de réponses.",
  verifications: qCases.length*qRules.length+hCases.length*hRules.length,
  familles:[quantite,maintien]
};
if(process.argv[2]==='--check'){
  assert.deepEqual(JSON.parse(readFileSync(process.argv[3],'utf8').replace(/^\uFEFF/,'')),report);
  console.log('OK',report.verifications,'comparaisons indépendantes');
}else console.log(JSON.stringify(report,null,2));
