# Candidate E — clarté humaine avant admission en blanc

Branche de travail : `codex/sic-choice-rationale-109`.
Point de reprise du 9 décembre 2026, après le gel D `65c352d3896eb186731cb1045c5e005e05712480`.
Périmètre inchangé : **109 jeux / 708 niveaux**, SS10 L1–L5 en témoin supplémentaire.

## État de D

Run [48361543632](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48361543632). Les 26 lots de la première tentative sont acquis et vérifiés ; la **continuité SIC est réussie**. Le rapport final conserve **707 niveaux terminés** et échoue sur ESCT incomplet ; ses 109 reçus sont intègres. `candidate-d-first-report-summary.json` conserve les compteurs et les verrous ouverts.

**KA59 est rétabli : sept niveaux, 311 actions et tous les préfixes identiques à la référence.** Le premier arrêt était la sérialisation d'une valeur `undefined` dans la justification d'une commande déjà sélectionnée, avant la première commande du niveau 6. Le correctif ne change ni la recherche ni les commandes.

ESCT s'arrête au niveau 6 après 117 actions. `esct-d-timeout-diagnosis.md` compare les 117 commandes et états identiques à C, les cinq jeux ralentis du même lot, et une paire propre C/D dans le même environnement. Cette paire termine les six niveaux et 118 actions de chaque côté, budgets inchangés et tous les préfixes identiques ; durée totale D +0,75 %, niveau 6 D 14 611 ms contre C 15 151 ms actifs sous 18 000 ms. Le ralentissement distant n'est pas attribué à un CPU précis faute de mesure. Aucun changement moteur ou hausse de budget n'est justifié.

### Reprise ciblée : défaut du lanceur identifié

Le job du seul lot 26 a été relancé sur D. La tentative 2, job `148551981740`, a échoué **avant tout rejeu** : elle cherchait `choice-rationale-inventory-65c352d3896eb186731cb1045c5e005e05712480-attempt-2`, alors que le manifeste initial n'a pas été recréé. Les autres lots et la continuité n'ont pas été rejoués. Cette tentative ne donne aucun résultat supplémentaire sur ESCT.

Le lanceur E acquiert désormais le dernier manifeste disponible pour le même SHA et une tentative antérieure ou égale, vérifie le SHA256 de l'archive et le SHA de source interne, puis conserve le reçu d'acquisition. Le test reproduit une reprise de tentative 2 avec le manifeste de tentative 1 sans télécharger les lots déjà terminés. Les échecs initiaux restent archivés. Il n'y aura pas de nouvelle campagne D complète ; le prochain gel E couvrira ESCT et les modifications réunies.

## Exigence éditoriale

La phrase dynamique doit améliorer la compréhension pour un humain : pourquoi ce choix, quel objet et quel lieu, quel mécanisme, à quel moment et quel effet sur la suite. Les hypothèses restent conditionnelles et les conséquences provisoirement défavorables doivent être expliquées. La preuve détaillée vérifie un texte déjà compréhensible.

Le compilateur exige une comparaison réellement relue **par canal**, liée à la source et à l'action, à la forme de clause et à la phrase exacte du reçu natif. Voir `human-clarity-qualification.md`. Une revue sémantique historique seule ne constitue plus une admission éditoriale actuelle. Les rapports C/D et le témoin de registre D restent inchangés ; les nouvelles propositions sont encore en attente, avec héritage orange disponible. Le registre de développement vide à ce point est une mise en attente explicite, pas une déclaration de migration réussie ni une modification du site.

## Lots intégrés au développement E

- **FT09** : reçu d'induction produit avant la première commande et transmis entre niveaux ; repères spatiaux plus clairs ; explication des cellules temporairement dégradées et du clic déjà prévu qui les répare ; lien réel à l'action 63 depuis 64. Les 75 sélections, prémisses, retours et faits initiaux concordent dans le rejeu du producteur. Comparaison héritée/D/E de neuf cas décisifs dans `ft09-clarity-e-comparison.md`. Restent le gel, le rejeu natif complet et les attestations éditoriales par variante et canal.
- **Acteurs** : attentes attachées au véritable contrat natif, raison inchangée. 279 actions natives ciblées et 154 opérations du critère concordent avec C ; potentiel 902/903 attentes sur C, avec un essai indécis laissé ouvert. Plateformes et transport demandent encore leurs propres revues. Voir `actor-route-expectations.md`.
- **Portée et groupes** : 141 raisons auparavant absentes dans DICO/LP85, six critères. Les sélections natives sont identiques et les contre-épreuves varient densité, reçu acquis, hypothèse et géométrie. Voir `candidate-e-scope-source-review.md`. Le correctif `candidate-e-scope-dense-review.md` rend maintenant le but général explicite et présente la densité comme ordre exploratoire, sans lui prêter un effet déjà prouvé ; huit tests passent, aucune admission blanche.
- **SPOR** : 103 raisons absentes reconstituées depuis les 121 actions publiques chronologiques, six critères et 16 combinaisons de priorité et départage. Les choix natifs sont identiques ; preuves antérieures d'effet, d'orientation de la sortie et d'utilisation du lot. Huit contre-épreuves passent. Voir `candidate-e-compartment-source-review.md`. Le correctif `candidate-e-compartment-clarity-review.md` conserve aussi le but du lot après une livraison et explique les 13 observations simultanées plus loin vers la sortie. Dix tests passent. Le résultat structuré générique reste insuffisamment clair dans plusieurs cas : il ne sera pas admis au seul motif qu’il existe. Rejeu natif complet et qualification restent à faire.
- **Cargo** : 445 attentes, dont 441 opérations connues et quatre hypothèses. Le retour contradictoire de l'action 356 est conservé comme tel. Les 47 actions natives du premier niveau concordent avec C. La provenance propre à chaque opération est désormais conservée au moment de son acquisition : 441 reçus liés, quatre hypothèses et zéro liaison absente sur le rejeu ciblé complet de six niveaux / 447 actions, identique à C. Les 29 tests passent. Voir `cargo-operation-provenance.md`. Cette preuve locale sur source modifiée attend la confirmation sur le gel E.
- **Récupérations** : les cinq causes sont recomposées depuis leurs faits réels. Le texte explique le dernier blocage, le niveau remis à son état initial, l'indisponibilité d'Undo et les connaissances conservées. Le coût de la route de soutien distingue 70 déplacements et huit clics de sélection. `candidate-e-recovery-proposal.json` conserve l'héritage exact et sa provenance, les propositions, attentes et retours séparés. Ce sont des propositions sur les faits historiques, pas de nouveaux reçus natifs E.
- **Identité de source** : le prochain rejeu distingue `checkoutDirty` (sorties générées incluses) et `sourceDirty` (empreinte mesurée différente des blobs Git figés), sous schéma explicite v2. Les drapeaux historiques D ne sont pas réécrits. Le helper est inclus dans l'instrumentation déclarée.

## Contrôles et prochaine étape

81 contrôles ciblés réunis passent, puis les huit cas SPOR ; TypeScript passe. Les contrôles supplémentaires de reprise du manifeste et de causalité de récupération passent, ainsi que les sept tests de qualification et de liaison éditoriale exacte. Ce sont des contrôles ciblés, **pas la continuité E ni une campagne E**.

Les derniers correctifs FT09 expliquent le nombre de motifs comparés et identifient le plan complet établi auparavant, sans inventer un nombre de clics restants. Voir `ft09-clarity-e-final-wording.md`. La source E est maintenant prête à figer. La modification de `campaign-request.json` lance sa campagne complète et sa continuité sur GitHub Actions. Un checkout E propre sert en parallèle aux lectures natives ciblées, avec les mêmes budgets d'origine. Chaque admission doit pointer vers ses faits, contre-épreuves et retours effectivement obtenus. Les 244 raisons ciblées de portée et SPOR représentent un potentiel sur C, pas un nouveau compteur certifié de migration.

Le site existant n'est pas encore republié. D a été contrôlée dans la prévisualisation gérée sur 4173 ; le port 4562 a retourné `ERR_CONNECTION_REFUSED` et demeure non validé. Les 109 notes C restent historiques et provisoires, séparées du taux de migration ; toute note E devra préciser la part réellement revue.

## Gel et séparation des travaux suivants

Le commit qui porte cette demande est le SHA E immuable ; le run et les résultats seront ajoutés au point de reprise après confirmation distante. Les comparaisons et notes ne prétendent pas encore qualifier cette source. `candidate-e-explainability.md` conserve les 109 notes C et une colonne E explicitement vide jusqu’aux premières lectures natives. Les futurs changements de producteurs (notamment les résultats de compartiments et les détails des récupérations) seront développés à part et ne modifieront pas ce gel.

## Point de reprise après gel — 9 décembre 2026

**E figée : `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`.** Run [48378843208](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48378843208), démarré après vérification de la tête distante. L'inventaire valide 109 jeux / 708 niveaux, 26 lots et les budgets d'origine ; SS10 L1–L5 reste supplémentaire. La continuité et les lots sont encore en cours au présent point de reprise : aucun résultat final E n'est annoncé.

Les contrôles locaux complémentaires sur cette source propre terminent **FT09 : six niveaux / 75 actions (4, 7, 14, 16, 21, 13)** et **SPOR : six niveaux / 121 actions (14, 14, 17, 17, 29, 30)**. Toutes les commandes, observations publiques et empreintes de niveau concordent avec les témoins historiques. Ils ne remplacent pas le rapport de la campagne distante.

La lecture des 225 phrases FT09 propose **68 Why acceptables, 75 Check acceptables et 69 Observed acceptables**, avant compilation des gardes et vérification d'affichage. Sept Why restent orange : 5, 12, 13, 26, 27, 28, 29. Cinq omettent de limiter le départage spatial aux candidats ayant le plus de motifs ; trois masquent des contraintes utiles (12 relève des deux défauts). Les six Observed de fin de niveau (4, 11, 25, 41, 62, 75) sont trop brefs : ils conservent la victoire mais perdent la vérification des modifications et de la préservation annoncées. Voir les deux fichiers `ft09-e-qualification-review-notes` et `ft09-e-root-review-notes` (JSON et Markdown). Aucun compteur d'admission blanche ne découle automatiquement de ces recommandations.

Le contrôle postérieur au gel confirme aussi les 75 captures avant commande : phase autorisée mais non exécutée, compteur égal à action−1, commande sélectionnée au bon index, garde valide et recapture exacte du certificat natif. Le lecteur conserve sa propre empreinte ; il ne modifie pas les reçus E.

### Qualification indépendante des trois canaux

Le compilateur et l'affichage ont été corrigés après le gel pour accepter un Check ou un Observed relu même si le Why associé reste orange. Les contrôles communs restent obligatoires : source, action native figée, preuve retenue, garde factuel et forme de clause. Chaque canal conserve sa propre comparaison éditoriale et sa propre empreinte. Un canal positif ne qualifie jamais son voisin. Treize tests ciblés passent, dont le cas Why refusé / Check et Observed admis, les preuves absentes, les faits contradictoires et les clauses modifiées. Ce changement d'admission ne modifie aucune phrase ni décision du gel E.

Les corrections suivantes (F) sont isolées : départage et contraintes FT09 ; résultats physiques SPOR ; détails des récupérations. Pour SS08, le reçu permet déjà de nommer le déplacement du réflecteur et les deux lois de passages contraires. Pour SS09, le repère antérieur des réflecteurs a été acquis au cours du niveau, et ne sera pas présenté comme l'état initial. Ces travaux ne changent ni les compteurs ni la source E.

ETA provisoire à ce point : campagne E 45–60 minutes après lancement ; KA59 corrigé et validé par D ; qualification complète toujours estimée à 12–24 heures effectives, à réévaluer à mesure des défauts de clarté constatés. Le site et le port 4562 attendent encore la livraison vérifiée.

## Admission FT09 postérieure au gel

Les recommandations ont été compilées et vérifiées sur les 225 textes natifs : **68 raisons, 75 attentes et 69 résultats admis**, avec **7 raisons et 6 résultats hérités orange**, zéro absence d'affichage dans FT09. Les 75 gardes exacts ne contiennent pas de liste de coordonnées, de jeux ou de numéros de commande autorisés. Voir `ft09-e-editorial-review.md`, le catalogue `review-ft09.json`, les comparaisons `ft09-e-editorial-comparisons.json` et leur preuve native compressée. Les 225 rendus concordent exactement avec les jugements, et les variantes refusées ne récupèrent pas l'admission d'une variante voisine. Le registre D est archivé dans `review-ft09-candidate-d.json`.

Le panneau de qualité présente la note native E lorsqu'elle existe (FT09 et SPOR), conserve la note C avec son périmètre antérieur, et précise l'absence de revue E pour les 107 autres jeux. Les compteurs du gel E restent historiques ; l'admission postérieure n'est pas réinjectée dans les reçus distants. La prochaine vérification de l'interface doit contrôler les trois couleurs par canal et la preuve FT09 à63/64.


## Reprise du 9 décembre — reçus E vérifiés

Tête distante contrôlée : `b51f73e1d38c7c2bbb68b8830cf3c79cd24c8ea7`. Aucun nouveau rejeu global lancé. Les 27 archives disponibles du run E `48378843208`, 130 membres et 109 reçus ont été vérifiés : **109 jeux / 708 niveaux terminés, 19 768 actions et cinq récupérations**. KA59 termine 7 niveaux / 311 actions ; ESCT 6 niveaux / 118 actions, son dernier niveau en 15 667 ms actifs sous 18 000 ms. Les 708 préfixes et 109 traces publiques correspondent à la référence `0fd59fb4`. Le contrôle de continuité et le rapport final E restent en attente au moment de cette sauvegarde. Détails et limites : `candidate-e-campaign-audit.md` et `.json.gz`.

Le gel E contient 19 031 raisons composées et 737 absences de raison composée réparties dans 16 jeux. Ces nombres ne sont ni des admissions en blanc ni des notes de qualité. Le registre E gelé était vide ; l'admission FT09 postérieure reste distincte. Les notes FT09 4,0/5 et SPOR 2,9/5 restent liées à leurs rejeux natifs locaux E et les 107 autres jeux gardent leurs notes C historiques.

Les corrections suivantes sont développées dans des checkouts isolés : raisons FT09 5/12/13/26/27/28/29 et retours physiques des six fins de niveau ; 18 attentes SPOR absentes et résultats matériels, notamment 23/84/96/98/106/111/119. Le chemin commun de fin de niveau doit conserver l'image gagnante au lieu de remplacer toute observation par le score. Les empreintes des producteurs changés devront recevoir une nouvelle revue sur source figée : aucune ancienne admission n'est transférée automatiquement.

ETA de travail : première livraison FT09/SPOR vérifiée estimée à 1–2 heures à partir de cette reprise ; couverture éditoriale complète des 109 jeux toujours estimée à 12–24 heures effectives, à réévaluer sur le corpus E. La qualification reste l'objectif ; une réussite 708/708 ne ferme pas les lacunes d'explication.

## Verdict final E vérifié — 9 décembre, 19:54 UTC

Le run `48378843208` est terminé. Les **109 jeux / 708 niveaux**, leurs budgets et leurs 19 768 commandes sont confirmés par le rapport officiel ; aucun parcours changé ou incomparable, aucun défaut d'intégrité. Les 29 archives disponibles ont leurs tailles et SHA256 vérifiés. La continuité SIC est réussie (code 0, 54 min 02 s), sur le même SHA E. **SS10 L1–L5 termine en 307 actions : 73, 114, 62, 40 et 18.** KA59 et ESCT conservent respectivement 7/311 et 6/118 dans leurs reçus de campagne.

La conclusion GitHub reste **failure** pour trois portes éditoriales encore ouvertes : `candidate_action_qualification`, `candidate_recovery_qualification` et `channel_qualification_not_verified`. Elle ne signale pas de perte de jeu. Le rapport officiel est conservé dans `candidate-e-final-report.md` et `.json.gz`, et l'audit final dans `candidate-e-campaign-audit.md` et `.json.gz`.

Sur les 19 773 opérations E, les trois canaux ont zéro admission blanche au gel. Why conserve 19 773 textes hérités orange et zéro absence affichée ; Check et Observed conservent chacun 19 768 textes hérités et cinq absences pour les récupérations. La présence de 19 036 Why, 1 881 Check et 19 773 Observed composés en attente ne vaut pas qualification humaine. Les admissions FT09 et les deux notes natives E postérieures restent des résultats séparés.

Le chantier suivant est consigné dans `candidate-f-progress.md`. Le point source intermédiaire `e698be9df329435eee00116017a0433f95f7694c` rassemble FT09, SPOR et les récupérations, sans les déclarer rejoués ou qualifiés en F. Les 117 tests ciblés d'intégration passent ; les tests de continuité et les parcours sur le futur gel F restent nécessaires.
