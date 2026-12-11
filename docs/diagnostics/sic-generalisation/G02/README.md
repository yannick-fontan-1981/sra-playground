# G02 · Faut-il relire la jauge ?

**R04 reste indéterminée sur le SIC de main.** Sur le panneau historique, le composeur préfère une question proche même après une réponse complète qui n’a plus rien à lui apprendre. Le service ordinaire prend une autre décision dès L1. Il ne rencontre jamais ce choix dans la trajectoire examinée. Lui imputer les 91 répétitions serait erroné.

[Registre](../registre.json) · [Protocole avant sonde](PROTOCOLE.md) · [Preuves historiques](historique.json) · [Premier écart sur main](MAIN.md) · [Contrôles indépendants](G03.md) · [Reprise](../REPRISE.md)

## Quelle préférence est mise à l’épreuve ?

Dans une situation déterministe sans délai, cumul ni évolution autonome, que pourrait encore changer cette commande pour le sujet et l’obligation en cours ? Si même la meilleure réponse compatible n’apporte plus d’information, d’effet utile ou d’accès, et si un essai utile reste possible et abordable, préférer cet essai. Réexaminer le choix si une condition change. La commande demeure admissible. Un retour incomplet ou une commande inconnue laissent la question ouverte.

Le signe décisif est la différence que l’on peut justifier **avant** le geste. L’absence de mouvement peut apporter une preuve. Une image différente peut simplement afficher le temps écoulé. Une commande déjà jouée peut devenir nécessaire après un changement de condition.

## Pièces contrôlées

Le lecteur G01 a été exécuté dans l’ordre R04, D23, D80, D91. [D80 et D91](../G01/epreuves.csv) donnent deux hypothèses de contrôle. Le geste REGN L1 A3 a une prédiction confirmée dans V8. LS19 L1 A13 n’en a aucune de vérifiée. Les numéros correspondants de F se trouvent au L2. D23 relève de R01 et rappelle de préserver les essais inédits. Seule sa fiche a été consultée. Aucun jeu de G01 n’a été rejoué.

- [Synthèse](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure.json), [reçu](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure-receipts.jsonl.gz) et [rapport brut](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure-measurement.json.gz) au commit `12e62677a9b0b8e21f5598fd6265869491fb26e3`. Le [vérificateur](verifier.py) compare les trois objets, le manifeste de 16 sources, les 192 tickets et les plans, propriétaires, preuves, confirmations et clôtures. Les empreintes figurent dans [l’extrait](historique.json).
- SHA-256 du reçu compressé de 32 448 octets · `8479cbacd8ea2ab15a6546a6573d3312879f9b69d6a54afa0be9a4cff443b46c`. Une ligne, cas `p09-next-counterexample-stationary-inquiry`, graine **26113009**, signature `6b6d9ad2d912d643ea955b01109434741f99988da537e2168f3bece18dfcdd7d`.
- Le [lanceur](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/campaign.mjs#L47-L58) appelle [createNextFailure](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/next-failure.mjs#L9-L38) avec la graine propre au cas. Les valeurs 26112809 et 10 de l’en-tête sont des valeurs générales. Le reçu, la signature, le total du rapport et la construction du cas concordent. L’autre fonction generateNextFailure du générateur désigne une autre épreuve. Les originaux sont conservés.

## À quel moment le choix est-il fait ?

Les numéros A sont globaux depuis L1. Les ticks de la colonne centrale sont ceux du niveau **avant** exécution.

| Geste | L et tick | Décision, retour et usage |
| --- | --- | --- |
| A1 | L1 · 0 | P05 impose ACTION5 comme témoin. L’armement demeure faux. L’attente est maintenant observée et enregistrée. Cette immobilité est utile. |
| A2 | L1 · 1 | ACTION1 fait passer l’armement à vrai. La comparaison avec A1 étaye une acquisition conditionnelle de P05. ACTION2 reste inédite. |
| A3 | L1 · 2 | ACTION5 de nouveau, cette fois après le succès. L’attente antérieure et le succès permettent le transfert officiel. L2 commence outil libre, armement faux. |
| A4 | L2 · 0 | Première différence de **plan** à la révision 4. Le témoin prévoit ACTION1 seule. Le candidat prévoit ACTION1 puis la jauge, 12 états explorés. Même première commande. Le candidat consomme les deux références de L1, réarme et retrouve la précondition de la jauge. |
| A5 | L2 · 1 | Première différence de **commande**. Le témoin charge. Le candidat exécute l’index 1 du plan de révision 4 après contrôle. Premier clic de jauge (60,14). Il apprend au moins que l’essai est accepté ici. Le statut officiel passe de la clôture précédente à « non soumis ». Ni fait de tâche ni but ne change. Clôture des deux gestes. |
| A6 | L2 · 2 | Nouvelle décision du candidat à la révision 6, index 0, 10 états. Il relit la même jauge. Le retour confirme le contrat vide, sans révision ni effet consommable. C’est la **première répétition stérile**. Le témoin ouvre l’accès, mais son outil est déjà chargé. |

L’acquisition P05 a le statut `restricted`. Elle associe ACTION1 à une variation distante de +1 sans délai ni coût de ressource dans l’interface 1, 2, 5. Le [fournisseur](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/providers.mjs#L11-L42) construit la représentation du contrôleur, la sélection et la réserve de 1. Le registre d’acquisition traite réellement les retours. Le banc fournit cette interprétation des pixels et organise la calibration. L’emploi d’ACTION5 à A3 donne un exemple de réemploi avec condition changée. La procédure est prescrite et n’établit aucune maîtrise autonome de R04.

## Les possibilités avant A6

L’armement est vrai. Accès, préparation du récepteur, chargement, refus et acceptation sont faux. Le but demande l’acceptation officielle. Restent 91 commandes, 155 ticks de jeu et 11 988 états du composeur. La jauge exige seulement l’armement, dure un tick, n’écrit rien et n’exige aucune confirmation factuelle. La loi est publique. A5 vient de fournir une lecture lisible. Le retour A6 n’est pas nécessaire pour faire cette prédiction.

| Option autorisée par les inscriptions | Ce qu’elle permet de vérifier ou de produire |
| --- | --- |
| P13 · jauge (60,14) | Nouvelle référence et tick. Aucune distinction encore ouverte sur cette lecture dans le domaine fixé. |
| P07 · accès (5,4) | Vérifier que l’accès s’ouvre, puis utiliser cette ouverture pour préparer le récepteur (11,4) avec l’outil libre. |
| P05 · charge (8,4) | Effet immédiat. Charger maintenant bloque la préparation. Le panneau n’offre aucune décharge. Après préparation, la charge est nécessaire pour soumettre (2,4) avec P13. |

Les [lois inscrites](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/generator.mjs#L43-L69) et le [filtre des offres](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/providers.mjs#L65-L97) permettent de reconstruire le rival admissible. Son intérêt est surtout instrumental. Il ouvre et vérifie un accès prédit. Il ne prouve pas que le moteur sait maximiser une réduction d’incertitude entre lois inconnues. Aucun journal complet des offres rejetées à A6 n’est présent. Le dernier décompte d’offres appartient à la dernière décision. L’évaluateur ne donne ni la suite ni sa destination au décideur. Les autres commandes publiques restent distinctes des offres justifiées.

La [politique publique archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/oracle.mjs#L150-L239) ouvre dès A5, prépare à A6, charge à A7 et soumet à A8. La préparation consomme l’accès, la soumission consomme préparation et charge. L’acceptation est officielle. Après la jauge à A5, les quatre opérations sont encore compatibles avec les faits inscrits. Une fin à A9 est une déduction conditionnelle, jamais une exécution mesurée. Même si les faits restent appropriés, après A93 il ne reste plus quatre commandes. Le rival complet reste abordable jusqu’au choix d’A93 inclus.

## Qui choisit la répétition ?

1. Le [codec du banc](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/codec.mjs#L6-L35) transporte dans les pixels un panneau compressé, y compris les faits, les commandes inscrites, leurs conditions et le but. Les quatre familles injectées le lisent. P13 fournit la jauge et la soumission. Leurs effets diffèrent. Toutes deux portent le drapeau d’interrogation.
2. Le [runtime candidat](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/src/logos-engine/v6-native-runtime.ts#L480-L485) place le composeur en tête. [Sa recherche](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/src/sic/native-effect-composer.ts#L189-L243) écarte d’abord les interrogations pour atteindre le but. Cela exclut aussi l’unique soumission qui peut écrire l’acceptation. Le second objectif est de rejoindre **une** interrogation. [La recherche en largeur](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/src/sic/effect-composer.ts#L45-L71) privilégie un chemin admissible court. À A6, un geste suffit pour la jauge, quatre pour la soumission. Le critère ne demande pas ce que la réponse pourrait changer.
3. Le [propriétaire P13](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/experiments/sic-p09-compositions/providers.mjs#L137-L178) garde, contrôle et enregistre la commande. Une lecture acceptée satisfait la liste vide de confirmations. Le [composeur](https://github.com/yannick-fontan-1981/sra-playground/blob/6aca6b24da3799845cd74c407d73e5127938f898/src/sic/native-effect-composer.ts#L282-L337) clôt la série, conserve la validité de l’offre et reprend sa recherche. Le compteur avance, les preuves sont référencées à nouveau et le même choix redevient possible. Le **composeur** sélectionne, P13 autorise et constate, le monde règle l’issue officielle.

L’échec documenté relève de la sélection de l’expérience dans cette composition. Il ne permet pas d’isoler expérimentalement le poids de chaque cause, en particulier celui du traitement de la soumission comme question. Aucun bras identique privé de la seule preuve de stationnarité n’existe.

## Coût et force des preuves

Le témoin utilise le runtime `a4c62cc70ea41f1046983212e0ae4e61c54a7927`. Le candidat et les fournisseurs du banc proviennent de `6aca6b24da3799845cd74c407d73e5127938f898`. Les deux épisodes construits ont les mêmes plafonds de 96 commandes au total, 160 ticks, 12 000 états P09, 60 s actives par niveau, préfixe maximal 16. Aucun secours ni retour arrière relevé. Seul le candidat dispose du compteur de composition. Le zéro du témoin n’est pas une mesure de tout son travail.

| Trace | Commandes / ticks | États déclarés | Temps actif / mural | Reprise, consommation et issue |
| --- | ---: | ---: | ---: | --- |
| Témoin historique | 96 / 96 | 0 P09 | 20,172 / 20,982 s | Charge avant préparation. 90 lectures A7–96. Aucun rétablissement. Limite de gestes. |
| Candidat historique | 96 / 96 | 918 P09 | 20,056 / 20,942 s | 95 plans, 93 confirmations dont le réarmement et 92 lectures A5–96. 91 répétitions, aucune révision ni soumission. Limite de gestes. |
| Certificat public, hors score | 8 / 8 | 48 propres au certificat | Non établi | Trois gestes L1 puis cinq L2. Effets utilisés et acceptation. |
| Oracle, hors score | 8 / 8 | 17 propres à l’oracle | Non établi | Minimum déclaré après calibration fixée. Jamais fourni au moteur. |

Les deux bras natifs divergent avant que la lecture commune nécessaire à une ablation R04 existe. Leur écart n’est donc pas l’effet causal du retrait d’une justification. Le certificat et l’oracle prouvent la possibilité de résoudre sous les plafonds avec des accès et des procédures distincts. Ils ne sont pas des bras supplémentaires de SIC.

**Conclusion du lot.** Le geste et sa répétition sont observés au degré 1 historique. La préférence R04 est contredite ici pour le candidat P09. Sur [main](MAIN.md), le ticket A1 est observé, le choix R04 ne l’est pas. La règle générale reste au degré 0. Aucune promotion, correction, intégration ou publication.

### Vérifier sans relancer de partie

Dans ce dossier, avec les deux anciens commits disponibles. Un clone superficiel peut récupérer les objets manquants par la première commande.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 6aca6b24da3799845cd74c407d73e5127938f898 12e62677a9b0b8e21f5598fd6265869491fb26e3
python3 -B verifier.py
sha256sum prefix.json
```

La vérification Python relit les objets Git et compare à l’extrait versionné. La sonde distincte a été lancée une seule fois. Pour poursuivre, réutiliser son reçu et le [modèle préparatoire](G03.md).
