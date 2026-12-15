# RS-08D · Ce qui passe des pilotes au moteur commun

[Protocole figé](PROTOCOLE.md) · [Niveaux](niveaux.csv) · [Reçus condensés](resultat.json) · [Comparaison des essais](rivaux.json) · [Chantier](../CHANTIER-COMMUN.md)

**19 niveaux crédités sur les 31 des pilotes.** Le moteur commun exécute seul les sept parcours depuis L1, sur le moteur de 08C au commit `dbbcf2476f5beedafd440d899109ae1c2a877efc`. Les [31 crédits de référence](../rs05y/niveaux.csv) agrègent plusieurs versions de pilotes expérimentaux. Leurs stratégies pouvaient fournir le plan à exécuter en mode observation. Ici SIC est actif, sans injection de plan. L’écart de 12 crédits mesure ce qui reste à intégrer sur ce panel. Il ne mesure aucune régression entre 08B et 08C, ni sur le site.

| Jeu | Crédits pilote → commun | Gestes des niveaux crédités dans le commun | Premier écart sur la même observation |
|---|---:|---:|---|
| SS10 | 8 → 7 | 410 | Commande 410 au L8, action 3 au lieu de 1 |
| SS11 | 8 → 5 | 180 | Commande 181 au L6, action 3 au lieu de 5 |
| SS12 | 0 → 0 | — | Même trace, 240 commandes et une annulation |
| SS13 | 5 → 0 | — | Dès L1, déplacement au lieu du test de projection |
| SS14 | 1 → 1 | 188 | Même L1, erreur technique au L2 après 56 commandes |
| SS15 | 3 → 0 | — | Dès L1, déplacement au lieu de sélectionner un autre acteur |
| PRSM | 6 → 6 | 28 | Même trace sur les six niveaux |

Les rangs de commande excluent les contrôles. SS10 a réinitialisé une fois au L4, donc sa commande 410 est le geste 411. Le coût des niveaux gagnés est de 806 gestes pour les 19 crédits et 1 549 pour les 31 de référence. Ces coûts portent sur des parcours de longueurs différentes. Les colonnes de cumul du tableau détaillé incluent aussi les essais de niveaux non gagnés.

## Quelle présupposition intervient ?

Une disposition visible peut rendre une relation plausible. Cette ouverture autorise un essai si plusieurs conséquences observables le justifient. La preuve de la relation vient ensuite du retour, et l’effet de l’ouverture sur le choix se mesure séparément par retrait.

Le [collecteur](native.mjs) relève les hypothèses émises par [le générateur des 28 cohérences](../../../../src/sic/expected-coherences.ts) avant l’envoi d’une commande sur la même observation. Il peut voir des candidats abandonnés. Il ne couvre pas les raisonnements historiques qui contournent ce générateur. Le [contrôle](verify.mjs) reconstruit les faits nécessaires à chaque ouverture enregistrée.

Sur les 1 981 commandes enregistrées, six des 28 présuppositions apparaissent à la même observation qu’une commande. C01 apparaît 495 fois, C02 494 fois, C08 21 fois, C09 et C24 une fois chacune, C25 trois fois. Ces occurrences peuvent se recouvrir. Le [détail par cohérence](resultat.json) sépare les observations ouvertes et les commandes. Par exemple C08 est ouverte sur 30 observations, dont 21 ont donné lieu à une commande sur cette même observation.

- Sur SS10 et SS11, aucune ouverture commune au premier écart. Les pilotes composent une destination collective après l’accès. SIC essaie une interaction sur SS10 et prépare le déplacement d’un réflecteur sur SS11.
- Sur SS13, C01 et C02 s’ouvrent au départ. Sur SS15, aucune présupposition commune ne s’ouvre sur tout le parcours. Dans les deux scènes, il manque au départ une comparaison C13 entre des prévisions de mouvement.
- Sur PRSM, les 28 gestes passent par `sic_measure_and_match`. Le lecteur emploie encore la [comparaison historique](../../../../src/sic/expected-coherence.ts). Le relevé de couverture trouve 28 occasions C01. Aucune ouverture du générateur commun n’est enregistrée. Attribuer ces six crédits au nouveau moteur BCA serait prématuré.

Sur SS14, le diagnostic reproduit exactement les 244 premières commandes et leurs sources. Après le retour de la dernière, la sauvegarde de la famille échoue sur `pressureReserve.answer`. Cette propriété et `press` valent `undefined` à côté de deux dépendances ouvertes. La commande 245 figure dans le reçu du pilote uniquement. Le contrôle de persistance doit rester strict.

## Essai à connaissances égales

Le [contrôle hors jeu](rivals.mjs) fournit à C13 et à [Inner Voice](../../../../src/sic/inner-voice-rivals.ts) les prévisions archivées des pilotes. Il emploie ensuite le retour réel de l’essai choisi.

- Sur SS15, quatre essais coûtent chacun deux gestes. Sélectionner l’autre acteur puis aller à droite laisse au pire quatre hypothèses compatibles sur sept, contre cinq pour chaque autre direction. Le mouvement observé en laisse deux, champ individuel et champ collectif. La sélection seule ne suffit pas.
- Sur SS13, la seule expérience proposée oppose inertie et reflet. La projection observée écarte l’inertie. Ce cas vérifie le retour, sans démontrer un arbitrage entre plusieurs commandes.
- L’ordre inversé conserve le choix. Des prévisions identiques ne donnent aucune préférence. Sans commande disponible, C13 reste fermée. Une règle directe qui minimise le nombre maximal de modèles restants fait le même choix avec les mêmes informations.

Aucun niveau supplémentaire n’est acquis par ce calcul hors jeu. Il reste à extraire les prévisions concurrentes à partir de la scène courante dans le moteur et à vérifier leur usage après chaque retour. Les huit crédits manquants de SS13 et SS15 motivent cette priorité. Leurs scènes ont déjà servi au développement.

## Vérification sans rejouer les parties

Les reçus volumineux de M, V, Y et 08D sont locaux. Le dépôt conserve le tableau, les premières preuves, les empreintes et les scripts. Avec ces archives, exécuter depuis la racine du dépôt, sous Node 24.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique/rs08d"
node "$d/verify.mjs" .sic-iv08
node "$d/tables.mjs"
node "$d/rivals.mjs" .sic-iv08
```

Pour une nouvelle campagne indépendante, utiliser une destination vierge avec le moteur figé et les observateurs de cette étape. Passer le code de chaque jeu séparément. Sur SS14, le [diagnostic](diagnose.mjs) sauvegarde l’état de l’essai en erreur et propage l’exception. Les temps et la mémoire dépendent de la machine.

```powershell
$env:RS_PROGRESS = "$destination/$jeu.actions"
node --max-semi-space-size=64 --import "./$d/diagnose.mjs" --import "./$d/native.mjs" "$d/../rs05k3/levels.mjs" $destination active $jeu
```
