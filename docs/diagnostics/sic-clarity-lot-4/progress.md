# SIC clarté — lot 4

## Série prioritaire en cours — 10 décembre 2026
- Dernier checkpoint de producteurs : `318ba8da720b2afec7bdef2ad486280f2f27fc71`. Les corrections complémentaires de preuve et le producteur catalogue sont sauvegardés avec cette demande de rejeu.
- Producteurs : catalogue GRIL, transferts ferroviaires GARE et rotation PIPE. Le choix des commandes est conservé ; la preuve de continuation GARE et la preuve discriminante PIPE sont retenues explicitement.
- Tests demandés : typecheck et neuf fichiers de tests ciblés. Le runner ne lance les replays que si ces portes réussissent.
- Rejeu demandé : GRIL, GARE, PIPE, depuis L1, un worker, en série, plafonds F d'origine. Comparaison de tous les préfixes de niveau et de la trace publique à F.
- Prochaine action exacte : vérifier le run déclenché par `request.json`, corriger tout échec réel, récupérer les 214 comparaisons ordonnées et leurs images, puis juger Why/Check/Observed indépendamment. Aucun blanc et aucune nouvelle note ne sont attribués avant cette revue.
- Infrastructure : la compilation de la base a réussi sur `2efd65948af749320486f0b7b754949a79483b21`, run `48465196732`. Son export d'artefact a échoué par chemin erroné ; ce chemin est corrigé. Ce run n'a exécuté aucun jeu ni test ciblé. Le premier run `48465022933` a été rejeté avant création du job (contexte runner placé au niveau job.env), corrigé ensuite.

## Diagnostic initial — 10 décembre 2026
- Branche : `codex/sic-clarity-lot-4`.
- Base vérifiée : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main, PR #318).
- Source F conservée : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Aucun changement intégré sur main, aucune publication du site, aucune nouvelle campagne complète.
- Jeux prioritaires relus dans les notes F : GRIL (A1, L6 A40, A74), GARE (A1/A56), PIPE (A1/A50/A84). Ces ancrages sont les numéros globaux de la session démarrée au niveau 1.
- Notes historiques inchangées : GRIL 2,1/5 sur 3/74 actions ; GARE 0,9/5 sur 2/56 ; PIPE 1,5/5 sur 3/84. Aucun périmètre nouveau n'est crédité.
- Défauts : GRIL catalogue sans Why/Check composés ; GARE Why/Check absents ; PIPE ordre du choix perdu et Check absent. Observed générique conserve l'orange.
- GRIL L6 A40 : la note F perdait la vérification des autres pièces ; le producteur commun dans la base main inclut déjà les pairs dans Check. L'identification visuelle de la pièce et le lien au catalogue suivant restent à relire dans le parcours actuel. Ne pas imputer sans rejeu le défaut F à main.
- Environnement : clonage local interrompu par saturation puis arrêt de l'exécuteur. Aucune mutation locale utile, aucun test ni rejeu local n'a été exécuté. La continuation utilise les sources GitHub et des jobs ciblés sur cette branche.
- Prochaine action exacte : enregistrer les producteurs propres au catalogue, aux connexions radiales et aux transferts ferroviaires, avec leurs tests ; lancer un rejeu natif de GRIL/GARE/PIPE depuis L1 avec un worker, conserver les reçus/artéfacts et comparer les préfixes à F. Relire intégralement les actions prioritaires dans leur ordre avant toute admission.

## Règles de qualification
Comparer chaque Why, Check et Observed à son propre texte hérité. Une composition non vide ou une victoire ne vaut pas validation. Conserver l'orange si un détail utile disparaît, si une preuve manque ou si un lien causal doit être deviné. Les changements communs (grammaire, rendu, producteurs partagés) seront consignés avec cas et tests proposés pour intégration commune.

## Suite du lot
Après GRIL/GARE/PIPE : AS66, CN04, CRAF, FOGW, GABA, HANO, HPDL, LS19, MIND, PORT, S5I5, SC25, SERI, SKBN, SS02, TICT, WA30, ZIPP, par séries de trois. L'inventaire des notes et preuves existantes conserve leur source et leur périmètre.
