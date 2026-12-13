# SS12 à SS25 · Transfert avant RS-05

13 décembre 2026 · [Résultats par partie](bilan.json) · [Grilles de départ](grilles.json) · [Pilote SS11](../hypotheses/README.md)

**Aucun nouveau niveau, aucune perte.** Les deux versions ont obtenu le même crédit, SS14 L1 en 188 gestes. Elles ont ensuite épuisé leur budget sur SS14 L2. Les treize autres jeux se sont arrêtés au L1.

Les 28 parcours ont été rejoués. Les deux versions ont utilisé chacune 3 548 gestes et 15 reprises. Pour chaque jeu, les actions, coordonnées, reprises et images observées coïncident à chaque pas. Sur les 112 niveaux du lot, **15 ont été atteints par version**. Les 97 suivants n’ont pas été joués.

| Jeu | Crédits avant | Crédits RS-04F | Blocage commun | Gestes par version | Reprises par version | Appels F | Plans F |
|---|---:|---:|---|---:|---:|---:|---:|
| SS12 | 0 | 0 | L1 | 240 | 6 | 0 | 0 |
| SS13 | 0 | 0 | L1 | 240 | 1 | 0 | 0 |
| SS14 | 1 | 1 | L2 | 428 | 0 | 1 | 0 |
| SS15 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS16 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS17 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS18 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS19 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS20 | 0 | 0 | L1 | 240 | 1 | 0 | 0 |
| SS21 | 0 | 0 | L1 | 240 | 3 | 0 | 0 |
| SS22 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS23 | 0 | 0 | L1 | 240 | 4 | 0 | 0 |
| SS24 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| SS25 | 0 | 0 | L1 | 240 | 0 | 0 | 0 |
| **Ensemble** | **1** | **1** | | **3 548** | **15** | **1** | **0** |

## Où le transfert s’arrête

La fonction qui propose les hypothèses de RS-04F a été appelée une fois, à l’entrée de SS14 L2. Elle n’a fourni aucun plan. Le rappel de RS-04B n’a produit aucune trace et aucun journal de proposition C, D, E ou F n’a été émis. On ne peut donc pas évaluer la qualité de l’arbitrage entre hypothèses sur ces jeux. L’accès à ces hypothèses est le premier obstacle observé.

Le [raccordement](../ss10/construction.mjs) vérifie entre autres la compatibilité avec des rôles déjà établis. Le [module F](../hypotheses/observer.mjs) exige notamment deux acteurs connus, deux buts, un échange attesté, un support déjà observé et l’absence de commande au sol et de miroir. Or treize jeux sur quatorze n’ont jamais eu de deuxième niveau pour réutiliser une expérience précédente.

### Examen séparé des 112 grilles

Pour tester si la mémoire de SS11 aurait suffi, la [sonde](géométrie.mjs) prête à chaque grille initiale la mémoire de SS11 à l’entrée du L8 et interroge directement les modules D, E et F après décodage, sans jouer. Les trois contrôles positifs de SS11 passent (D sur L6, E sur L7, F sur L8). Sur SS12 à SS25, aucun de ces modules ne reconnaît de situation admissible sur les grilles de départ.

Les catégories suivantes sont exclusives, en appliquant les critères dans cet ordre. Elles décrivent les objets détectés par l’observateur. Une scène peut manquer de plusieurs autres prérequis.

| Premier critère manquant dans cette analyse de F | Grilles |
|---|---:|
| Scène indisponible pour la sonde | 7 |
| Nombre détecté d’acteurs ou de buts différent de deux | 71 |
| Commande au sol ou miroir détecté | 31 |
| Couleurs des deux acteurs de SS11 non retrouvées ensemble | 3 |

Les trois derniers cas sont SS15 L1, SS19 L4 et SS22 L4. Rien ne garantit qu’une autre correspondance des couleurs suffise. L’examen de la grille initiale ne préjuge pas des situations qui apparaîtraient en jouant ces niveaux.

**Piste pour RS-05.** Prendre SS15 L1 pour apprendre à identifier les rôles par les effets des gestes dès le premier niveau. Comparer ensuite, à budget égal et sans réglage par jeu, les hypothèses proposées, le premier geste modifié et les crédits gagnés avec et sans cette capacité. SS19 L4 et SS22 L4 sont des cas de diagnostic déjà examinés. Un essai isolé sur ces scènes ne donnerait aucun crédit en continu.

## Comment lire la comparaison

Les deux versions commencent au L1 de chaque jeu, sans progression sauvegardée. SIC conserve sa mémoire entre les niveaux du même jeu. Le budget est de 240 gestes par niveau, avec les reprises ordinaires du moteur. Le premier niveau sans crédit termine le parcours. Un niveau inaccessible depuis ce départ reste **non testé en partie**.

- **Référence** — SIC de `origin/main` au commit `d4ea40169ff5b5bba31714f8d91048ad0f0aa6f3`.
- **RS-04F** — même moteur avec le [pilote complet](../hypotheses/README.md) du commit `98e6f98795cc4c40a49237194319c86cf2151175`. Il garde l’exemple de rappel SS10 utilisé pour SS11. Aucun état de partie de SS11 n’est injecté dans ces parcours.
- Les répertoires `src`, `scripts` et `experiments` sont identiques entre les deux commits. Le [banc](banc.mjs) charge les extensions de recherche dans le processus du pilote uniquement. Il sélectionne chaque jeu et compte les propositions. Aucune stratégie n’a été ajustée sur ces résultats.
- [Mesurer](mesurer.mjs) recharge chaque jeu depuis le début et applique les commandes enregistrées, y compris les reprises. Il vérifie l’empreinte de l’image après chaque geste et les crédits de fin de niveau. Le [bilan](bilan.json) indique aussi le premier écart de trajectoire. Le compteur `E+F` inclut les appels à F.
- Cette comparaison porte sur l’effet cumulé du pilote par rapport à la référence. Elle ne mesure pas séparément l’apport marginal de F par rapport à E. Elle ne couvre ni les 109 jeux de référence, ni un déploiement du site.

## Reproduire

Depuis la racine du dépôt, avec Node 24 (mesure initiale en 24.22.3) et un dossier de résultats neuf. Le nombre de processus peut être réduit sans changer le budget. Chaque partie s’exécute dans un processus distinct avec un seul travailleur SIC.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs04/transferts-ss12-25'
$r = '.sic-iv08/controle-ss12-25'
node "$d/lot.mjs" $r 5 F référence
node "$d/mesurer.mjs" $r
node "$d/géométrie.mjs" "$d/mémoire-ss11.json"
```

Avec les traces archivées, on peut exécuter la deuxième commande seule en donnant à `$r` le chemin du dossier `parties`. La dernière commande est indépendante des parties. Le fichier de mémoire contient l’état d’entrée du L8 de SS11 archivé lors de RS-04F.
