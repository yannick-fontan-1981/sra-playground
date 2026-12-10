# SEQN — cadrage de la progression réellement observée

Source relue : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`, run [48487009279](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487009279). Les 46 actions /138 champs ont été lus dans l'ordre. Les 6 niveaux et leurs préfixes sont identiques à F. Le nouveau cadrage décrit ci-dessous attend son propre rejeu ; aucune note nouvelle ni admission blanche n'est revendiquée.

## Lacune vérifiée et correction propre au producteur

À A22, niveau4 action4, Right avance les lignes1/2 et peut faire perdre un symbole à la ligne3. Why donne les lieux, le progrès initial et le plan restant de six commandes. Check admet le retour observé réellement accepté : la ligne3 peut garder son symbole ou revenir à zéro. Pourtant le couple de preuve ne montrait qu'un symbole sur8×9pixels. L'animation native révèle le flash rouge puis la remise à zéro de la ligne3.

À A30, niveau5 action3, Left avance les lignes2/3 et peut effacer la ligne1. Même défaut : la comparaison masque deux des trois lignes. La preuve publique et les deux frames natives confirment le reset.

Le correctif ajoute les rectangles déjà observés des2à4lignes à boardFocus et produit une comparaison acquise les englobant. Il ne change ni texte, ni décision, ni progression, ni contrat de retour. Le chemin de complétion conserve sa preuve native existante.

## Contrôle effectué

16 paires publiques/preuves ont été ouvertes : A1,4,5,8,11,18,21,22,23,27,29,30,31,37,42,46. Toutes les frames des animations A4(8),A22(2),A30(2),A46(7) ont été inspectées. Export run48489912881, job148957994007, artefact16374950458 ; SHA256c8401bf664e77517b64bd34a6217fa30081bbb190fa1bcf57c6abe74146813c1. Aucun contrôle navigateur n'a été exécuté.

Les22moments mécaniques et12variantes sont recensés. Les42Why/Check propres nomment correctement les lignes, les symboles et les quantités ; les éventuels avis favorables attendent le cadrage rejoué. Les46Observed restent orange : nombre de pixels ou simple victoire perdent les lignes avancées, le reset, les lignes préservées et la preuve de remplissage. Les4premiers gestes d'exploration relèvent du producteur commun ; A3/A4 n'expliquent pas pourquoi une autre commande sans essai reste différée.

## Contre-épreuves et prochaine action

Les4tests de formulation sont conservés. Deux contre-épreuves vérifient une scène à trois lignes (progression des deux premières et effacement de la troisième), le repli sans animation, le rejet d'une ligne hors observation et l'absence de mutation des entrées. Tests locaux non exécutés, runtime offline ; seul Actions pourra les créditer.

Lire le run déclenché avec ce commit, vérifier ses46actions contreF et les6préfixes, exporter les comparaisons A5,A8,A21,A22,A23,A29,A30,A31,A42 et la complétionA46. Comparer138textes et46faits par empreinte, puis enregistrer chaque verdict et la note propre au SHA réellement rejoué.
