# CGWL — revue complète de c410d7e4

Source : `c410d7e48445083be6e8b3c3903ab8e19637667c`, run `48476486819`, artefact `16368138820`. Six niveaux et 167 actions, identiques à F par trace et par préfixe. Les 501 champs ont été relus chronologiquement ; 14 paires d'images ont été inspectées : A1, A15, A31, A64, A76, A77, A93, A94, A105, A106, A113, A125, A155 et A167. La revue des tableaux de preuve ne vaut pas contrôle de l'interface dans un navigateur.

**Note : 3,1/5 sur c410**. Clarté 2,5 ; fidélité 3,0 ; continuité 2,5 ; preuves 3,0 ; couverture 4,6 (62/68 moments, dont 52 mécaniques). Quinze Check manquent au premier niveau. Propositions favorables : Why 88/167, Check 143/167, Observed 0/167. Chaque motif et ancrage est conservé dans [cgwl-field-review-c410d7e4.json.gz](cgwl-field-review-c410d7e4.json.gz). Le registre d'admission reste inchangé.

## Décisions à ouvrir

- L2, locale 16, globale A31 : la dernière libération annonce la fin des deux livraisons ; elle ne promet plus une traversée supplémentaire.
- L5, locales 12→13, globales A76→77 : un retour remet le plateau au départ, puis la route change. Observed doit garder l'hypothèse de la paire et sa portée ; un simple nombre de pixels est insuffisant.
- L5, locales 29→30, globales A93→94 : deuxième révision, avec deux contraintes de séparation.
- L5, locales 41→42, globales A105→106 : libérer le gris foncé permet de prendre le gris clair ; traverser vide laisserait cette paire ensemble.
- L5, locale 49, globale A113, puis L6 locale 30, globale A155 : le gris clair est reposé au départ pour libérer le transporteur avant le vert.
- L5 locale 61, globale A125 et L6 locale 42, globale A167 : dernière libération, trois récepteurs complets visibles dans la même trame.

## Corrections propres après cette revue

À A57→58, le gris foncé a traversé, mais son point de portage est encore à distance du récepteur. Le texte c410 affirme qu'il l'a déjà atteint. Le composeur propre distingue maintenant la **rive de réception atteinte** du **placement dans le récepteur attendu après la libération**. Le Check de traversée ne promet plus une apparition près d'un cadre éloigné. Le contre-exemple utilise un portage et un récepteur à des hauteurs différentes.

La phrase « within 20 pixels » ne disait pas de quels objets la distance était mesurée. La correction situe les deux objets dans le carré visible du transporteur, avec les trois positions. Les faits retiennent le rayon et les limites exactes du carré calculés à partir des valeurs utilisées par le plan. Un test déplace le transporteur hors de portée et exige la disparition de cette justification.

Les couleurs identifient déjà les récepteurs ; le composeur évite « light gray matching receiver ». Les prises conflictuelles ne répètent plus une deuxième fois la même séparation. Douze tests passent, typage ciblé sans erreur. Aucun choix, état de recherche ou budget n'est modifié. La note c410 ne crédite pas ces changements avant leur rejeu.

## Demandes pour l'intégration commune

1. Coordonnées : le composeur commun de portage utilise des points zéro-base alors que les Check propres présentent les positions une-base. Cas A16, A20, A23, A33, A50 ; vérifier la conversion au bord de l'écran et l'identité d'un objet déjà porté.
2. Référence de preuve : le rendu remplace parfois le nom de la paire projetée par « Action 76 ». À A77/A94, garder ensemble le contenu du fait et le lien au retour antérieur. Tester deux paires et deux resets distincts.
3. Observed : conserver déplacement réel, portage, dépôt, objets préservés, et reset hypothétique. Le dernier compteur de niveau ne remplace pas la configuration visible.
4. Les clauses de portage du premier niveau ont besoin d'un Check séparé et d'un objet situé à sa position actuelle. Tester prise A10, absence de déplacement A11/A13, passage A14 et livraison A15.

Ces cas ne sont pas blanchis sur la base de leur seule réussite.
