# BCA-02c · Hypothèses fixées avant le code

12 décembre 2026. [Mandat](../BCA-02b/PROMPT-BCA-02c.md). Développement hors ligne. Pas de session autonome nouvelle sur les jeux, de modification de SIC, de campagne, de fusion ni de publication. Les expériences se limitent à des archives, à des branches de préfixes imposés sur des copies et à des montages contrôlés.

## Point de départ vérifié

Branche `experiment/sic-bca-02c-suffisance-20261212` créée à `fdc25ec6f96c3d9a4b3fbbe34c8172148b4c0081`. Après `e7136d2d8676ad6e7de6d8362d97fe039b29b40b`, un commit documentaire de trois fichiers. BCA-02 à `e5333fd2d06c0948c789a1431dfbe174c89083ae`, moteur à `e2b163365c6dbd3c8e41c51d9d56ef4502ce8864`, main à `0831c47de2efed3467355569a24bf52a3ac141e9`. Vérification par comparaison distante complète depuis le moteur, 16 commits, uniquement le dossier sic-bca-experiment. Le répertoire local de reproduction contient les fichiers nécessaires, contrôlés par empreinte Git.

Contrôles [02](../BCA-02/README.md#provenance-et-reproduction) et [02b](../BCA-02b/README.md#reproduire) sous Node 24.24.0. Sceau, 90 112 transitions, quatre archives et 220 retours, planche identique, vérificateur 02b complet, résumé historique 29 × 3 et quatre altérations, neuf tests réussis. Pour les plus lourds, exécution séquentielle avec `NODE_OPTIONS="--max-old-space-size=384 --max-semi-space-size=4"` après interruptions mémoire. Aucun contrôle du site courant.

1. [Prismes](../BCA-02b/prefixes.json). À A6 et A20, quatre essais à gain égal. Le premier est une **lecture** en (15,14). Aucun pixel final modifié, aucun crédit. Lors du geste précédent effectué ailleurs, trois pixels viennent de changer dans le panneau proposé. Tester l’hypothèse d’un affichage sans en faire une exclusion certaine.
2. [Marques](../BCA-02b/revisions.json). Quatre barres encadrées satisfont l’attribution locale. Aucune ne correspond à une proposition. L’autre sujet est demandé.
3. [Abstentions](../BCA-02b/revisions.json). Quatre mesures réelles non demandées sont absentes de la banque. Même profil de correspondances [0,1]. Quatre refus, malgré une correspondance unique en (48,40) pour le sujet demandé.

## Prédictions et premiers démentis

| Hypothèse | Observation qui la met en défaut | Faits à conserver |
| --- | --- | --- |
| O. Toute valeur doit être connue pour ouvrir. | Une ouverture après une seule lecture, ou après deux visites dont une sans valeur lisible. Contrôler aussi la tentative d’ouverture bloquée et la relecture stérile. | Visites, liaisons attestées, faits acquis, commande d’ouverture et état de la demande séparés. |
| R. Une fois les choix opérants, le seul fait demandé suffit sous la convention de reproduction directe. | Valeur valide du sujet demandé et correspondance unique, mais rejet sous cette convention. Une règle d’exclusion, une banque passive ou un faux échantillon attaquent les prémisses. | Mesure, autre source et observation de la banque. Revoir le rôle du motif, le point ou la convention selon le retour. |
| M. Un témoin de progression peut prendre l’apparence d’une valeur. | Pour un motif précis, une intervention sur la valeur à progression fixe qui fait changer le motif réfute la progression seule. Réciproquement, changer la progression à valeur fixe attaque la valeur seule. Une paire indiscernable suffit à réfuter tout critère visuel universel sur son préfixe. | La confirmation du sujet subsiste même quand la valeur n’est plus soutenue. |
| C. Un panneau modifié par une commande extérieure pourrait être un affichage passif. | Au même préfixe visible, un clic sur ce panneau peut aussi produire une lecture. | Conserver la proposition brute, l’indice de changement et le premier essai. À l’échéance immédiate, suspendre localement un point sans effet et contrôler le choix suivant. |

## Comparaisons prévues

Sur une même vue et le même passé, conserver le calcul BCA-02b strict, ne requérir que la preuve du sujet demandé, retirer seulement cette preuve, seulement le tiers ou la comparaison. Ne jamais combler une provenance manquante avec un fait de même valeur. Faire varier la demande avant/après, l’ouverture précoce/tardive, l’ordre, la disposition, les égalités, l’absence du tiers dans les choix, les contradictions et les marques. Tester notamment une marque demandée présente parmi les réponses et deux sens incompatibles d’une même demande. Distinguer un conflit de valeur d’une liaison démentie et d’une lecture indéterminée.

Le conseil précède l’envoi. L’attente portant sur le geste envoyé précède son retour. Le calculateur reçoit uniquement vues et points observés. Ni coordonnées fixes, ni teinte absolue, ni cardinalité spécifique, ni rang, identifiant, rôle fourni ou étiquette du correcteur. Comparer les prévisions complètes pour les histoires publiques identiques. Conserver les témoins négatifs. Pour un essai, mesurer le coût, l’information et la prochaine proposition. Pour une réponse, compter séparément exactitude, provenance valide, abstention utile, abstention coûteuse, erreur irréversible. Compter aussi le refus dont le clic aurait été heureux sans preuve. Séparer les conventions stipulées des retours du jeu sur copie. Sur Prismes garder distincts séparation, rappel, mesure et résultat. Aucune extrapolation à un gain de parcours ou au transfert aveugle.
