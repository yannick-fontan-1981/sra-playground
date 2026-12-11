from pathlib import Path
import sys,json,statistics as st,hashlib
from collections import Counter
D=Path('docs/diagnostics/sic-clarity-lot-3')
def read(name):return json.loads((D/f'series-24-{name}.json').read_text())
def n(x):return f'{x:,}'.replace(',',' ')
def fmt(v,k=1):return f'{v:.{k}f}'.replace('.',',')
def raw(v):return fmt(v,5).rstrip('0').rstrip(',')
def pc(v,d):return fmt(100*v/d)+' %'
r=read('results')
man=read('manifest')
execution=read('execution')
audit=read('validation')
sample=read('display')
proof=read('signatures')
data=read('reading')['fields']
images=read('witnesses')
assert audit['source']==man['strictSource']==r['source']==execution['strict']['source']
games=r['games']
prior=st.mean(x['before']['mean'] for x in games)
after=st.mean(x['mean'] for x in games)
T=r['totals']
distinct=Counter((a['channel'],a['decision']) for a in data)
cases=audit['browser']
ss=next(x['id'] for x in man['strict']['artifacts'] if x['group']=='ss')
gh='https://github.com/yannick-fontan-1981/sra-playground'
def workflow(i):return f'[{i}]({gh}/actions/runs/{i})'
live=sample['browser']
assert T['whiteBefore']==2873 and T['white']==3057 and len(data)==225
assert sum(x['white'] for x in games if x['game'] in ('SS01','SS05'))==2315
assert all(x['coverage']['complete']==x['coverage']['total'] for x in games)
assert all(x['mean']+1e-10>=x['before']['mean'] for x in games)
assert all(len(x['axes'])==5 and x['axes'][4]==5 for x in games)
assert len([x for x in games if x['mean']-x['before']['mean']>1e-8])==6
assert sum(audit['negative'].values())>0
run=execution['strict']
lot=run['lot']
full=execution['allPhases']
phases=[('Relecture',execution['review']),('Second contrôle du panel',execution['panelContrast']),('Qualification',run),('Ensemble, sans doublon',full)]
doc=f"""# SIC · Lot 3 · Série 24

**SS01 et SS05 atteignent chacun 4,72/5.** La note publiée reste 4,7. À 4,75, elle passerait à 4,8. Le gain de précision est réel, mais la longueur de certains relais et les repères encore perdus dans les retours limitent la progression.

Sur les [21 jeux](SCORES.md#série-24), six moyennes progressent et quinze restent stables. La moyenne non pondérée des jeux, calculée avant l’arrondi des notes, passe de {fmt(prior,6)} à {fmt(after,6)}. Les cinq axes ont le même poids. Les [appréciations](series-24-rating-review.json) motivent les quatre premiers. Le cinquième mesure la couverture des moments décisifs sélectionnés. Une couverture complète ne garantit ni la qualité du texte ni son admission.

## Ce que lit le joueur

Un champ blanc présente la formulation composée admise pour cette décision et cette preuve. Un champ orange conserve le texte hérité. Sur 11 727 champs, **3 057 sont blancs ({pc(3057,11727)}) et 8 670 orange ({pc(8670,11727)})**. La part blanche était de {pc(2873,11727)}. Les 2 873 positions de S23 sont toutes conservées.

| Champ | Blancs S23 | Modifiés | Nouveaux blancs | Blancs réécrits | Modifiés restés orange | Blancs S24 | Orange S24 | Plus de 45 mots, S23 → S24 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
"""
for k,v in audit['channels'].items():
    doc+=f"| {k} | {n(v['before'])} | {v['changedVsS23']} | {distinct[k,'new']} | {distinct[k,'retained']} | {distinct[k,'reserve']} | {n(v['white'])} | {n(v['orange'])} | {n(v['priorLong'])} → {n(v['over45Words'])} |\n"
doc+="""
La [comparaison par jeu et par champ](series-24-field-comparison.json) distingue les candidats de l’hérité et de S23. L’hérité est identique sur les deux campagnes. Les 3 909 gestes ont maintenant les trois candidats. Chaque modification est confrontée au [texte hérité et au candidat S23](series-24-reading.json), avec les empreintes des images avant et après. Les [votes](votes-24.json) distinguent 184 gains, huit reformulations déjà blanches et 33 réserves. Les décomptes de longueur concernent les candidats, y compris ceux que le lecteur ne voit pas.

| Nombre de champs blancs sur un même geste | 0 | 1 | 2 | 3 |
|---|---:|---:|---:|---:|
"""
for k,l in [('before','S23'),('after','S24')]:
    doc+='| '+l+' | '+' | '.join(n(i) for i in sample[k])+' |\n'
doc+=f"""
Pour {n(sample['before'][0]-sample['after'][0])} gestes, au moins un champ composé apparaît pour la première fois. Seuls {n(sample['after'][3])} gestes ont les trois champs en blanc. SU15, SYME, TN36 et WEAV reposent encore entièrement sur les textes hérités. Le [détail par geste](series-24-display.json) sépare cette lecture de la couverture décisive.

## Vérifications

- La [référence](series-24-baseline.json) vient des archives signées de S23. Les 21 jeux repartent du niveau 1 sur @SOURCEKEY@, avec un seul worker par jeu. Les [résultats natifs](series-24-results.json) conservent 141 niveaux, 3 909 gestes et 2 546 reprises. Les commandes, traces, preuves avant et après, budgets, récupérations et résultats sont comparés à S23. Le seul reset de SS01, compté séparément, garde son motif.
- Le [manifeste](series-24-manifest.json) réunit les sources et les empreintes. La relecture a réussi sur {workflow(48801051353)} et {workflow(48801051508)}. Le second run était initialement absent de la liste retournée. Le [contrôle supplémentaire](series-24-panel-contrast.json) {workflow(48801411155)} confirme les 3 072 gestes du panel sans les ajouter au bilan.
- Les runs stricts {workflow(man['strict']['targetedRun'])} et {workflow(man['strict']['panelRun'])} ont réussi, soit 38 jobs et 45 archives vérifiées. L’archive principale est [{ss}]({gh}/actions/runs/{man['strict']['targetedRun']}/artifacts/{ss}). L’empreinte commune de la source mesurée est @{r['sourceTreeFingerprint']}@.
- La [projection](series-24-signatures.json) des 3 909 gestes confirme 3 057 signatures actives. {audit['exact']['replaced']} signatures ont été recalculées, dont huit avec un texte différent. Les {len(proof['dormant'])} signatures historiques inactives de SMLP et les {len(proof['unregistered'])} variantes non enregistrées de CLRS restent hors du décompte blanc. Retirer la preuve indispensable fait échouer les {n(sum(audit['negative'].values()))} projections testées.
- La [validation](series-24-validation.json) retrouve le registre historique à l’identique, sans diagnostic supplémentaire. TypeScript et les {audit['passed']} tests répartis en neuf groupes ont réussi.
- Chromium vérifie {n(cases['cases'])} décisions des 21 jeux, {n(cases['fields'])} champs, {n(cases['images'])} images et {n(cases['links'])} liens. Les empreintes des textes affichés et les couleurs concordent avec le choix entre candidat et héritage. Sur {n(live['commonFields'])} champs vus dans les deux campagnes, {n(live['changedInCommon'])} ont changé à l’écran. L’échantillon Chromium est plus restreint que le contrôle exhaustif des signatures.
- La [continuité](series-24-continuity.json) conserve les mesures de 26 cohortes, 27 jeux, 175 niveaux, 8 551 actions, 4 945 continuations et 866 séries. Les traces de SS08 et SS09 sont inchangées sur huit niveaux chacune, avec 463 et 739 actions.

## Durées des contrôles distants

| Phase | Temps mural en s | Groupes rejoués | Pic simultané | Rejeux cumulés en s |
|---|---:|---:|---:|---:|
"""
for label,x in phases:doc+=f"| {label} | {fmt(x['wallSeconds'],3)} | {x['lot']['jobs']} | {x['lot']['peak']} | {fmt(x['lot']['sumSeconds'],3)} |\n"
doc+=f"""
Le [temps mural](series-24-execution.json) va de la première ligne horodatée au dernier contrôle. Le cumul additionne les étapes de rejeu du lot. Le pic concerne ces mêmes étapes. Pour la qualification, les parties natives seules représentent {fmt(r['execution']['nativeWallMs']/1000,3)} s cumulées. Le cumul des étapes comprend aussi les traitements du lanceur.

## Reproduire les contrôles sans nouvelle partie

Placer les archives @ss.zip@ et @readings-0.zip@ à @readings-7.zip@ dans chacun des deux répertoires S23 et S24. Les décompresser dans leurs sous-répertoires homonymes. Ajouter à S24 les huit @proofs-N.zip@ et les 28 archives de continuité dans @continuity/<identifiant>.zip@. Conserver leurs métadonnées GitHub dans @continuity/artifacts.json@. Les identifiants, tailles et empreintes figurent dans les manifestes [S23](series-23-manifest.json) et [S24](series-24-manifest.json).

Depuis la racine du dépôt avec Node 24 et Python 3, exécuter @python3 docs/diagnostics/sic-clarity-lot-3/reconcile-24.py <S23> <S24>@. Le script relit les reçus et les captures, vérifie les positions, les refus et les textes, puis reconstruit les résultats. Les jugements éditoriaux restent documentés séparément.

"""
doc=doc.replace('@SOURCEKEY@','@'+man['strictSource']+'@').replace('@',chr(96))
specific={
'SS01':"""À A69, l’hérité décrivait les deux pièces immobiles et S23 ne signalait que le motif mobile. Le nouveau retour réunit ces deux observations. Les pièces en (27, 21) et (21, 39) restent fixes tandis que le motif distinct passe de (27, 39) à (27, 36). Why passe de 325 à 205 caractères et Check de 329 à 174. À A434, le partenaire reste en ligne 15, colonne 14 pour le transfert. À A440, la case libérée après la poussée prépare l’accès à la colonne suivante. Space reste une hypothèse tant que le transfert n’a pas eu lieu. Ces corrections améliorent la clarté, la fidélité et l’enchaînement.

Les [témoins](series-24-witnesses.json) conservent 28 comparaisons, 13 interruptions décrites et les trois retours immobiles A191, A269 et A298. La vignette identique, les commandes inchangées et l’absence de progression ne prouvent aucun contact. Les Why de ces tests restent orange. La récupération de niveau 6, séquence 279, conserve @sic_observed_transport_deadlock@. Les trois gestes entièrement orange, A15, A26 et A28, situent la cible lointaine sans préciser dans Check où doit aboutir le pas immédiat.""",
'SS05':"""À A319 et A327, l’occupation de la marque en ligne 9, colonne 11 est temporaire. L’hérité pouvait laisser croire qu’il fallait la conserver. S23 énumérait les déplacements. Le nouveau Why annonce la libération suivante et le retour A328 situe la marque vide et celle qui reste occupée. Les Why A320 et A329 restent orange. À A384, atteindre la ligne 12, colonne 15 est une étape. L’ouverture du passage en ligne 18, colonne 13 dépend de la marque en ligne 19, colonne 15. Le retour reste orange car il regroupe les deux marques maintenues sans situer celle de la ligne 15, colonne 7.

Les Check A383 et A388 passent de 271 à 260 et de 290 à 282 caractères. Le contrôle compare les coordonnées dans leur ordre et préserve les conditions. La fidélité et l’enchaînement gagnent chacun un dixième. La clarté reste stable car 17 Why dépassent 45 mots, contre 11 sous S23. Les 81 moments couverts de S23 sont conservés.""",
'PRTL':"""À A85 et A103, S23 signalait dans les deux cas 38 pixels modifiés. L’hérité distinguait l’état des plaques et du passage. Le candidat localise désormais la première plaque en (49, 55) et la seconde en (39, 55). À A85, une seule est occupée et le passage en (56, 52) reste fermé. À A102, il s’ouvre pendant le transport. À A103, la dépose maintient l’ouverture. A104–106 suivent les deux appuis. Cette chronologie améliore surtout la fidélité, l’enchaînement et les preuves. L’occlusion à A107 exclut de déduire l’état du passage de cette seule image.""",
'STCK':"""Le retour A16 de S23 se limitait à 309 pixels modifiés et à une confirmation générale. Le candidat reprend les trois positions de l’hérité et ajoute l’image 32. La pile contrôlée est en (31, 34), deux couches restent en (31, 18) et trois en (55, 22). À A26, le total des autres piles baisse de cinq à trois couches à l’image 31. Ces résultats mesurés renforcent l’axe des preuves.

Les sept Check précisent la couche bleue à A30, l’instruction verte puis rose à A31–32, la disparition de la dernière couche à A35 et A41, puis l’instruction verte ou cyan avec la pile contrôlée à A36 et A42. A28 perd la portée du constat sur le champ visible et A38 la disparition en (49, 30). Ces deux retours restent orange.""",
'LF52':"""Le mouvement du cadre chargé contredit la prévision à A155. Le cadre suivant occupe la case libérée. A156 confirme la prévision révisée, puis A157 sélectionne la pièce. A158 remplace les 45 pixels de S23 par le déplacement de (15, 27) à (27, 27) et l’appui maintenu en (21, 27). L’hérité donnait l’arrivée et l’appui sans situer le départ ni le centre de l’appui.

La [vérification des 161 sauts](series-24-jumps.json) étaye les 135 retours admis. Les 26 autres candidates localisent la pièce retirée mais perdent un décompte utile de l’hérité. La progression vient surtout de la mesure des deux extrémités et de la case franchie.""",
'KA59':"""À A1, le candidat Check manquait sous S23. Le nouveau texte conserve le contrôle d’immobilité de l’hérité et indique le centre en (29, 32) avant toute sélection constatée. Seule la couverture change, de 31/32 à 32/32. Cette fraction explique à elle seule le passage de 3,50875 à 3,54."""
}
for row in games:
    g=row['game']
    b=row['before']
    hist=sample['games'][g]
    e=row['evidence']
    delta=' · '.join(f"{k} {v['before']} → {v['white']}" for k,v in row['counts'].items())
    doc+=f"## {g}\n\n"
    doc+=f"Moyenne {raw(b['mean'])} → **{raw(row['mean'])}**. Note publiée {fmt(b['published'])} → {fmt(row['published'])}. Sur {row['actions']} gestes, {hist['after'][0]} entièrement orange et {hist['after'][3]} entièrement blancs.\n\n"
    doc+=f"Champs blancs par canal, de S23 à S24 · {delta}.\n\n"
    if g in specific:doc+=specific[g].replace('@',chr(96))+'\n\n'
    else:doc+=f"A{e['action']} · {row['plus']} {row['limitation']} Les trois canaux conservent les formulations de S23.\n\n"
    if g in ('SS01','SS05'):doc+='**Limite.** '+row['limitation']+'\n\n'
(D/'series-24.md').write_text(doc.strip().replace('26 autres candidates','26 autres formulations')+'\n')
print('SS archive',ss,'means',prior,after,'coverage',sum(x['coverage']['total'] for x in games))
for z in games:
 print(z['game'], *[fmt(x) for x in z['axes'][:4]], raw(z['before']['mean']),raw(z['mean']),fmt(z['before']['published']),fmt(z['published']),fmt(z['whitePercent']),fmt(z['orangePercent']))
