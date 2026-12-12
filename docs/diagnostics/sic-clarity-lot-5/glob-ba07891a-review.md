# GLOB · contrôle de Space et des clics au niveau 6

[Source ba07891a](https://github.com/yannick-fontan-1981/sra-playground/commit/ba07891a201a5c5b8c0a4275b2506f11b30594fc) · [rejeu 48601933829](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601933829) · [comparaison](glob-ba07891a-comparison.json) · [deux décisions avant exécution](glob-ba07891a-controls.json)

**Pourquoi revenir à Space après deux clics sans effet ?** Les clics d’A72 et A73 relèvent de l’exploration générale. En A74, SIC commence une comparaison distincte entre les touches et les formes visibles. Il compte les couples état et commande enregistrés par cette comparaison. Space a déjà été essayé en A69 sur cette même image par l’autre famille. Les deux clics d’A75 ont aussi des précédents en A35 et A36. Dire « never tried » serait faux.

## Les choix avant toute réponse

Ouvrir les gestes 43 à 48 du niveau 6 après un départ en L1. Toutes les coordonnées ci-dessous sont exprimées en colonne et ligne à partir de 1. Les champs bruts commencent à 0.

| Fait enregistré | A74, geste 43 | A75, geste 44 |
|---|---|---|
| Dernière commande acquise | A73 | A74 |
| Graphe de contrôle du niveau | 0 état source | 1 état source, 1 retour de Space |
| Distance jusqu’au test | 0 | 0 |
| Entrées déjà connues dans l’état courant | Aucune | Aucune |
| Première entrée rencontrée | Space, 0 | Space, 1 |
| Deux meilleurs candidats et compteurs | Space 0, clic (3,45) 0 | Clic (3,45) 0, clic (13,45) 0 |
| Autres entrées, alternative incluse | 30 | 30 |
| Départage | Ordre de rencontre | Ordre de rencontre |

Le sélecteur explore d’abord les chemins les plus courts. À l’état atteint, une commande déjà enregistrée sort des essais possibles. Elle peut donner accès à un autre état. À profondeur égale viennent le report éventuel d’une direction inverse, le nombre de retours de cette entrée sur le graphe entier, puis l’ordre de rencontre. Ici aucune direction n’est reportée. Une répétition depuis la même source ne crée pas une deuxième arête.

A74 classe la touche avant les points des formes. A75 garde Space disponible car l’image vient de changer. Son compte de 1 fait passer devant lui les deux clics à 0. Les formes gris foncé ont chacune 32 pixels. La première forme est rencontrée avant sa voisine. Le point de son contour le plus proche du centre selon la distance de Manhattan, départagé par le parcours du masque, se trouve sur le bord gauche. Les éclats d’orange d’A74 ne participent pas à ce classement.

## Relecture des champs

Les [paires de textes et les décisions séparées](glob-ba07891a-delta.json) comparent chaque formulation au texte hérité de la même action. Les verdicts sont des propositions pour l’intégration.

- **A74.** Le Why relie le classement au but de trouver un contrôle qui produit une réponse visible. Le Check compare l’animation à l’image finale sans désigner le futur clic. Il demande aussi de vérifier les commandes. Le retour hérité décrit 55 pixels et douze autres régions. Le composé précédent disait seulement « 312 pixels changed. » Le nouveau garde l’étendue et les régions, précise la couleur et distingue les éclats de l’état final. Les trois champs sont admissibles. Le retour reste long.
- **A75.** L’héritage taisait pourquoi Space, pourtant disponible, passait derrière les clics. Le nouveau Why donne son compte. Le Check situe la forme et distingue les autres régions, le passage temporaire et les commandes. « The settled image and the available commands stayed the same. » devient « Click at pixel (3, 45) left the settled board unchanged. The returned frame showed no visible change. All 3 available commands stayed unchanged. » Les trois champs sont admissibles. Cela ne démontre aucune impossibilité de réponse future.
- **A76.** A39 et A61 justifient la visée de deux sites magenta. L’état passe de 00 à 10, en direction de 11. Le site en (35,18) redevient magenta et celui en (32,13) reste noir. Les 312 différences d’A74 et d’A76 sont inverses sur les images entières. Le clic sans réponse ne démontre aucune règle de couleur. Les trois verdicts restent inchangés.
- **A77 et A78.** Le nouveau Why remplace l’attribution erronée de l’arrivée passée au clic actuel. Le geste témoin d’A77 est celui d’A63 sur la pièce en (35,18). Celui d’A78 est celui d’A77, lu cette fois comme un clic sur l’indicateur en (32,13). Le rôle du nouveau clic est explicite. Les deux Why sont admissibles. Les Check et les résultats distinguent toujours les 25 autres pièces suivies en A77 et l’absence de pairs en A78. Une amélioration ultérieure pourra rendre plus évident le changement de pièce entre ces deux lectures.
- **A79.** « After the same preceding command » laissait penser au même point. Le nouveau Why distingue le point exact, jamais essayé dans cette configuration, et la suite des types de gestes. Après un clic, SIC a mesuré 41 clics toutes positions confondues et deux Space. Le Why est admissible. Le nouveau Check demande si Space déplace une pièce ou modifie les commandes. Il perd le repère de l’état juste après le clic précédent. Conserver la réserve. « SIC completed level 6. » perd les deux déplacements visibles à l’image 56 et l’incertitude sur la cause du gain. Conserver aussi la réserve du résultat.

## Limites et reproductibilité

Les dix champs modifiés sont les seuls écarts de texte avec cadbd207. Sur ce palier, 68 Why, 70 Check et 55 Observed actifs sont admissibles. Les 12 retours de programme proposés sont inchangés. La note provisoire des composés seuls est **3,7/5**. Clarté 3,7, fidélité 3,5, enchaînement 3,5, preuves 3,2, couverture 4,8 pour [28 moments sur 29](decisive-coverage-ba07891a.json), moyenne 3,74. Les contrôles répétés, A13 et les retours de fin de niveau restent incomplets. Il manque encore les cadrages A14 et A32. Pas de nouvelle admission ni de vérification du rendu du site.

Le contrôle de la décision supprime la prose héritée et vérifie les deux compteurs, l’ordre, les références, le nombre d’alternatives et les liaisons. Il compare ensuite les images et les commandes. Exécuter depuis la racine avec les deux ZIP intacts.

```bash
D=docs/diagnostics/sic-clarity-lot-5
S=ba07891a201a5c5b8c0a4275b2506f11b30594fc
Z=artifact-16430843260.zip
H=64928cb7591f3e40de1a381abeaa569016e47c2bf57bd79ef4ff6e4c21dafedf
python3 -B "$D/verify-glob-control-choice.py" "$Z" "$S"
python3 "$D/verify-glob-replay.py" "$Z" "$S" --archive artifact-16368867565.zip
python3 "$D/verify-glob-reserves.py" "$Z" --source "$S" --digest "$H"
node "$D/verify-glob-starts.mjs" "$Z" "$S" "$H"
```
