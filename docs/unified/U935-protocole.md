# U935a · Reproduire le relais sélectionné sur les 40 départs de développement

**R138 en préparation seule. Aucun lancement sur 138.** Le témoin historique U447z et le dernier bilan U680y/z comptent chacun 455/931 niveaux et 62/138 jeux. Les deux mesures des candidats actuels sur ce panel sont inconnues.

[Mandat](GSA-138-protocole.md) · [Dossier initial](U926-R138-2027-01-02.md) · [Candidature issue de U929](U929-resultats.md) · [Exécution limitée](../../scripts/unified/readiness/repeat-opening.mjs) · [Registre des chantiers](U932-suivi.md)

## Critère et limites

F est le relais **proof** de [U929a](https://github.com/yannick-fontan-1981/sra-playground/commit/87b7916dae003b79d8ad9240db3de4ee5cb5b82b). Sur les données de développement, il conserve les deux totaux de H et donne davantage de fins à K que les autres relais complets essayés. La sélection a utilisé ces 40 départs. La répétition éprouve la stabilité des trajectoires et des comptes, sans constituer un échantillon indépendant. L’admissibilité de K+ autonome reste une question distincte. H et K+ ont déjà deux séries appariées dans U926c. Les niveaux partiels et les cinq ruptures de K restent inscrits au dossier.

**Exigences fixées.** Relire le même code de décision et les mêmes entrées autorisées, repartir de chaque première image, comparer les 40 offres initiales, leurs refus explicites et coûts, les premiers gestes repris, l’ensemble des commandes et des retours, les dépenses et les 270 crédits. Tout écart est conservé. Une perte sur l’un des deux axes ou une instabilité de trajectoire non expliquée laisse la candidature en préparation. Aucun choix par résultat et aucun remplacement de parcours.

## Invariants et prix

Un seul travailleur natif. La série C construite peut se poursuivre indépendamment, sans mémoire partagée. Même lecture historique isolée, même cours et même chambre de test scellée. Les quatorze objets Git des points d’entrée, d’isolation, de décision et de consultation sont vérifiés contre le gel de U929a avant le premier appel. Aucun fichier de résultat de U929 ne doit être lu dans l’exécution. Les émetteurs privés sont nouveaux à chaque partie. Un seul état physique, cession irréversible, solde et plafonds inchangés. Compter les annulations, refus, validations et lectures du retour. Une seule partie par départ, hôte séparé du laboratoire C. Toute reprise technique exigerait de conserver les preuves et budgets de l’exécution. Aucun remplacement automatique.

**Proposition de borne à instruire, coût non accepté.** Sur les mêmes 40 développements, prendre comme limite de travail le maximum des deux lectures de H de U926c, soit 1 302,760 secondes CPU additionnant hôte et lecteurs, 1 614 560 Kio par processus lecteur et 523 076 Kio par processus hôte. Cette proposition chiffre le maintien du coût déjà observé sur A+B. Elle ne fournit aucune estimation par extrapolation pour D. Les relevés simultanés et les processus distincts empêchent d’assimiler ces pics au maximum résident de la machine. Les plafonds par tour, par niveau et par départ ne dépendent pas de cette proposition. En cas de dépassement, vérifier la composante concernée et soumettre la limite à Yannick avant toute candidature. Le temps maximal existant de 600 secondes par départ reste actif.

~~~sh
node scripts/unified/readiness/repeat-opening.mjs
~~~

Copie propre du gel et espace de série neuf. Les résultats seront rapprochés hors lecteur de la série initiale. Aucun import de PC, de la nouvelle expérience HK sur les témoins ou du test de ressources U934 dans F.
