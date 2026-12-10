# DNOI — revue du producteur partagé actif sur b2094b93

Source native `b2094b937aa7d163b4b596fdf704271511840e4f`, run `48477801292`, artefact `16369423354`. Six niveaux, 59 actions, trace et préfixes identiques à F. Aucun raccord du candidat isolé dans ce rejeu.

Les 59 triplets F avaient été relus dans l'ordre avant ce rejeu. Les 59 Why, les 59 Check absents et les 177 textes hérités sont exactement identiques dans le reçu natif. Les alternatives Observed natives ont été relues ; elles perdent toutes la correction locale ou la conservation du motif. Treize paires d'images ont été inspectées : A1, A3, A4, A9, A10, A17, A18, A29, A30, A42, A47, A48 et A59. Aucun navigateur Playground n'est déclaré vérifié.

**Note : 1,6/5 sur ce périmètre complet** : clarté 1,5 ; fidélité 3,0 ; continuité 1,5 ; preuves 2,0 ; couverture 0,0 (0/35 moments, car le Check composé manque partout). Les 177 champs conservent l'héritage orange. [Revue détaillée](dnoi-field-review-b2094b93.json.gz).

## Lacunes et intégration commune

À L1 locale 1/globale A1, l'héritage nomme les deux cellules comparées ; le Why actif les remplace par « selected cell » et « corresponding cell », avec « models agree the red color ». Le cadre de preuve ne montre que la cellule cliquée. Le candidat isolé nomme la cellule, sa couleur attendue et son témoin, puis un Check séparé du changement sur place.

À L5 locale 13/globale A42, les antécédents vert→rouge comprennent aussi un antécédent vert→bleu. À L6 locale 12/globale A59, les antécédents bleu→cyan comprennent aussi bleu→rouge. Le vrai producteur groupe par **couleur initiale**, exige au moins deux sites indépendants et au moins un retour donnant la cible actuelle. Le candidat/test respecte cette portée et ne prétend pas que tous les antécédents ont donné la même cible.

Le module partagé sert aussi SYME et TRIA : le lot livre uniquement le candidat et les sept tests décrits dans [dnoi-common-candidate.md](dnoi-common-candidate.md). Ils passent aussi dans la CI de 5eeb12da. Ils sont exclus de la note native tant que le raccord commun et le rejeu correspondant ne sont pas validés.
