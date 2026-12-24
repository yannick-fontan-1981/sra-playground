# HID-01 · Rejouer une décision avant de demander un avis

[HID-13 · Dix nouveaux jeux terminés, huit vagues et contrôles de transfert](HID-13/README.md)

[HID-12 · Construction des rôles, intentions concurrentes et bilan des 81 ouvertures](HID-12/README.md)

[HID-11 · Intentions, stratégies concurrentes et transferts vérifiés](HID-11/README.md)

[HID-10 · Construction autonome d’explications causales et tests de transfert](HID-10/README.md)

[HID-09 · Distillation sémantique et causale, permutations et bilan par jeu](HID-09/README.md)

[HID-08 · Distillation des 137 jeux, cinq vagues et contrôles de transfert](HID-08/README.md)

[Intention et interactions · Du premier geste à la victoire prévue](HID-intentions.md)

[Contrôle du mobile · Prévisions et effets de la sélection dans les jeux SS](HID-mobile.md)

[Principes indépendants · Les sept premiers jeux puis le catalogue entier](HID-principles.md)

[Effet de la mémoire entre niveaux · Comparaison des trois variantes sur 137 jeux](HID-impact.md)

[HID-07 · Bilan autonome sur les 137 jeux](HID-07.md) · [Résultats par jeu](HID-07.json)

Pour les essais sans intervention humaine, voir [HID-03 à HID-06 · Décider depuis les pixels](HID-03-06-pilote.md).

Pour une séance de revue, ouvrir directement le [protocole de dialogue HID-02](HID-02.md) et conserver les résultats ci-dessous hors de l’échange initial.

**50 fiches prêtes pour HID-02, aucune bloquée.** Les dix parties ont été rejouées depuis le niveau 1 avec les commandes historiques du pilote. Les 927 commandes et leurs observations concordent avec les reçus actifs AN228c et les captures AN289. Le registre `anomalies` est vide. Ces contrôles établissent la fidélité de la relecture. Ils ne mesurent aucun apprentissage.

[Plan HID](Plan-HID.md) · [50 décisions sélectionnées](HID-50-cas.json) · [Manifeste de parité et anomalies](parity.json)

## Une décision sur CAVA

**Avant le geste 4 du niveau 2** · `CAVA/2/4`, ticket `solo/11`. Les sept gestes du premier niveau et les trois premiers du deuxième ont déjà eu lieu. Le pilote prévoit de passer de (24, 18) à (38, 11) par `ACTION6:38,11`. Sa stratégie est `verify-visit`. Sa question porte sur l’arrivée et il s’attend à occuper la destination.

Une formulation possible pour l’atelier serait « Je m’attends à occuper la case (38, 11) après ce clic. Est-ce tout ce que tu regarderais, ou vois-tu une autre chose à vérifier ? » Cette phrase illustre la lecture des champs du pilote. Elle ne figure pas dans la trace.

<details>
<summary>Révéler le résultat et la distinction à enseigner</summary>

À l’arrivée, le centre de la case passe de l’indice de couleur 11 à 0. Le moteur enregistre `arrived`. L’occupation de la case masque ce qu’elle contenait.

Au geste 5, le pilote s’attend à constater une consommation en quittant la case. Il revient en (24, 18). Le centre libéré affiche 10 et le témoin à (38, 11) indique `consumed`. Le même enchaînement apparaît aux gestes 7 et 8 en (31, 39).

La distinction à proposer à l’enseignant est celle entre masquer et consommer. Une épreuve utile serait de trouver une autre case qui retrouve son aspect initial après le départ. Les deux exemples de CAVA ne suffisent pas à établir une règle générale.

</details>

## Ce qui a été contrôlé

- La branche part de `c7d8dbf` et intègre les travaux de `feat/gsa-world-models` jusqu’à `fc8fbbf` pour ce bilan. La trace du pilote reste celle de `a1080830`.
- Le [lecteur AN289](../diagnostics/gsr-algebra/cooperation/integration/an289-receipts.mjs) relie les observations archivées aux reçus de 8 722 commandes sur 137 jeux. Le contrôle natif indépendant porte sur les dix jeux ci-dessous. Le script compare chaque observation initiale et chaque retour, y compris les images intermédiaires, le niveau, les crédits, l’état et les actions disponibles.
- CAVA couvre 7, 12 puis 22 gestes. Les douze visites du niveau 2 ont été contrôlées, y compris les départs 5 et 8 et le crédit au geste 12.
- Les cinq décisions de chaque jeu sont sélectionnées par leur ticket. Les dix groupes de développement excluent au total 64 jeux de l’évaluation aveugle. Les anciennes annotations sont restées à part. Le pilote et ses choix sont inchangés.

| Jeu | CAVA | SS09 | DAME | HOLE | LS20 | DIM2 | TICT | REWI | UPST | AMZE |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gestes rejoués | 41 | 94 | 32 | 76 | 161 | 159 | 117 | 180 | 33 | 34 |

## Reproduire en local

Depuis la racine d’une copie complète de la branche, avec Node 24 (vérifié en 24.22.3) et PowerShell, exécuter les commandes suivantes.

```powershell
node scripts/prepare-python.mjs
node scripts/hid/replay.mjs --capture
```

Remplacer le chemin ci-dessous par le dossier temporaire indiqué à la ligne `Offline audit files`. Le contrôle complet exige sept tests réussis, aucun ignoré.

```powershell
$env:HID_CAPTURE = 'CHEMIN_DU_DOSSIER'
node --test tests/hid/episode.test.mjs
node scripts/hid/case.mjs $env:HID_CAPTURE CAVA/2/4
node scripts/hid/case.mjs $env:HID_CAPTURE CAVA/2/4 --reveal
```

La première lecture donne uniquement `before`. La seconde ajoute `after`. Les tests remplacent notamment le retour par une réponse erronée. La lecture initiale reste identique et la révélation échoue. Une divergence au rejeu bloque la validation. Garder le manifeste de référence intact lors des synchronisations.

**Limite à respecter dans HID-02.** Le dossier temporaire contient toutes les étapes, y compris la suite de la partie. Le manifeste contient aussi des résultats. Seul le lecteur local doit y accéder. Transmettre à l’atelier une seule fiche à la fois, enregistrer la réponse humaine avant de révéler le retour et contrôler l’ordre d’accès côté serveur. Le lecteur en ligne de commande permet une révélation explicite sans journal d’annotation.

**Premier manque observable.** Dans 23 fiches sur 50, la projection ne contient ni visite prévue ni question marquée `issued`. Par exemple, pour `SS09/1/3`, on connaît `ACTION4` et la stratégie `team-push`. Les questions disponibles ne permettent pas à elles seules d’attribuer une prédiction précise à ce geste. L’atelier devra signaler ce manque et distinguer une hypothèse de Codex d’une attente enregistrée par GSA.
