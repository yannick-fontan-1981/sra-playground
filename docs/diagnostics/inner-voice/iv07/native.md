# SS04 · Quand l'échange maintient réellement un accès

[Archive native](../../sic-clarity-lot-1/native-9cd99f85/SS04-source-proof.json.gz) · [Lecteur](native.py) · [Résultats](native.json)

**Un autre spécialiste accomplit déjà une séquence utile.** L'acteur ouvre un passage, échange sa place avec un motif qui tient l'appui, puis traverse. Après effacement, l'observateur qui reçoit la relation de transposition retrouve cet échange. Celui qui redécouvre la relation dans SS04 obtient les mêmes prévisions. Aucun choix du spécialiste n'a été modifié.

## Le parcours dont SS11 peut s'inspirer

Au premier niveau, A11 transporte l'acteur de deux cases et laisse le dessin de la cible à l'emplacement de départ. A12 inverse les deux positions. Le lecteur a suffisamment d'indices pour anticiper ce retour dès A12. **Le contrôle local a déjà les mêmes indices à cet instant.**

Au deuxième niveau, A95 place l'acteur sur un contrôle. Simultanément, une case éloignée change. Les coordonnées suivantes désignent les pixels des angles supérieurs gauches, comptés depuis zéro.

| Geste exécuté | Ce qui est observable |
| --- | --- |
| A95 | Arrivée en (44, 38). Le dessin en (23, 35) change. |
| A96 | Up envoie l'acteur en (44, 35) et le cœur du motif en (44, 38). Les quatre coins du support restent visibles. Le dessin distant demeure. Un pas simple aurait prédit la même arrivée. |
| A97–102 | Six pas vers la gauche. Le motif reste en place et le dessin distant demeure visible. |
| A103–104 | Entrée dans la case en (23, 35), puis sortie de l'autre côté. Le dessin redevient visible sous la trajectoire. Le motif tient encore l'appui. |
| A105 | Crédit officiel. Le changement de niveau interrompt le suivi du support. |

A96 donne donc un effet, A97 conserve l'effet, A103 et A104 attestent l'usage du passage. Pour établir que le maintien était **nécessaire**, il faudrait une expérience qui l'interrompt et essaie de franchir ce même passage dans des conditions comparables. La seule trajectoire publiée ne le permet pas.

> **Question** — Did I leave the control empty when I moved up?
>
> **Answer** — The centre of the other pattern moved onto it. The four corners stayed visible. The distant opening still looks the same.
>
> **Still open** — Can I cross while the pattern stays here?

Dialogue rétrospectif pour la lecture. Les commandes, l'accès et le crédit appartiennent tous à la trajectoire historique. L'expérience n'ajoute aucune révision au panneau.

## Épreuve après effacement

La [preuve du lot 1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573161532) provient de `9cd99f85`. Elle couvre huit niveaux depuis L1, 443 commandes et un reset après A130. Le lecteur contrôle l'empreinte et l'enchaînement de toutes les images, récupération comprise. Les reçus attribuent 432 commandes à `sic_public_input_exploration`, dix à `sic_test_prepared_effects` et une à `sic_verify_coupled_route`. A96 relève de la première famille et de la stratégie `compose_observed_exchange_access`. Le jeu a été choisi pour cette analogie connue. Cette relecture exploratoire reste séparée de la réserve indépendante.

Le lecteur démarre vide. La version avec apport reçoit seulement une relation abstraite, acteur à destination et motif à l'origine. Aucune palette, forme, position, commande ni preuve SS11 ne traverse la frontière. Chaque prévision lit la commande déjà choisie par l'hôte et l'image de départ avant d'évaluer le retour. Le nom du jeu, les textes, les rôles du spécialiste et les futurs gestes ne servent pas à prédire. Les liens de maintien sont examinés une fois toutes les prévisions terminées.

- **Fourni**. On cherche un objet mobile dont la silhouette tient dans une cellule carrée. Le premier pas net doit toucher deux cellules adjacentes et conserver la distribution des couleurs sur fond uniforme. Une arrivée lointaine sur un motif distinctif en fait une cible possible. Pour le réemploi, le lecteur exige une cible unique sur le rayon et essaie le masque de l'acteur comme masque de superposition. Ces hypothèses de lecture sont écrites à la main.
- **Mesuré localement**. Le premier pas donne la taille des cellules, leur décalage, le masque mobile, ses couleurs et le fond. Les pas suivants associent les commandes aux directions. Les arrivées lointaines d'A11 et A142 donnent deux signatures de motif. Le contrôle sans apport induit la relation sur chaque échange complet qui conserve les autres cellules de la grille. Les signatures apprises restent disponibles entre niveaux de SS04.
- **Retiré**. Sans relation importée, le canal de prédiction importé est vide. Le canal local retrouve à lui seul les 47 prévisions et leurs 42 confirmations. Cela écarte un avantage démontré de l'import sur ce parcours. Le retrait n'est pas un contrefactuel du planificateur natif.

## Où la relation échoue

Sur 443 gestes, quatre manquent d'étalonnage, 375 n'ont aucune cible déjà reconnue sur le rayon, 17 en ont plusieurs. Les 47 autres donnent 42 arrivées justes avec le cœur du motif retrouvé à l'origine. Un pas simple prédit 15 arrivées correctes, dont dix communes. Ces chiffres portent sur les mêmes occasions sélectionnées.

Parmi les 42 échanges, 30 recopient intégralement les neuf pixels de la cible. Dix autres recopient son cœur avec les coins de départ inchangés. **A318 et A418 réfutent ces deux prévisions de dessin complet.** La cible était elle-même composite. Après le déplacement, les quatre coins du dessin à l'origine diffèrent à la fois de ceux de la cible et de ceux du lieu de départ. Le cœur seul est retrouvé. Le test ne sait pas choisir à l'avance entre ces restitutions.

Les cinq fausses arrivées sont A163, A281 et A436–438. Dans ces cinq cas l'acteur avance d'une seule case. À A438, le spécialiste franchit le passage au lieu de reprendre le motif éloigné. Le test exploratoire ajouté après inspection exige le fond uniforme appris entre les deux extrémités. Il conserve 34 prévisions justes sur 34 et écarte **huit échanges réels** avec les cinq erreurs. Les apparences intermédiaires différentes ne suffisent donc pas à identifier un obstacle. Les trois maintiens annoncés par le spécialiste à A341, A369 et A419 échappent aussi au lecteur, car la destination se trouve hors de l'axe de commande.

Le contrôle de suite trouve six épisodes avec une modification distante unique immédiatement avant l'échange. Le lecteur observe trois entrées, A103, A438 et A442. Seule A104 atteste une sortie dans le prolongement exact de l'entrée avant un changement de tableau. L'épisode A418 perd le maintien suivi après A428. Plusieurs épisodes se chevauchent et partagent un même crédit.

Reproduction depuis la racine après production de `iv07/role.json` avec Python 3, bibliothèque standard uniquement.

```bash
python3 -B docs/diagnostics/inner-voice/iv07/native.py
```
