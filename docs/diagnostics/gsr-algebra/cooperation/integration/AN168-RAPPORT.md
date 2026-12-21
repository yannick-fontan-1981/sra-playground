# AN145–168 · Ce que la curiosité a réellement changé

[Code évalué](https://github.com/yannick-fontan-1981/sra-playground/commit/04da8473f37c421b714cbcf124a1d82cea9b07b9) · [Campagne corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50822870465) · [Méthode des 24 lots](AN168-LOTS.md) · [Jeux](AN168b-games.csv) · [Niveaux](AN168b-levels.csv) · [Cohérences](AN168b-coherences.csv) · [Capacités](AN168b-capabilities.csv) · [Questions par jeu](AN168b-meaning.csv)

**144 sur 923, deux gains autonomes sans perte.** La répétition conditionnelle d'un contact est décisive sur ces deux parcours. L'analogie inter-jeux a changé des choix de sondes, sans gain de niveau. Les deux progrès sont concentrés dans une même famille. Les deux niveaux étaient déjà résolus dans la référence historique mixte I16b.

## Comparaison depuis L1

|Version|Crédits|Niveaux tentés|Gestes|Décisions SIC|
|---|---:|---:|---:|---:|
|AN144 rejoué|142|264|8 487|0|
|Investigations et compositions, nouveau transfert observé|144|266|8 612|0|
|Même moteur, nouveau transfert actif|144|266|8 612|0|

Les 137 jeux sont présents dans chaque bras. Graines, familles exclues, budgets et plafonds vérifiés. Les trajectoires AN144 ont été reproduites. Les 264 départs de niveau communs sont identiques. 46 jeux avec au moins un crédit, 15 entièrement terminés, 122 arrêts et 657 niveaux non atteints. 779 niveaux restent à gagner. Les lectures publiques de Logos et les briques communes de SIC sont réutilisées. Aucune solution du joueur SIC n'est consultée pour décider.

### Contrôle du mécanisme sur deux parcours

|Niveau|AN144|AN168b|Première proposition de retour|Premier geste différent sans retour|
|---|---|---|---:|---:|
|LS19 L2|Arrêt après 38|Gagné en 31|20|21|
|LS20 L2|Arrêt après 54|Gagné en 47|24|25|

Sur LS19 L2, le moteur atteint une première marque au geste 14, modifie un affichage au geste 19, revient aux gestes 21, 23 et 25, puis obtient le crédit au geste 31. Sur LS20 L2, il enchaîne les contacts aux gestes 20 et 23, revient aux gestes 25 et 27, atteint une autre marque au geste 42 et gagne au geste 47. Les deux jeux s'arrêtent ensuite à L3.

Un [contrôle local séparé](AN168b-return-control.json) retire uniquement la possibilité de revenir après un changement d'affichage encore incompatible avec la cible. Les deux L1 restent gagnés et les deux L2 échouent. Le premier geste pour quitter la station est commun aux deux plans. Les empreintes de tous les retours précédant la divergence réelle sont identiques. Cela isole l'effet de ce mécanisme sur ces parcours, sans établir que chaque détour était indispensable ni exclure d'autres solutions.

### Régression trouvée et corrigée

La [première campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50821912075), SHA `d5658e0bbda31c23cfc3ba9992832bbd29214068`, avait gagné les deux L2 et perdu UPST L1 dans les deux variantes, soit 143. Dès le deuxième geste, une sonde de nouveauté sans relation établie remplaçait une comparaison fondée sur des observations. Le garde partagé réserve ces sondes à l'exploration sans comparaison disponible. UPST L1 est de nouveau gagné en 24 gestes contre 23 avec AN144. EVAS L2 passe de 27 à 64 gestes. TICT L1 conserve 5 gestes sur un autre parcours. Le coût du raisonnement et les détours restent à surveiller, même sans perte de niveau.

## Présomption de sens

Le moteur pose une question sur chaque composante publique encore inexpliquée, y compris en l'absence de clic possible. La première hypothèse mesurable est la persistance de son masque après l'action. Une région modifiée peut remonter dans la liste. Si une commande est disponible, il peut comparer deux régions et étudier leur réponse. Une marque inchangée reste potentiellement contextuelle ou décorative.

- Les 8 612 décisions, réparties sur les 137 jeux, ont toutes des questions ouvertes. Les 756 295 observations de composantes à expliquer incluent les répétitions. 702 494 masques restent stables, 38 974 varient. Les 14 827 autres se situent sur un crédit terminal et ne sont pas comparés à l'image suivante.
- 4 694 commandes choisies portent sur un site interrogé, dans 95 jeux. Parmi elles, 891 réactions locales, 659 modifications ailleurs, 3 074 absences de réaction et 70 crédits. Une compatibilité avec le geste n'établit pas la raison de son choix.
- Le sélecteur de rôle a lui-même proposé le geste retenu **52 fois dans 24 jeux**. Les autres gestes proviennent d'autres procédures. Les trajectoires d'au moins trois étapes restent concentrées sur deux jeux. La présomption est systématique, l'expérimentation active est encore sélective.

## Analogie et attribution

Le registre figé de 713 agrégats provient des épisodes AN144 hors crédit terminal. La famille du jeu courant est retirée avant toute projection. Le vérificateur recalcule les votes depuis les seuls donneurs admissibles. Le mécanisme antérieur d'analogie reste identique dans les trois bras. Seul le poids des nouveaux votes différencie le bras local du bras actif.

|Mesure sur les mêmes 3 484 retours non terminaux avec prévision tranchée|Prévisions correctes|
|---|---:|
|Toujours prédire un changement|2 662 (76,4 %)|
|Nouvelle projection inter-jeux|2 898 (83,2 %)|
|Répéter le dernier effet, changement au premier geste|2 910 (83,5 %)|

Les prévisions portent sur une différence d'image. Elles ne mesurent pas la progression vers le but. Sur 40 classements avec votes dans 21 jeux, quatre décisions changent effectivement. Les [quatre premières divergences](AN168b-pairs.json) concernent GARE L1, GLOB L1, CAVA L2 et RECR L1. Toutes concernent C20. Aucune différence de réaction immédiate binaire, de réaction locale ni de victoire sur les préfixes comparables. Ce transfert est limité aux sondes de rôle et comparaisons. L'analogie ne classe pas encore les longues chaînes de stations. Il serait prématuré d'augmenter son poids.

## 28 cohérences et 443 capacités

28 règles déclenchées, dont 26 associées à un geste exécuté et 25 avec au moins un verdict direct exploitable. C18 a été examinée sur trois instanciations en deux commandes sur SK48, toutes indéterminées. C12 et C25 restent passives avec 54 et 42 observations tranchées. Sur 28 718 instanciations liées à une commande choisie, 12 418 appuis, 5 968 objections et 10 332 résultats inconnus. Plusieurs vérifications sont indirectes.

[55 capacités appelées](AN168b-impact.json) contre 48. 41 sur le chemin de décision, 3 en prévision et 11 au retour. 55 autres signatures compatibles et 333 sans appel ni compatibilité constatée. Les 388 capacités sans invocation ne sont pas comptées comme actives. L'ancienne instrumentation par fonction voit toujours 8 modules sur 57.

|Nouveaux appels|Nombre|Objet|
|---|---:|---|
|A04|4 694|Usage du site dans le contexte|
|C05|4 624|Retour d'une instance pointée|
|E01 et E02|72 chacun|Jointure des contrôles et filtrage des candidats|
|I07|5|Ordre des deux gestes d'une boucle|
|K02|3 484|Prévision incompatible avec le retour|
|M02|321|Différence de réaction entre deux sites dans le même état|

## Vérification et reprise

Les deux campagnes totalisent 144 lots de jeu, 636 s murales entre le début de la première et la fin de la seconde, 9 734 s cumulées et un pic de 20 lots simultanés. [Première campagne](AN168-actions.json) en 317 s et [campagne finale](AN168b-actions.json) en 337 s, dont 4 841 s cumulées pour la dernière. Contrôles locaux séparés, 117 tests, TypeScript, continuité historique sur 35 journaux, 1 222 commandes revérifiées sur les trois bras de LS19, LS20, UPST, SK48, EVAS et GARE. Aucune publication du site ni fusion sur main.

Depuis la racine avec Node 24 et PowerShell, les commandes suivantes reconstruisent les résultats et l'inventaire. Les archives restent disponibles après expiration des artefacts GitHub.

```powershell
$lab='docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an168.test.mjs" "$lab/an144.test.mjs"
node "$lab/an96-verify.mjs" AN168
node "$lab/an96-verify.mjs" AN168b
node "$lab/an96-view.mjs" AN168b.html AN168b
```

Le contrôle sans répétition est archivé séparément dans `AN168b-without-return.br`. Il utilise le même pilote actif et le préchargement de diagnostic `an168-without-return.mjs` avec `AN168_RETURN_CONTROL=1`. Aucun retrait de mécanisme dans la campagne principale.

**Reprise proposée.** Travailler sur feat/gsa-world-models, conserver les changements tiers, relire AGENTS.md et ce bilan. AN169–174, apprendre à prédire une modification fonctionnelle plutôt qu'un simple changement d'image, en gardant le témoin de persistance. AN175–180, transférer des chaînes de rôles à plusieurs étapes entre familles exclues et mesurer les conditions d'échec. AN181–186, traiter les contrôles manquants et les objets ambigus de C12, C18 et C25. AN187–192, comparer AN168b, modèle local et modèle transféré sur les 137 jeux, vérifier les coûts, les crédits et les appels réels. Aucun mécanisme spécifique à un jeu et aucune décision SIC.
