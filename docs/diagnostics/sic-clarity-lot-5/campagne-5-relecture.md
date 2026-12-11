# Lot 5 · Décisions de campagne 5

## Campagne 5 · Lecture du 11 décembre 2026 à Recife

**5 877 champs blancs sur 11 667 (50,37 %), 5 790 orange, aucun absent.** Gain net de 116 phrases composées (109 Why, 0 Check, 7 Observed). 17 phrases déjà blanches changent et 198 signatures sont renouvelées à texte identique. Les 133 changements visibles ont tous été comparés au rendu précédent.

**Moyenne partielle de 4,03/5** contre 3,99. Les notes sont des appréciations éditoriales, de même poids par jeu. Les séquences relues couvrent 230 décisions et 37 niveaux au cours de cette campagne. Le cumul sans doublon porte sur 962 décisions et 90 niveaux, dont 954 décisions avec navigation contrôlée dans ce rendu. Ces chiffres ne décrivent pas une étude auprès d’utilisateurs.

[Relecture et validations](campagne-5-relecture.md) · [Notes et limites](lecture-21.md) · [Décisions par champ](reader-field-review.json) · [Signatures](campagne-5-signatures.json) · [Mesures de position](campagne-5-positions.json)

## Contrôles

**Rejeu** `817d3b1ba8c21b86c501dad71ad486b0b0e6d5db` sur [48700193413](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193413) et tests ciblés [48700193421](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193421). Les 32 jeux, dont 11 témoins, conservent leurs 213 niveaux et 7 517 gestes depuis L1. LS20 L6 a atteint la limite de 50 s à la première tentative. Les 285 premiers gestes, les commandes et toutes les images du préfixe sont identiques. La seconde tentative du groupe LS20, LS19 et TR87 sur le même SHA a réussi en gardant les budgets initiaux. LS20 L6 a pris 48,023 s. Marge de WA30 L9 de 7 565 ms.

**Rendu** `efcb1f70a8038538a37431366cdfdd780eac309f`, [48704951002](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704951002). Sur le lot, 2 852 images et 954 liens vérifiés. Avec témoins, 3 569 images et 1 193 liens. Les 22 551 champs ont été comparés aux clichés Chromium du run 48692911994.

**Reconstruction** `c035ee1a223a6f4e601422a3fffe642e45f844f1`, [48705000761](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705000761), artefact `16483384295`. Les 2 192 signatures ont été retrouvées. Les 33 champs de SS01 et SS05 restent stables, dont SS01 A37. Les 23 Check historiques de SS07 sont intacts. Parmi les 196 autres, 26 signatures ont changé sans modifier ni la phrase ni la preuve du contrôle.

**Synchronisation** de `codex/sic-clarity-lot-5` avec `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Main est déjà ancêtre. Aucun retard, aucune fusion vers main ni publication du site. Le bilan documentaire suit les SHA ci-dessus.

**Suite recommandée.** Commencer par la première prémisse non confirmée de SS06 A188 et A315 et SS08 A160. Raccourcir les Why successifs sans perdre l’alignement et le transfert. Étendre LS20 aux situations comparables hors L7. Puis GMAP A17–20 et CASC A67–68.

Le typage, 848 tests principaux et 183 tests ciblés ont réussi. La continuité est contrôlée sur les 175 entrées des 26 journaux protégés. Le code de sélection, les plafonds et les règles de victoire restent inchangés. Les données enregistrées par les producteurs explicitent les choix et les observations.

Les 15 groupes réussis cumulent 2539,863 secondes de rejeu (champ wallMs). Les journaux des jobs donnent 1777,132 secondes entre le premier démarrage et le dernier contrôle natif, attente de la reprise incluse, et un maximum de 10 groupes simultanés. Le groupe interrompu reste documenté séparément. Le run ciblé du gel intermédiaire af21d03a a été annulé dans la file. Le verdict repose entièrement sur le dernier gel.

## Décisions créditées une seule fois

| Série | Nouvelles admissions | Blancs reformulés | Signatures seules |
|---|---:|---:|---:|
| A | 0 | 4 | 0 |
| B | 55 | 0 | 109 |
| C | 33 | 7 | 48 |
| D | 28 | 6 | 41 |

[Révision du plan](campagne-5-a.md) · [Approches et transferts](campagne-5-b.md) · [Réserves et exploration](campagne-5-c.md) · [Comparaisons physiques](campagne-5-d.md)

**Révision.** La première modification du carré surveillé est visible à l’image 1 dans les quatre cas documentés. Le relevé des rôles n’est disponible qu’au retour final. SS08 A381, A390, A391 et SS09 A716 gagnent une observation localisée. À SS06 A188 et A315 et SS08 A160, la lecture globale ne justifie toujours pas de cause précise. Aucune action suivante ne sert à justifier rétrospectivement le geste.

**Approches.** Les 36 exclusions de la campagne 4 et les 19 approches de SS06 ont été confrontées aux positions, à l’alignement, au transfert futur, à son arrivée et au but. Les Why deviennent plus longs. La répétition du plan reste le principal coût humain de cette extension.

**Contre-lecture.** Les dix jeux sans modification ciblée figurent dans la sélection et dans la lecture détaillée. Les verdicts sont séparés pour chaque Why, Check et Observed. Une admission ne vaut que pour le champ et la signature examinés.

Les 26 renouvellements de SS07 sont comptés à part des 230 décisions éditoriales du lot. Les 219 contrôles ont aussi été comparés aux reçus originaux du run 48631086560. Prédicat, références citées et instant de capture sont identiques. Sur les 33 témoins de SS01 et SS05, 31 signatures blanches et deux affichages orange sont conservés.

Le premier contrôle local de la série B comparait deux éléments à une rangée Chromium qui en contenait trois après le nom du champ. Le vérificateur corrigé impose aussi la couleur RGB blanche. Les 55 Why ont passé les trois contrôles.

## Reproduction

Utiliser les archives reader du run 48700193413, tentative 2 pour LS20, LS19 et TR87, tentative 1 pour les autres groupes. Exécuter les quatre scripts verify-c5-a.py à verify-c5-d.py suivant leur notice. Pour B, préciser --extend --published puis --rendered avec les archives verified des groupes links, gates et relay. Pour A et C, extraire les clichés *-browser.json dans des répertoires distincts pour les campagnes 4 et 5. Le script scripts/verify-sic-lot5-reprojection.mjs reconstruit les signatures à partir des actions natives et refuse les changements de rendu non inscrits.
