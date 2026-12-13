"""Render authored hypotheses next to their distinct trace and intervention records."""
from pathlib import Path
import csv,gzip,json,html,collections
from campagne import here
def rows(name):
    return list(csv.DictReader((here/name).read_text(encoding='utf8').splitlines()))
def load(name):
    return json.loads(gzip.decompress((here/name).read_bytes()))
def show(obj):
    return html.escape(str(obj))
labels={'accord':'Agir malgré plusieurs explications','ensemble':'Tenir compte des effets conjoints','isoler':'Isoler ce qui produit un effet','memoire':'Réutiliser une relation mesurée','relais':'Transmettre une condition à la suite','suite':'Préserver une action future','temps':'Agir au bon moment'}
src={x['famille']:x['source'].split('#')[0] for x in rows('../sic-bca-experiment/inventaire/automatismes.csv')}
src['sic_compare_conditional_effects']='src/sic/conditional-experiment.ts'
allrows=rows('niveaux.csv')
proof=load('interactions.json.gz')
cases={x['code']:x for x in proof['substitution']['result']}
cuts={(x['code'],x['level']):x for x in proof['cuts']}
hypotheses=[x.split('|') for x in (here/'lectures.psv').read_text(encoding='utf8').splitlines()]
assert sorted(x[0] for x in hypotheses)==[x['jeu'] for x in rows('jeux.csv')]
def link(f):
    path=src[f]
    assert (here.parents[2]/path).is_file(),path
    return f'<a href="https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17/{path}">{show(f.removeprefix("sic_"))}</a>'
def card(code,theme,idea,challenge):
    levels=[x for x in allrows if x['jeu']==code]
    blocks=[]
    for r in levels:
        n=int(r['niveau'])
        flow=' → '.join(link(x) for x in r['ordre'].split(' > '))
        blocks.append(f'<tr><td>L{n}</td><td>{r["gestes"]}</td><td>{flow}</td></tr>')
    obs=[]
    for x in proof['handoffs']:
        if x['code']!=code:continue
        n=x['level']
        count=x['stop']-x['start']
        verdict='crédit conservé' if x['credit'] else 'crédit perdu'
        obs.append(f'<li>L{n} · Retrait des gestes 1 à {count} avant le premier relais · <b>{verdict}</b></li>' if count>1 else f'<li>L{n} · Retrait du premier geste avant le relais · <b>{verdict}</b></li>')
        if (code,n) in cuts:
            t=cuts[code,n]
            obs.append(f'<li>L{n} · Nombre de gestes initiaux qu’on peut retirer en gardant le crédit · '+', '.join(str(i) for i,v,_ in t['answers'] if v)+'</li>')
    c=cases[code]
    if c['status'] in ('verified','rejected'):
        test='même retour et même suite visible' if c['status']=='verified' else 'retour différent, substitution écartée'
        obs.append(f'<li>L{c["level"]} · Geste global {c["a"]} · {c["pair"]} → {c["prediction"]} · {test}</li>')
    detail='<h3>Interventions à suite fixe</h3><ul>'+''.join(obs)+'</ul>' if obs else ''
    return f"""<article id="{code}" data-theme="{theme}" data-case="{int(bool(obs))}">
<div class="top"><h2><a href="#{code}">{code}</a></h2><span>{labels[theme]}</span></div>
<h3>Explication proposée</h3><p>{show(idea)}</p><h3>Épreuve à examiner</h3><p>{show(challenge)}</p>
{detail}<details><summary>Parcours observé et code · {len(levels)} niveaux</summary><table><tr><th>Niv.</th><th>Gestes</th><th>Stratégies dans l’ordre d’exécution</th></tr>{''.join(blocks)}</table></details></article>"""
cards='\n'.join(card(*h) for h in hypotheses)
options=''.join(f'<option value="{k}">{v}</option>' for k,v in labels.items())
doc="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SIC · Pourquoi les parcours réussissent</title>
<style>
*{box-sizing:border-box}body{font:17px/1.52 system-ui;color:#172f35;background:#f4f3ed;margin:0}main{max-width:1040px;margin:auto;padding:2rem 5% 7rem}h1,h2,p{margin:0 0 .5rem}h1{font:600 clamp(2rem,5vw,3.8rem)/1.1 Georgia;letter-spacing:-.03em}h2 a{text-decoration:none;color:#163941}small,h3{letter-spacing:.08em;font-weight:700;color:#00675e}h3{font-size:.8rem;margin:1rem 0 .12rem;text-transform:uppercase}header p{max-width:800px;margin-top:1rem}nav,.top{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;justify-content:space-between}nav{position:sticky;top:0;background:#f4f3ed;padding:1rem 0;z-index:1}input,select,button{border:1px solid #9aaca6;background:white;border-radius:5px;font:inherit;color:inherit;padding:.45rem;max-width:100%}input{min-width:12rem;flex:1}button,summary{cursor:pointer}article{scroll-margin-top:100px;border-top:3px solid #14675e;background:white;padding:1.4rem 1.65rem;margin-bottom:1.2rem}article:target{border-color:#c8772b}.top span{font-size:.92rem;color:#755027}summary,a{color:#00675e}details{border-top:1px solid #ddd;margin-top:1.1rem;padding-top:.8rem}table{width:100%;text-align:left;font-size:.86rem;overflow-wrap:anywhere}td,th{padding:.5rem;border-bottom:1px solid #deded7;vertical-align:top}li{margin:.3rem 0}@media(max-width:700px){nav{position:static}article{padding:1rem}select{width:100%}}@media print{nav{display:none}article{break-inside:avoid}}
</style><main><header><small>SIC &nbsp; / &nbsp; RS-05I &nbsp; / &nbsp; MAIN 5bbf04f17</small>
<h1>Pourquoi les parcours réussissent</h1>
<p>111 jeux · 720 niveaux. Chaque fiche propose une explication à éprouver. Le détail indique quelles stratégies ont effectivement choisi les gestes et renvoie à leurs fichiers sources.</p>
<p>Un retrait conserve le reste du parcours tel quel. Il teste si une action était nécessaire à cette exécution. SIC pouvait en avoir besoin pour découvrir la suite. Les essais proposés restent des hypothèses sauf quand leur résultat est donné séparément.</p></header>
<section style="background:#e3eeea;padding:1rem 1.35rem;margin-top:1.4rem;border-radius:6px">
<h2>Trois mécanismes à examiner</h2>
<p><b>Une exploration peut déjà préparer la solution.</b> Sur <a href="#FITE">FITE</a>, les trois premiers essais peuvent disparaître. Le quatrième réalise le mouvement dont la suite dépend. Sur <a href="#UPST">UPST</a>, la même frontière se situe après quatorze essais.</p>
<p><b>Des gestes peuvent devenir nécessaires les uns à cause des autres.</b> Sur <a href="#AS66">AS66</a>, enlever les gestes 2 à 6 ensemble préserve le niveau 5 après retrait du premier geste. En garder uniquement le geste 2, ou uniquement les gestes 3 à 6, fait échouer la suite. Sur <a href="#CATR">CATR</a>, l’effet dépend de la moitié que l’on garde.</p>
<p><b>Revenir à la même image peut faire avancer le jeu.</b> Sur <a href="#SIGN">SIGN</a>, quatre paires différentes préparent la même suite. Les supprimer fait perdre le dernier niveau. Sur <a href="#TEQU">TEQU</a>, une autre paire supposée équivalente ne ramène même pas au même état visible.</p>
<p><small>Ces mécanismes ont été étudiés sur des parcours connus. Leur utilisation autonome dans une partie inédite reste à démontrer.</small></p></section>
<nav><input id="query"  type="search" aria-label="Filtrer" placeholder="Jeu, objet, relation…"><select id="theme" aria-label="Principe"><option value="">Tous les principes</option>"""+options+"""</select><button id="clear">Tout voir</button><strong id="total" aria-live="polite">111 / 111</strong></nav>"""+cards+"""
<script>
const by=id=>document.getElementById(id),q=by('query'),choice=by('theme'),items=Array.from(document.querySelectorAll('article'));
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function apply(){let n=0;for(const item of items){item.hidden=!!((choice.value&&item.dataset.theme!==choice.value)||!norm(item.textContent).includes(norm(q.value.trim())));if(!item.hidden)n++;}by('total').textContent=n+' / '+items.length;}
document.querySelectorAll('section a').forEach(a=>a.onclick=()=>{q.value=choice.value='';apply()});
q.oninput=choice.onchange=apply;by('clear').onclick=()=>{q.value=choice.value='';apply();q.focus()};
</script></main></html>"""
(here/'lecture.html').write_text(doc,encoding='utf8')
