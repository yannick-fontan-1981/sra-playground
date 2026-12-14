from pathlib import Path
from collections import defaultdict
import csv,subprocess,html,io,re
here=Path(__file__).resolve().parent
root=here.parents[3]
def old(p):
    return subprocess.check_output(['git','show','c9afb673b:docs/diagnostics/'+p],cwd=root).decode('utf8')
def lines(p):return old('sic-causal-111/'+p)
def esc(x):return html.escape(x)
games={g:(t,h,q) for g,t,h,q in (s.split('|') for s in lines('lectures.psv').splitlines())}
levels=defaultdict(list)
for row in csv.DictReader(io.StringIO(lines('niveaux.csv'))):levels[row['jeu']].append(row)
paths={r['famille']:r['source'].split('#')[0] for r in csv.DictReader(io.StringIO(old('sic-bca-experiment/inventaire/automatismes.csv')))}
paths['sic_compare_conditional_effects']='src/sic/conditional-experiment.ts'
def src(k):return 'https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17/'+paths[k]
rules=dict(re.findall(r'"(C\d+)": "([^"]+)"',subprocess.check_output(['git','show','5bbf04f17:src/sic/coherence-library.ts'],cwd=root).decode()))
items=[x.split('|') for x in (here/'principes.psv').read_text(encoding='utf8').splitlines()]
main={};second=defaultdict(list)
for j,(i,title,p,s,c,desc,cap,status,why) in enumerate(items,1):
    assert int(i)==j
    for g in p.split():
        assert g not in main,g
        main[g]=i
    for g in s.split():
        assert g in games and g not in p.split()
        second[g].append(i)
assert set(main)==set(games)==set(levels) and len(main)==111
assert sum(map(len,levels.values()))==720
assert len(items)==25
families={g:list(dict.fromkeys(f for r in levels[g] for f in r['ordre'].split(' > '))) for g in games}
allfamilies={f for group in families.values() for f in group}
assert all((root/paths[f]).is_file() for f in allfamilies)
base='https://github.com/yannick-fontan-1981/sra-playground/tree/c9afb673b/docs/diagnostics/sic-causal-111'
groups=['Apprendre et départager','Conserver les acquis de l’exploration','Préparer la suite','Comprendre les effets combinés','Raisonner dans le temps']
stats={k:sum(x[7]==k for x in items) for k in ['Intervention','Code observé','Hypothèse']}
intro='Classement proposé à partir des 111 fiches de RS-05I. Les identifiants P01 à P25 servent à cet audit. Les références C renvoient aux notions déjà nommées dans la bibliothèque de SIC. Leur rapprochement est une interprétation. La capacité proposée précise ce qui pourrait être généralisé. Son absence dans tout le code reste à établir.'
scope='Une intervention établit un effet dans le cas cité. Le code observé révèle une dépendance partagée. Une hypothèse reste à éprouver. Les associations aux jeux ne constituent pas chacune une preuve. Un jeu a une entrée principale et peut apparaître ailleurs. Les stratégies exécutées sont indiquées pour retrouver les sources.'
md=['# 25 principes candidats issus des 111 jeux','[Inventaire interactif](inventaire.html) · [Table des 111 jeux](jeux.csv) · [Étude initiale]('+base+') · [Expériences complémentaires](../jonctions/README.md)',intro,scope]
out=[]; table=[]
for n,(i,title,p,s,c,desc,cap,status,why) in enumerate(items):
    group=groups[n//5]
    if not n%5: md.append('## '+group)
    link=' · '.join(k+' '+rules[k] for k in c.split())
    rel=' '.join((p+' '+s).split())
    md.extend([f'### P{i} — {title}',desc,f'**{status}** · {why}',f'**À formaliser ou étendre** · {cap}',f'**Jeux associés** · {rel}\n\n**Notions déjà nommées** · {link}'])
    rows=[]
    for g in rel.split():
        t,h,q=games[g]
        text='Entrée principale' if main[g]==i else 'Voir aussi P'+main[g]
        links=' · '.join(f'<a href="{src(k)}">{esc(k.removeprefix("sic_"))}</a>' for k in families[g])
        rows.append(f'<section data-game="{g}"><b>{g}</b> · {text} · {len(levels[g])} niveaux<p>{esc(h)}</p><p><strong>Test proposé</strong> · {esc(q)}</p><small>Stratégies exécutées · {links}</small></section>')
        if main[g]==i: table.append([g,'P'+i,title,' '.join('P'+k for k in second[g]),h,q,len(levels[g]),' '.join(families[g]),' '.join(src(k) for k in families[g])])
    out.append(f'<details data-kind="{status}" data-group="{group}"><summary><b>P{i}</b><strong>{esc(title)}</strong><span>{status}</span></summary><div><p>{esc(desc)}</p><p><b>Indice ou résultat</b> · {esc(why)}</p><p><b>Capacité à généraliser</b> · {esc(cap)}</p><small>Notions déjà nommées · {link}</small><h3>Jeux associés</h3>{"".join(rows)}</div></details>')
md.append('## Index des 111 jeux')
md.append('| Jeu | Entrée principale | Autres pistes |\n|---|---|---|\n'+'\n'.join(f'| {g} | P{main[g]} · {items[int(main[g])-1][1]} | '+', '.join('P'+k for k in second[g])+' |' for g in sorted(main)))
(here/'README.md').write_text('\n\n'.join(md)+'\n',encoding='utf8',newline='\n')
with (here/'jeux.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';',lineterminator='\n')
    w.writerow(['Jeu','Principe','Intitulé','Autres pistes','Hypothèse du jeu','Test proposé','Niveaux','Familles exécutées','Sources'])
    w.writerows(sorted(table))
page="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Les 25 principes candidats de SIC</title>
<style>
body{font:16px/1.55 system-ui;background:#f7f6ef;color:#192421;margin:auto;max-width:1020px;padding:30px 5%}h1{font:normal clamp(32px,4vw,55px)/1.1 Georgia;margin:16px 0}h2{font:normal 26px Georgia;margin:27px 0 12px}p{margin:10px 0}nav{position:sticky;top:0;padding:12px 0;background:#f7f6ef;display:flex;gap:9px;flex-wrap:wrap;align-items:center}input,select,button{font:inherit;padding:9px;border:1px solid #899b95;border-radius:5px;max-width:100%;background:white}input{flex:1;min-width:150px}button{background:#154e40;color:white;cursor:pointer}details{background:white;border:1px solid #ced8ce;border-radius:5px;margin:6px 0}summary{display:grid;grid-template-columns:50px 1fr auto;gap:8px;align-items:center;cursor:pointer;padding:13px}summary:hover,details[open] summary{background:#e4efe7}summary b,small{color:#195c4e}summary span{font-size:13px}summary span:after{content:' ＋'}details[open] span:after{content:' −'}div{padding:8px 18px 18px}section{border-top:1px solid #ddd;padding:14px 0;overflow-wrap:anywhere}a{color:#135346}small{font-size:14px}article[hidden],details[hidden]{display:none}@media(max-width:620px){summary{grid-template-columns:40px 1fr}summary span{grid-column:2}nav{position:static}body{padding:17px}}
</style>
<small>SIC &nbsp; / &nbsp; RS-05I &nbsp; / &nbsp; 111 jeux · 720 niveaux</small><h1>25 principes candidats</h1><p>Ouvrez une ligne pour retrouver les jeux, l’explication proposée, la capacité à généraliser et les tests qui pourraient la réfuter.</p>
<small>INTRO</small>
<nav><input type="search" placeholder="Un jeu, un principe, une notion…" aria-label="Rechercher"><select aria-label="Type de preuve"><option value="">Toutes les preuves</option>OPTIONS</select><button>Tout ouvrir</button><output></output></nav>
LISTE
<p>SCOPE</p><a href="BASE">Sources de l’audit des 111 jeux</a>
<script>
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ds=all('details'),b=$('button');
function apply(){
 const q=norm($('input').value.trim()),k=$('select').value;
 const game=all('section').some(s=>norm(s.dataset.game)===q);
 for(const d of ds){
  d.hidden=(k&&d.dataset.kind!==k)||(game?![...d.querySelectorAll('section')].some(s=>norm(s.dataset.game)===q):!norm(d.textContent).includes(q));
  d.open=!d.hidden&&q.length>0;
  for(const s of d.querySelectorAll('section'))s.hidden=game&&norm(s.dataset.game)!==q;
 }
 for(const a of all('article'))a.hidden=![...a.querySelectorAll('details')].some(d=>!d.hidden);
 $('output').textContent=ds.filter(d=>!d.hidden).length+' / 25';
 b.textContent=q?'Tout fermer':'Tout ouvrir';
}
$('input').oninput=$('select').onchange=apply;
b.onclick=()=>{const v=b.textContent==='Tout ouvrir';for(const d of ds)d.open=v&&!d.hidden;b.textContent=v?'Tout fermer':'Tout ouvrir'};
apply();
</script></html>"""
parts=''.join('<article><h2>'+g+'</h2>'+''.join(out[n*5:n*5+5])+'</article>' for n,g in enumerate(groups))
page=page.replace('INTRO',intro).replace('SCOPE',scope).replace('OPTIONS',''.join(f'<option value="{k}">{k} ({v})</option>' for k,v in stats.items())).replace('LISTE',parts).replace('BASE',base)
(here/'inventaire.html').write_text(page,encoding='utf8',newline='\n')
print(len(table),len(allfamilies),stats)
