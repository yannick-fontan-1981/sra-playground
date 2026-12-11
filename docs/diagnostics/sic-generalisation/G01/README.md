# G01 · De l’observation d’un geste à une règle vérifiable

**Inventaire initial clos le 11 décembre 2026.** [Plan G01–G06](../README.md) · [Répertoire des 20 hypothèses](INDEX.md) · [98 variations et réponses attendues](epreuves.csv) · [19 réemplois d’une preuve](INDICES.md) · [Prochaine question](../REPRISE.md)

## Ce que nous savons déjà faire

On peut relier une démarche à son témoin, retrouver les conditions proposées pour l’expliquer et écrire un problème qui mettrait l’explication en défaut. Un premier examen de F remonte même de la commande de test au geste cité dans un niveau antérieur. Le nombre de compétences générales maîtrisées reste indéterminé. Les 20 règles sont des hypothèses de travail. G01 n’en promeut aucune au rang de solution autonome de jeux inédits.

| Objet | Résultat | Portée |
| --- | --- | --- |
| [Démarches](demarches.csv) | 98 témoins dans 70 jeux, dont 25 prédictions confirmées, 1 contredite et 72 sans prédiction vérifiée | Degré 1 pour l’observation du geste, quelle que soit son issue. Cinq des 72 gestes sans prédiction vérifiée terminent un niveau. |
| [Primitives](primitives.csv) | 15 opérations proposées. Chaque démarche correspond par numéro et intitulé à une composition. | La suite proposée reste une hypothèse. Un code répété dans la même suite compte une seule fois dans sa fréquence. |
| [Règles](regles.csv) | 20 questions fonctionnelles, 98 essais proposés, aucun exécuté dans ce lot | Degré 0 pour les formulations générales nouvelles. Une affectation principale par démarche pour les retrouver. D’autres découpages sont possibles. |
| [Familles de code](familles.csv) | 119 identifiants, 211 couples jeu–famille. 13 identifiants dans plusieurs jeux choisissent 7 042 gestes. Les 106 autres en choisissent 12 726. | Dans 82 jeux sur 109, une seule famille observée uniquement dans ce jeu choisit plus de la moitié des gestes. Le moteur peut partager des opérations en amont. |
| [Critères de décision](criteres.csv) | 609 identifiants renseignés. 57 apparaissent dans plusieurs jeux pour 4 425 gestes. 552 sont propres à un seul jeu dans F pour 14 707 gestes. | Les 636 gestes sans identifiant restent inconnus. Un critère commun peut recouvrir des effets différents. |
| [Rapprochement V8 et F](comparaison.csv) | 68 reçus natifs, 10 520 gestes contrôlés et 82 positions comparables par numéro de jeu, niveau et geste | Localisation de preuves et d’écarts entre sessions. Une position commune n’établit aucune identité de contexte. |
| [Indice d’arrivée](INDICES.md) | 19 tests documentés dans 16 jeux, dont 8 couvertures rapportées, 10 non-couvertures et un retour inconnu | Témoins antérieurs cités dans le même jeu. L’utilité de la décision et le transfert entre jeux restent ouverts. |

Les familles et les critères sont deux lectures des mêmes gestes. Leurs nombres ne s’additionnent pas. Les 95 premières démarches proviennent des ouvertures de 100 jeux dans la limite de 16 actions chacune, soit 1 519 commandes au total. Les trois autres viennent de sessions ciblées. Leurs volumes ne sont pas ajoutés à ce total. La colonne `usages_session` compte les usages dans la campagne d’origine correspondante.

### Pourquoi l’identifiant de commande est insuffisant

Pour chacun des 98 témoins on recherche dans F le jeu et le numéro global de geste, puis le niveau **avant** la commande. Treize numéros tombent dans un autre niveau. Trois positions supplémentaires (deux SPOR, une FT09) manquent de reçu natif du run parmi les pièces retenues. Le corpus d’explicabilité fournit pour ces jeux des exécutions locales distinctes. Elles ne sont pas substituées aux reçus du run.

| Parmi les 82 positions restantes | Nombre | Ce que l’on sait |
| --- | ---: | --- |
| Identifiant d’action différent | 17 | AS66 L2 A6 donne ACTION1 en V8, ACTION2 dans F. |
| Même identifiant hors clic | 21 | AS66 L3 A14 donne ACTION1 dans les deux. Le témoin V8 décrit une cavité en mouvement. F publie la carte P05 et le critère de mesure d’une direction. |
| ACTION6 dans les deux sessions, cible ancienne non établie ici | 43 | La table d’origine ne précise pas les coordonnées du clic. |
| ACTION6 dans les deux sessions, cible distincte documentée | 1 | En ouverture DICO avec curiosité, le [clic (25, 36)](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/architecture/sic-v8-sous-strategies.md#L33) ouvre L2. Le [reçu F](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/DICO.json) donne (16, 3), zéro niveau terminé après A1. Les réglages et versions diffèrent. |

Les colonnes laissées vides empêchent de remplacer une inconnue par une conclusion. `critere_f` et `sha256_execution_f` localisent la ligne F même lorsque le niveau diffère. Les champs de commande, famille et carte ne sont renseignés que pour les positions rapprochables et lorsque le reçu les donne.

## Dossiers utiles pour la qualification

Ces preuves concernent des versions différentes. Le lien à une règle R indique la question qu’elles éclairent. Il ne vaut ni équivalence des mécanismes, ni qualification sur main.

| Piste | Preuve disponible | Ce qu’il faut encore départager |
| --- | --- | --- |
| **R04 · Répéter ou changer d’essai** | D80 REGN L1 A3, retour confirmé. D91 LS19 L1 A13, confirmation d’obstruction envisagée, prédiction non vérifiée. Les deux numéros tombent au L2 dans F. [Contre-exemple historique P09](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure.json), 92 interrogations au total, première répétition sans information à A6, solution publique en huit gestes. | L’échec est historique. Un geste accepté peut rester stérile. Une répétition peut aussi fournir une mesure manquante. Rechercher les conditions qui permettent de décider avant le retour. |
| **R06 · Obtenir un contact utile** | [PORT](https://github.com/yannick-fontan-1981/sra-playground/blob/21db687211f3e6aa4f891e791448f4d47e1d2250/docs/diagnostics/sic-banc-p05-contact-40f140f8.md), candidat 40f140f8, 6/6 en 116 commandes. L4 T6 prépare, T7 reconfigure. Retirer le quota local change le choix à T7. [Deux géométries](https://github.com/yannick-fontan-1981/sra-playground/blob/fe3d42971fc0a47d871ef53efda299eb6ba6ae5e/experiments/symbolic-situations/p05-contact-passage/recu.json) complètent le test de classement. | Transfert circonscrit au contact. Vérifier séparément le trajet, l’effet, son utilisation et la victoire sans aide spécialisée. |
| **R08 · Protéger une précondition** | Dans [P09 sans fenêtre temporelle](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/first-causal.json), le premier écart à A6 concerne la préparation du récepteur avant un chargement qui l’empêcherait. [Famille 10/10 contre 0/10](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/BILAN.md). D38 SKBN est la seule prédiction contredite de la table historique. | La contradiction D38 ne réfute pas à elle seule la règle R08. P09 reçoit une large partie des lois par inscriptions. Éprouver leur acquisition autonome. |
| **R09 · Composer des effets** | [P09](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/BILAN.md) totalise 120/120 contre 80/120 en deux cycles. Le retrait de la preuve P05 change la disponibilité du plan sur les gains. [Banc aveugle](https://github.com/yannick-fontan-1981/sra-playground/blob/883666909853c88ef4b7b6d527f8d93408486268/experiments/sic-blind-composition/BILAN.md), 12/17 puis 9/14, soit les 21 cas robustement résolubles. | Distinguer retrait du plan et privation exécutée. Les hypothèses du banc aveugle sont fournies. Ni le banc ni P09 ne mesurent toutes les étapes de découverte sur des jeux inédits. |
| **R11 · Revalider un rôle** | [Dix-neuf reprises](INDICES.md) d’un indice, avec références avant et après le geste antérieur. | Un échec de la prédiction peut apporter une information utile. Examiner l’exploitation du retour et sa consommation ultérieure. |
| **R17 · Réparer par correspondance** | [DNOI et SYME](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/architecture/sic-v8-family-inventory.md), a3a61f34, 6/6 chacun en 59 et 78 gestes avec la même famille de remplacement après retrait de `sic_field_repair`. D78 est un témoin distinct de SYME. | Les mesures propres aux scènes peuvent continuer à fournir les correspondances. Retirer ces dépendances une par une. |
| **R19 · Réviser après contradiction** | D96 SK48 L1 A13 donne une commande confirmée après la contradiction d’A12. [LOGI et LP85](../../sic-explanation-generalisation/lots/04-logi-lp85/BILAN.md) distinguent changement de préférence et prémisse réfutée. | Conserver le contraste. Une nouvelle préférence n’implique pas un effet impossible. |
| **R20 · Arbitrer** | [EBG 07](../../sic-explanation-generalisation/lots/07-priorite/BILAN.md), à H160 le programme privilégie six gestes contre deux. Quatre entrées dans les passages pour le programme, aucune sous privation. Les six essais restent inachevés à 60 gestes du L5. | Effet causal local d’une priorité précise. La richesse d’ouverture de D98 est une autre question. La compilation reste partielle et le transfert G50T–GABA non démontré. |

### Ordre retenu

1. **R04** possède un échec documenté avec solution publique et un risque clair de surcorrection. Commencer par établir si l’occasion de décider existe sur le moteur visé. Écarter les cas temporels du premier domaine.
2. **R06 et R08** apportent des témoins positifs. Vérifier l’usage physique après le contact et la nécessité de l’ordre avant d’assembler les deux capacités.
3. **R11** permet d’étudier le passage d’une preuve entre niveaux à partir d’un lien vérifiable. Le réserver pour éprouver la reconnaissance du rôle et les conditions de réemploi.

Les autres règles restent ouvertes. Le tri est un choix d’analyse. Les essais proposés dans le registre constituent des exemples de développement publics. Ils ne pourront pas servir tels quels de réserve aveugle.

## Reproduction et provenance

Les fichiers sont lus par objet Git au [main documentaire figé](https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Les deux articles [d’observation](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/architecture/sic-v8-strategies-observees.md) et [de composition](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/architecture/sic-v8-composition-des-98-strategies.md) sont rapprochés par numéro et titre. Les sorties enregistrent les lignes originales. La version des trois sessions ciblées reste inconnue dans ce tableau. [Mesures et objets Git](mesures.json).

Pour le [run F 48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648), moteur `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, on utilise le candidat du [rapport](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109/candidate-f-official-report.json.gz), les opérations de [l’index exact](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109/candidate-f-projection-exact-proof.json.gz) et les preuves du [corpus](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109/candidate-f-explainability-corpus.json.gz). Les 109 parcours atteignent 708 niveaux en 19 768 gestes, plus cinq récupérations séparées. Le drapeau de qualification explicative du rapport d’origine reste faux. L’inventaire ne le modifie pas. Le [format des effets](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/scripts/check-sic-choice-rationale.mjs#L94) place l’action dans le champ 0, ses données dans le champ 1, les niveaux terminés après le geste dans le champ 5, la carte dans le champ 6 et la famille dans le champ 7.

Les sommes par niveau et par famille, l’ordre des gestes, les identifiants de source et les empreintes SHA-256 des reçus sélectionnés sont vérifiés. Les empreintes des lignes de détail et d’exécution proviennent de l’index, sans réextraire les archives brutes des runners. Le contrôle ne relance aucun jeu. Les reçus pour lesquels il faudrait aligner des récupérations ne sont pas utilisés par la comparaison de positions.

Depuis ce dossier avec Python 3.10+ et Git, sans dépendance tierce. La première commande ne sert qu’en cas de clone superficiel sans l’objet de référence.

```sh
git cat-file -e 1e48ce6c03513fe87ef14be3f751fe5031a7fd01^{commit} || git fetch --no-tags --depth=1 --filter=blob:none origin 1e48ce6c03513fe87ef14be3f751fe5031a7fd01
python3 -B -m unittest -v test_g01
python3 -B catalogue.py R04
python3 -B catalogue.py P05 --json
```

Pour reconstruire après modification délibérée des sources ou du protocole, utiliser `python3 -B inventaire.py --write`, puis `python3 -B indices.py --write` et `python3 -B catalogue.py --write`. Sans cette option, les trois lecteurs comparent aux fichiers versionnés. [Treize tests](test_g01.py) couvrent notamment une source altérée, un rattachement impossible, une primitive inconnue, un clic changé et une référence non antérieure.

**Limites opérationnelles.** Ce lot ne modifie aucun code de décision. Aucune nouvelle partie, aucun changement de budget, aucune intervention sur main ni publication. Le parcours officiel G50T du lot 06 reste à 7/7 en 296 gestes pour six cellules. Les trois contrastes antérieurs restent clos.
