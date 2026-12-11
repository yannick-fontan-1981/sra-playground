from pathlib import Path
import json
d=Path('docs/diagnostics/sic-clarity-lot-3')
file=d/'REPRISE.md'
a=file.read_text()
p=a.index('## Série 24 ·')
q=a.index('## Série 23 ·',p)
r=json.loads((d/'series-24-validation.json').read_text())
b=r['browser']
def nb(x):return f"{x:,}".replace(',',' ')
txt=f"""## Série 24 · Terminée · 21 jeux

Branche @codex/sic-clarity-lot-3@ reprise à @45e36e7fcc40d9e3b5325ddc00a6dd606791727a@. Les sources et les preuves de la série 23 ont été reprises avant les rejeux. Le [manifeste](series-24-manifest.json) identifie les deux relectures, le [second contrôle du panel](series-24-panel-contrast.json) et les 45 archives strictes. La production qualifiée est @7b44decb1b85317c1c0a2ebad02f95e69a4fc78c@. Après qualification, @origin/main@ à @1e48ce6c03513fe87ef14be3f751fe5031a7fd01@ est déjà inclus. Le périmètre demandé pour la livraison comprend l’ensemble du lot 3 accumulé sur cette branche depuis la dernière intégration.

- Runs réussis [48805376543](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48805376543) pour SS01, SS05 et la continuité, [48805376535](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48805376535) pour les 19 autres jeux. Archive principale 16536258639. Réutiliser ces reçus avant de rejouer. Les [durées](series-24-execution.json) donnent 2 577,993 s de temps mural strict, huit groupes simultanés au maximum et 1 777,359 s de rejeux cumulés.
- [Bilan](series-24.md) et [notes](SCORES.md#série-24) sur 141 niveaux, 3 909 gestes, 2 546 reprises, preuves et budgets identiques. Les 2 873 admissions sont conservées. Les [votes](votes-24.json) ajoutent 12 Why, 9 Check et 163 Observed. Les [comparaisons](series-24-reading.json) détaillent les 225 modifications. Les 33 réserves restent orange. Total de 3 057 blancs et 8 670 orange. Le [détail par geste](series-24-display.json) relève 2 519 gestes entièrement orange et 680 entièrement blancs.
- La [validation](series-24-validation.json) couvre les signatures, le registre historique, TypeScript et 310 tests. Chromium vérifie {nb(b['cases'])} décisions, {nb(b['fields'])} champs, {nb(b['images'])} images et {nb(b['links'])} liens. Les [175 mesures de continuité](series-24-continuity.json) restent identiques. Le [rapprochement](reconcile-24.py) relit les archives sans lancer le solveur.

### Points à reprendre

Les deux jeux SS atteignent 4,72 avant arrondi et restent publiés à 4,7. Conserver les cinq axes et ne monter à 4,8 que sur un progrès démontré. La couverture mesure la présence d’une formulation étayée. Elle ne commande aucune admission.

- SS01 garde ses [28 comparaisons, 13 interruptions décrites, trois retours immobiles et le reset L6 de séquence 279](series-24-witnesses.json). Reprendre A15, A26 et A28, les trois gestes entièrement orange. Préciser l’arrivée du pas immédiat et le rôle du test à venir. Raccourcir les relais A434 et A440 sans transformer le transfert en certitude. Ne pas déduire un contact d’une vignette inchangée.
- SS05 conserve les 81 moments précédents sur un ensemble de 87. Reprendre A320, A329 et la position de la marque maintenue à A384. Alléger les contrôles A383 et A388 sans perdre la correspondance entre les objets et les positions.
- PRTL garde l’ouverture à A102 et son maintien à A103. Examiner A84, A90, A92 et l’occlusion A107. STCK garde les sept contrôles révisés et le retour A16. Revoir les disparitions à A28, A38 et le bilan A39.
- LF52 garde la révision A155–156 et les [135 appuis confirmés](series-24-jumps.json). Ajouter le décompte aux 26 retraits. KA59 a retrouvé le Check A1. Donner un sens aux trois pixels du retour uniquement si la preuve identifie la marque.
- Les quinze autres notes sont inchangées. Rechercher les gains transversaux sur les 21 jeux, y compris SU15, SYME, TN36 et WEAV, qui n’ont encore aucun champ blanc.

"""
file.write_text(a[:p]+txt.replace('@',chr(96))+a[q:])