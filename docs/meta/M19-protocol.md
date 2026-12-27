# M19 — Protocole arrêté avant ouverture du niveau 6

M17 acquiert sur les niveaux 1 à 5, quatre départs par jeu. Chaque épisode démarre sans mémoire, puis livre ses preuves publiques. Les répétitions de la même suite de trois empreintes pour le même motif ne comptent qu'une fois. Les coordonnées, les couleurs et les commandes absolues restent locales. Les codes ne servent qu'au juge pour constituer les exclusions.

M18 est un essai de développement au niveau 5 avec les preuves des niveaux 1 à 4. M19 reprend le même comparateur au niveau 6 et exclut systématiquement toutes les preuves du jeu évalué. Contrôle supplémentaire avec séparation stricte en deux groupes, les 25 SS ensemble et HDLE, HDL2 et HDDM ensemble. Cette séparation conventionnelle ne garantit aucune indépendance des mécanismes visuels. Aucune mise à jour entre les essais cibles. Les niveaux 7 et 8 restent en réserve pour ce chantier.

Comparer les 112 départs appariés, chacun limité à dix actions. Référence CriticalEpisode M16, même image et première commande. Compter les localisations correctes, fausses, absentes, les actions, les cas auparavant corrects perdus, les tests transférés, les succès visuels sans correspondance réelle et les révisions. Le juge privé vérifie l'origine, le déplacement et le retour de chaque test. Le score principal reste celui de M16 sur les attributions finales après retraits. Quatre commandes sur le même départ ne sont pas quatre jeux indépendants.

Un résultat positif de localisation exige plus de cas corrects sans augmentation du nombre d'erreurs. Rapporter aussi toute régression individuelle. Le temps de calcul sera mesuré séparément. Aucun point pour les règles chargées sans effet. Tests de substitution, retrait, redémarrage, contradiction et changement d'échelle dans tests/meta/method-memory.test.mjs. Le contrôle dans le contrôleur réel réutilisera des preuves acquises par celui-ci. Aucun résultat de campagne complète n'est déduit de ces expériences.

Commande après gel du commit, avec Node 24

~~~sh
node scripts/meta/method-trials.mjs --compare --held
~~~
