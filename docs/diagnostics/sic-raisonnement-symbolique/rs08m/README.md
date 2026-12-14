# RS-08M · Réviser une prise sans perdre le but

[Protocole](PROTOCOLE.md) · [Résultat](resultat.json) · [Vérification des tickets](verify.mjs) · [Témoin](../rs08l/resultat.json) · [DRM](../../../../src/logos-engine/v6/handle.drm.json) · [Révision et choix](../../../../src/sic/handle-transform.ts)

## Deux crédits consécutifs sur HDLE

| SIC actif depuis L1 | L1 | L2 | Cumul à la fin du L2 |
| --- | --- | --- | --- |
| 08L | 82 | plafond de 240 | 1 crédit |
| 08M | 82 | 56 | 2 crédits en 138 gestes |

Le banc natif a testé le moteur `b34b3275a` sur le même jeu `aec9317a7` avec un seul travailleur. La cible a été fixée au L2 inclus. Le passage au L3 est observé. Aucun score n’est mesuré au-delà. La trace et les tickets du L1 sont identiques à ceux de 08L. Durée de la session de 31,3 s, sans réinitialisation ni annulation.

## Ce que le moteur a appris

1. Le L1 a montré que le sens de déplacement par rapport à la prise et son profil comptent. La preuve du geste 36 est citée pour le premier transport du L2, au geste 2. Les positions et les cibles sont relues.
2. Au L2, le geste 1 teste l’interaction hors support. Le même geste sur un premier motif au 5 fait tourner la prise. Au 12, un autre motif ajoute une prise. Le DRM demande une pièce stable, un seul support occupé, une lecture univoque et la conservation des autres configurations. Inner Voice compare rotation, ajout et absence de changement. Une prévision contredite peut être retirée indépendamment des mouvements appris.
3. Le moteur cherche si chaque pièce peut encore rejoindre une cible distincte. Il garde son intention pendant un encombrement temporaire. Au geste 22 il réutilise la rotation du 5 sur une pièce qui porte désormais deux prises. Huit rotations prédites sont vérifiées après la découverte. Les trois placements sont terminés aux gestes 33, 41 et 56.

## Trois comparaisons locales à observation identique

| Élément retiré du raisonnement | Premier choix modifié au L2 | Avec les connaissances | Après retrait |
| --- | --- | --- | --- |
| Mouvements relatifs acquis au L1 | 1 | Essayer l’interaction hors support | Sélectionner un autre acteur |
| Loi de rotation du support | 6 | Rejoindre la prise tournée | Essayer encore l’interaction |
| Mémoire de la cible choisie | 22 | Faire tourner les prises | Continuer la translation vers la gauche |

Chaque comparaison recalcule la proposition sur le préfixe réel sans agir dans le jeu. Elle isole un effet sur la décision. Le gain de crédit appartient au lot 08M dans son ensemble. Aucune preuve individuelle de nécessité de chacune des 28 cohérences n’est déduite de cette mesure.

## Vérifications et limites

Le contrôle de recherche vérifie les 138 commandes émises, les gardes, les sélections, les sources antérieures et les retours. Il protège 55 et 29 commandes en continuation aux L1 et L2, dont respectivement 10 et 11 translations consécutives du même corps dans une même série. Le contrôle commun de continuité est passé sur les 182 niveaux archivés. HDLE n’est pas intégré au catalogue de cette branche. Le banc monte son répartiteur depuis main. Le contrat HDLE reste local à cette étude.

Les 105 tests ciblés et le contrôle TypeScript passent. Deux scénarios synthétiques changent taille, couleurs, positions, forme de prise et direction commandée. Ils vérifient le transfert sur une nouvelle observation, l’ajout, la rotation, l’ambiguïté et la conservation des mouvements après une contradiction. La commande d’interaction de l’interface native reste la même. Le transfert de ces transformations à une autre famille réelle et les régressions à l’échelle du catalogue restent à mesurer.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node --test tests/sic-handle.test.ts
node "$d/rs08m/verify.mjs" .sic-iv08
```

Le vérificateur utilise le répartiteur et les reçus bruts de la session locale. Pour une nouvelle mesure indépendante, le lanceur est `rs05k3/levels.mjs` en mode actif avec `--import ./docs/diagnostics/sic-raisonnement-symbolique/rs08m/observe.mjs`, `RS_TARGET=2` et `RS_PROGRESS` dans un répertoire neuf.

## Suite

L’image d’entrée au L3 donne trois contours et seulement deux corps reconnus. Une pièce de la couleur attendue contient elle-même un motif et touche plusieurs acteurs. RS-08N devra distinguer une marque portée par la pièce d’un support fixe en observant ce qui se déplace. Un échec du premier mouvement ne suffit pas à prouver une condition d’entraide.
