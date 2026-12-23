# AN565–576 · Du but aux prérequis

**SP80 rejoint les huit jeux du témoin.** À budget égal, la variante finale atteint 9 premiers niveaux et 19 passages sur 411 essais. Le témoin atteignait 8 niveaux et 14 passages. Les 14 sont conservés. La règle finale a été ajustée après examen des premiers résultats. Ce gain doit être confirmé sur une nouvelle population.

[Protocole initial](AN565-PLAN.md) · [Comparaison par jeu](AN576.json) · [Parcours natifs](AN576-replay.json) · [Remplacements de gestes](AN576-swaps.json)

## AN565–567 · Un effet durable permet-il de gagner ?

Reprise des [trois](AN566-0.json) [partitions](AN566-1.json) [natives](AN566-2.json) à partir des préfixes d’AN553. Pour les 70 matrices AN563, l’identité des observations après AA, AB, BA et BB est vérifiée. Pour les 67 autres jeux, la paire vient d’AN555. Les 137 jeux sont testés. Sur 133, les quatre branches restent comparables et admettent une suite commune. Chaque commande échantillonnée et disponible dans les quatre cas est testée après chaque variante, depuis le même historique initial.

Sur 855 comparaisons, 849 conservent quatre images mesurables. Voici combien de groupes de sites conservent leur dépendance au premier geste, au second ou à l’ordre. Les mêmes sites et les quatre valeurs sont exigés pour la dernière colonne. Un cas peut comporter plusieurs groupes.

| Dépendance | Cas mesurables | Rôle conservé | Couleurs exactes |
|---|---:|---:|---:|
| Premier geste seul | 87 | 58 | 55 |
| Second geste seul | 120 | 48 | 42 |
| Résultat propre à AB | 342 | 175 | 152 |
| Autre interaction | 635 | 331 | 278 |

Seules six comparaisons aboutissent à des résultats différents au compteur après la même troisième commande. Elles concernent POLA, ONDE, GRAV, FITE et TRIA. Les sorties terminales ne sont pas comptées comme échecs de persistance. Un effet durable ne constitue donc pas, à lui seul, un objectif démontré.

## AN568–570 · Partir d’un vrai passage

[Contribution des gestes](AN568.json). Dans les 17 séquences gagnantes distinctes d’AN564, 48 gestes sur 77 sont indispensables face à toutes les commandes de remplacement testées au même instant, suffixe conservé. Le score empirique est la fraction des remplacements mesurables qui font perdre le passage. Sur 400 substitutions, 76 produisent exactement le même nombre de cases modifiées au geste substitué. Parmi elles, 26 font perdre le passage. Les images terminales n’ont pas d’amplitude comparable.

Le [calcul rétrograde](../../../../../src/gsa/goal-distances.mjs) réutilise la régression de faits de l’algèbre. Les transitions publiques mesurées produisent des états ou le fait de passage. Le moteur retire les transitions contradictoires pour une même observation et une même commande, puis remonte de chaque but aux états qui peuvent le produire. Une chaîne courte dans ce graphe reste à vérifier dans le jeu, puisqu’un état caché peut manquer.

[Chaînes reconstruites](AN569.json). Les sondages ont consommé **23 288 gestes supplémentaires** avec les rechargements et préfixes. Ils sont isolés du joueur à budget égal. Les huit chaînes reconstruites sont rejouées avec succès. POLA passe de six gestes à deux, un clic en (21, 23) puis la commande 4. LS19 est également atteint en cinq gestes. Ces résultats supplémentaires ne sont pas inclus dans les neuf jeux de qualification. Les sous-séquences plus courtes ont été testées dans l’ordre des témoins, sans preuve de minimalité universelle.

[Contrôle des raccourcis](AN570.json). Sur huit chaînes, 28 des 30 gestes résistent à tous les remplacements testés. Pour POLA, cinq des six remplacements du clic échouent, les six remplacements du dernier geste échouent.

## AN571–573 · Que faire avant d’avoir vu une victoire ?

Le [générateur de sous-buts](../../../../../src/gsa/regressed-goals.mjs) distingue deux hypothèses de travail.

- **Contact.** Partir des positions de rencontre avec une cible observée immobile sous les commandes considérées. Remonter par les déplacements mesurés du sujet. L’espace est limité à 192 placements. Une trajectoire prédite peut être bloquée par un obstacle.
- **Complétion.** Repérer des ensembles de sites où plusieurs commandes produisent une même couleur. Regrouper les sites ayant les mêmes producteurs et les mêmes menaces. Régresser la conjonction de ces faits en tenant compte des effacements. Recherche limitée à 16 groupes et 128 nœuds.

À chaque geste, la [politique](../../../../../src/gsa/goal-revision.mjs) réévalue la distance et les premières actions possibles. La marge d’une commande vaut le coût de la meilleure alternative moins son propre coût dans le modèle, avec les coûts inconnus plafonnés au budget restant plus un. La marge sert au diagnostic. Le classement garde le planificateur AN564 et ajoute un bonus au geste proposé, sans convertir la marge en probabilité. Une victoire observée dans la calibration ou pendant les tentatives du jeu courant prend priorité dans les variantes révisées.

[Contrôle indépendant de la première hypothèse](AN575.json). Sur 83 jeux concernés, 81 plans demandent plusieurs gestes. On déroule le plan proposé puis on remplace seulement son premier geste par une alternative d’amplitude prévue aussi proche que possible. Sur les 76 paires dont le sous-but est lisible des deux côtés, quatre réussites pour le plan et deux pour le contrôle. Sur les 45 comparaisons lisibles à amplitude réellement égale, zéro contre une. Le plan franchit également GRAV, dont la sortie terminale est exclue du jugement visuel. Ces données ne démontrent pas la supériorité générale des buts imaginés.

## AN574–576 · Qualification à budget égal

Les 137 jeux démarrent au niveau 1. Trois essais de huit gestes au plus, mêmes ouvertures AN513, calibration AN505 commune, aucune utilisation des sondages AN566 ou des réussites archivées pour prendre une décision. L’apprentissage est isolé entre jeux. Les huit variantes cumulent 25 749 gestes.

| Politique | Gestes | Jeux franchis | Essais réussis | Essais ajoutés / perdus |
|---|---:|---:|---:|---:|
| AN564 | 3 228 | 8 | 14 | 0 / 0 |
| Plus grand changement prévu | 3 230 | 8 | 14 | 1 / 1 |
| Alternative de même amplitude prévue si disponible | 3 212 | 8 | 17 | 5 / 2 |
| Régression directe | 3 218 | 7 | 16 | 4 / 2 |
| Régression des passages observés uniquement | 3 220 | 8 | 17 | 3 / 0 |
| Avec abstention en l’absence d’effet prévu | 3 218 | 8 | 18 | 5 / 1 |
| Avec exploration des alternatives | 3 211 | 9 | 19 | 6 / 1 |
| Avec maintien du veto AN564 | 3 212 | 9 | 19 | 5 / 0 |

Les quatre dernières politiques sont exploratoires. Elles ont été ajoutées après examen des essais. Sur FITE, le contact supposé au dernier geste écrasait la décision gagnante malgré une prévision visuelle nulle. Sur COMB, une hypothèse réintroduisait une action dont la transition mesurée avait déjà contredit le plan. Le veto protège cette décision. Il ne s’applique pas à un chemin vers un passage observé.

La version finale change 355 choix sur 74 jeux. Huit changements proviennent de la régression vers un passage observé, 318 de la complétion et 29 du contact, exploration comprise. Les essais supplémentaires concernent ELAS, FITE, TRIA, GRAV et SP80. Le premier groupe de trois est déjà retrouvé par la politique limitée aux passages observés. Les jeux franchis sont AS66, COMB, ELAS, FITE, GRAV, ONDE, REGN, SP80 et TRIA. Les 35 jeux de réserve, connus des campagnes précédentes, passent de six à huit essais réussis sur les mêmes quatre jeux. SP80 est dans le groupe de développement.

**SP80, deuxième essai.** Le parcours gagnant est `1 1 4 4 4 5`. Les trois commandes 4 ont été guidées par une hypothèse de complétion. Le dernier geste teste une alternative de même amplitude prévue que celle du plan de contact. Le sous-but supposé n’a pas été démontré. Pour les deux premiers gestes du parcours, un quart des substitutions légales font perdre le passage. Pour les quatre derniers, tous les remplacements testés le font perdre. Le succès est attribuable à cette combinaison sur le banc, sans démontrer que le modèle connaît le but réel.

### Reproduction

Depuis ce dossier sous Node 24 avec les dépendances et le corpus du dépôt. Sans `--write`, les scripts vérifient les reçus existants.

```powershell
foreach ($i in 0..2) { node an566.mjs --part=$i }
node an568.mjs
node an569.mjs
node an568.mjs --derived
foreach ($i in 0..2) {
  node an538.mjs --part=$i --goals
  node an538.mjs --part=$i --review
  node an538.mjs --part=$i --protect
}
node an575.mjs
node an576.mjs
node an540-replay.mjs --goals
node an568.mjs --active
node --test --test-concurrency=2 "*.test.mjs"
```

419 tests d’intégration réussis, sans omission. Les 20 parcours gagnants distincts des huit variantes ont été rejoués depuis le départ. Les trois partitions de la politique finale ont été reproduites. Le joueur autonome du banc réutilise le module mathématique de régression de SIC sans appeler son solveur. Aucune livraison du site.

## Reprise

AN577–588 proposés. Geler les politiques avant un test sur de nouvelles ouvertures. Comparer la règle de sélection de la première alternative de même amplitude avec un ordre permuté et avec l’exploration sans but. Apprendre quand une complétion donne réellement accès à une transition terminale et prévoir explicitement les échecs de suivi. Conserver les 19 essais comme référence expérimentale et rapporter les résultats de POLA et LS19 séparément tant qu’ils exigent les sondages supplémentaires.
