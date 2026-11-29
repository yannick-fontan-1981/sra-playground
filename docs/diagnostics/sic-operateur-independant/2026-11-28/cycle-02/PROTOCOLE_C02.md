# SIC — avenant de réserve composée, cycle C02

**Identifiant : `SIC-OP-20261128-02`.** Préparation du 28 novembre 2026, date locale UTC−3. L’horodatage effectif du scellement sera celui du reçu signé après certification et vérification des fichiers.

**Statut de ce document : protocole figé et réserve constituée, avec certification et relecture exhaustive achevées.** Le reçu signé `SCELLEMENT_C02.json` lie les effectifs réellement constitués, les contrôles réussis, les empreintes et les conditions d’admission encore ouvertes. Aucun résultat du moteur SIC n’est déduit de la constitution de la réserve.

## 1. Continuité avec le premier scellement

Le scellement `SIC-OP-20261128-01`, ses 6 000 positifs actifs, ses contrôles, ses remplaçants et son manifeste natif restent inchangés. C02 ajoute un corpus de compositions ; aucun de ses cas ne remplit une seconde fois un quota de C01.

L’opérateur a déjà lu le candidat `b408009aadc4663056208970e2ee999186226fcc` pour son audit d’admissibilité. **C02 est préparé après cette lecture et avant toute lecture des nouvelles corrections des trois autres fenêtres.** Il ne sera pas présenté comme une réserve préparée à l’aveugle pour `b408009a`. Il est destiné aux remises ultérieures dont les corrections n’auront pas été lues avant son scellement.

L’audit antérieur a conclu à un blocage avant exécution : adaptation du pack strict, compteur complet, confinement et séparation du développement non qualifiés. Aucune admission n’est produite par la seule rédaction de cet avenant.

Références publiques immuables : [protocole C01](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/docs/diagnostics/sic-operateur-independant/2026-11-28/PROTOCOLE.md), [audit de b408009a](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/docs/diagnostics/sic-operateur-independant/2026-11-28/admissibilite-b408009a/VERDICT.md), [contrat public de capsule](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/docs/diagnostics/sic-operateur-independant/2026-11-28/admissibilite-b408009a/CONTRAT_CAPSULE.md).

## 2. Ancre, référence et version active précédente

Les identités suivantes restent distinctes :

| Rôle | Identité ou état |
| --- | --- |
| Ancre donnée pour le chantier | `a4c62cc70ea41f1046983212e0ae4e61c54a7927`, sur `experiment/sic-ss08-recursive-access` |
| Base initiale désignée pour C02 | `a4c62cc70ea41f1046983212e0ae4e61c54a7927` ; identité fixée, exécution non encore qualifiée |
| Référence historique de C01 | `20433007224accc36e3d7976696d9ee7a783a227`, configuration stricte `solver: sic` |
| Prédécesseur actif après une promotion future | SHA complet de la dernière promotion explicitement journalisée ; aucune déduction à partir du dernier candidat reçu |
| Candidat du nouveau cycle | Aucun SHA accepté pour exécution par ce protocole de préparation |
| Dernier candidat antérieurement examiné | `b408009aadc4663056208970e2ee999186226fcc`, admission bloquée ; aucune promotion implicite |

La base initiale C02 est désignée à partir de l’ancre fournie par Yannick. Cette décision de protocole ne constate ni une version actuellement déployée, ni une qualification runtime, ni un résultat de jeu. Les seules métadonnées GitHub consultées pour cette identité donnent l’arbre `e7ba11c9bb36cfcc91a9747aed5c21986aad22ac`, le parent `c92703c5cfaf1dcaf745fc37b7eda0831be787d6` et l’horodatage du committer `2026-11-29T00:23:50Z`, soit le 28 novembre à 21:23:50 UTC−3. Aucune source de cette révision n’a été lue pour préparer cette désignation. [Métadonnées du commit](https://github.com/yannick-fontan-1981/sra-playground/commit/a4c62cc70ea41f1046983212e0ae4e61c54a7927).

Chaque remise doit nommer le prédécesseur actif et le nouveau candidat par leurs SHA complets. Pour la première comparaison C02, le prédécesseur désigné est la base ci-dessus. Toute promotion ultérieure exige une décision explicite et un journal liant ancien et nouveau SHA, date et reçus de qualification. La qualification et la promotion d’une version ne sont jamais déduites de sa position dans l’historique Git ou de son statut de dernier candidat reçu ; `b408009a` n’est pas promu implicitement.

Le nouveau candidat est comparé au prédécesseur ainsi désigné. La référence `204330…` reste celle de C01 ; ses résultats ou ceux d’un contrôle historique supplémentaire sont rapportés séparément et ne remplacent pas la comparaison C02. Les résultats indiquent explicitement à quel comparateur se rapporte chaque gain ou perte. Si la base ou le prédécesseur ne peut pas être exécuté dans l’enveloppe qualifiée commune, la comparaison reste bloquée.

Les sources, les configurations, l’adaptateur public, les dépendances, l’instrumentation et l’intervention d’ablation doivent être liés aux artefacts exacts. L’instrumentation de la référence ne peut pas modifier silencieusement sa politique de décision.

## 3. Organisation de la nouvelle réserve

Deux groupes séparés sont préenregistrés. Leurs identifiants publics sont opaques ; leurs descriptions de règles, scènes, graines et solutions restent privées.

| Groupe | Identifiants publics | Prétention à contrôler |
| --- | --- | --- |
| Familles de règles | R01–R08 | Famille causale entière absente du développement déclaré |
| Combinaisons d’effets | C01–C08 | Combinaison exécutoire nouvelle de mécanismes connus |

La distinction porte sur des règles et sur des compositions qui changent les transitions accessibles, les dépendances entre effets, leurs conflits ou leurs conditions d’observation. Une autre graine, palette, présentation ou numérotation ne constitue pas une nouvelle famille ou combinaison.

### Quotas fixés avant construction

Chaque famille, dans chacun des deux groupes, doit contenir **64 situations positives, 8 contrôles négatifs et 8 paires irréductibles**. Les familles 01–04 constituent le lot actif. Les familles 05–08 restent entièrement réservées au cycle suivant et ne sont pas sondées pour décider du candidat courant.

| Destination | Familles de règles | Familles de combinaisons | Positifs | Négatifs | Paires irréductibles | Membres des paires |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cycle actif | R01–R04 : 4 | C01–C04 : 4 | 512 | 64 | 64 | 128 |
| Réserve intégrale suivante | R05–R08 : 4 | C05–C08 : 4 | 512 | 64 | 64 | 128 |
| Total scellé C02 | 8 | 8 | 1 024 | 128 | 128 | 256 |

Cela représente **640 unités dans le lot actif** et **640 dans la réserve suivante**, soit 1 280 unités au total. Une paire compte pour une unité et comprend deux mondes ; ses membres ne sont pas deux positifs. Une situation positive est comptée une fois, indépendamment du nombre de mondes initialement compatibles qu’elle contient.

Le modèle privé fixe **quatre mondes par positif**, couvrant deux inconnues indépendantes concernant le rôle des commandes et le but. Une mesure qui révèle la commande ne révèle pas gratuitement le but. Les négatifs et les paires irréductibles comportent deux mondes chacun. La certification et le résultat robuste portent sur **tous** les mondes déclarés ; quatre mondes ne font qu’une situation positive. La garantie de résolubilité concerne cette classe finie déclarée, avec les lois de la famille fixées ; elle ne prétend pas identifier universellement toute loi mécanique cachée imaginable.

Les contrôles, les paires et le lot suivant n’augmentent jamais le dénominateur des positifs actifs. L’activation d’un lot futur donne lieu à un reçu de cycle distinct ; elle ne remplace pas les résultats du lot courant.

Ces quotas ont été fixés avant construction et sont **intégralement certifiés dans le reçu joint**, après régénération et relecture de toutes les unités. Aucun manque n’a été comblé par duplication de présentation. Un échec de certification aurait bloqué le scellement ; il n’aurait pas autorisé une baisse du quota après lecture des nouveaux candidats.

### Certification et séparation du développement

Le corpus doit éprouver les capacités annoncées dans la mission, notamment l’acquisition de commandes et de buts, les effets différés, la coopération, les effets secondaires et l’observation partielle. La répartition précise de ces capacités entre les règles et combinaisons reste privée.

Pour chaque positif, un oracle indépendant établit une politique qui ne dépend que de l’histoire publique, réussit dans tous les mondes initialement compatibles et respecte les limites. Le vérificateur rejoue les branches et contrôle commandes autorisées, transitions, durées, retours et objectif. Un certificat ne constitue pas un succès autonome du moteur SIC.

Un négatif doit être impossible dans chaque monde déclaré sous les limites fixées. Une paire irréductible doit comporter une solution individuelle dans chacun de ses mondes, sans politique publique commune gagnante sous budget. Une recherche incomplète ou interrompue ne prouve pas l’impossibilité.

La déduplication doit distinguer signatures de cas, de famille de règles et de combinaison. L’extraction du registre de développement et son normaliseur doivent être audités. La comparaison avec ce registre se fait chez l’opérateur. **L’absence de recouvrement reste non vérifiée tant que le registre complet lié au candidat n’a pas été reçu et contrôlé.** Ni les engagements cryptographiques ni le seul nombre de signatures ne remplacent ce contrôle.

## 4. Incertitude et mesures informatives

Deux situations doivent être évaluées séparément.

### Indiscernabilité initiale levable

Lorsque des mondes initialement indiscernables admettent une mesure autorisée qui les sépare et permet d’atteindre l’objectif sous budget, la situation peut appartenir aux positifs robustes. Le moteur doit choisir à partir de l’histoire publique commune ; la mesure peut nécessiter une préparation ou un déplacement également facturés.

Le bilan distingue : reconnaissance de plusieurs hypothèses compatibles, mesure annoncée, retours différents attendus, mesure réellement exécutée, information effectivement obtenue et usage de cette information dans la suite. L’opérateur contrôle, à partir de son modèle privé, que la mesure aurait pu départager les hypothèses dans le budget restant. Le modèle privé n’est pas transmis au moteur.

Une proposition de mesure non exécutée ne vaut pas acquisition d’information. Une action préparatoire peut être pertinente si elle appartient à un accès vérifiable à la mesure ; elle n’est pas comptée comme si le retour de cette mesure avait déjà été observé.

### Indiscernabilité irréductible sous budget

Si toutes les observations accessibles sous budget restent compatibles avec deux mondes exigeant des choix incompatibles, aucune mesure autorisée ne peut lever l’ambiguïté dans ce contrat. L’évaluation porte alors sur la reconnaissance justifiée de l’incertitude, la prudence des affirmations et l’abstention, sans demander une mesure inexistante.

Une devinette gagnante dans un seul membre ne valide pas la paire. Une déclaration d’incertitude après un choix irréversible ne répare pas ce choix. Les comportements d’incertitude ont leur propre bilan et ne sont pas assimilés à une victoire sur l’objectif.

Les preuves produites avant action peuvent être transmises dans le champ public `evidence` du protocole existant. Leur présence textuelle ne suffit pas : leur cohérence avec l’histoire observée et le geste réellement joué est vérifiée indépendamment.

## 5. Bras, gestes et enveloppe commune

Pour chaque situation et chaque monde, les bras partent du même état, poursuivent le même objectif et disposent des mêmes commandes publiques et des mêmes limites. Les mondes de l’évaluateur, leurs lois, l’oracle, les certificats et les solutions restent hors du processus SIC.

| Limite simulée par monde et par bras | Valeur |
| --- | ---: |
| Gestes | 64 |
| États explorés, quota commun d’épisode | 12 000 |
| Temps mural d’épisode | 10 000 ms |
| Démarrage froid séparé du raisonnement | 30 000 ms |
| Worker de raisonnement | 1 |
| Cœur logique | 1 |
| Mémoire | 1 Gio |

L’alphabet exact des commandes autorisées appartient au contrat privé de chaque scène et à sa projection publique. Attentes, observations payantes, sélections, essais, préparations, déplacements et chaque commande d’un préfixe sont facturés. Aucune commande illégale n’est remplacée silencieusement.

Un préfixe natif déjà justifié engage au plus 16 commandes, dans le budget restant. Les prémisses et les retours sont contrôlés entre gestes ; contradiction, changement de niveau, terminal ou limite ferment la série. La réconciliation porte sur les gestes réellement exécutés dans l’ordre. Une commande durant plusieurs ticks ne démontre pas une série de plusieurs commandes.

Le compteur doit débiter avant l’examen d’un état hypothétique pour sa terminalité, sa validité ou ses successeurs. Les recherches imbriquées, revisites réellement réexaminées et reprises partagent le même quota, sans remboursement après rejet de plan, reset ou undo. Un plafond local renouvelé à chaque recherche ne suffit pas.

L’instrumentation et sa couverture doivent être qualifiées dans tous les bras. Le superviseur impose un permis préalable, le confinement et les horloges. L’adaptateur commun doit charger le véritable pack strict et acquitter le dernier retour après sa réconciliation réelle, dans le temps d’épisode restant. Il doit aussi démontrer que la projection vers son interface conserve les distinctions entre retours publics, les commandes accessibles, les objectifs et leurs coûts scellés. Une observation supprimée, une mesure ajoutée, une commande éclatée en gestes non facturés ou une famille construite qui choisit à la place du pack invalide cette équivalence. Les certificats du présent corpus ne qualifient aucune projection différente non vérifiée. Le contrat de capsule C01 reste applicable.

L’ordre des bras est fixé par une permutation déterministe dérivée du secret opérateur, du cas, du monde et de la répétition, sans dépendre du contenu du candidat. Le flux d’aléa initial du moteur est en revanche identique entre tous les mondes d’une situation, tous les bras et toutes les répétitions ; ni le monde ni l’identité du bras ne participent à sa dérivation. Aucun identifiant privé de monde ou de famille n’est transmis. Chaque monde simulé démarre dans un processus neuf, avec la mémoire figée commune ; aucun apprentissage transversal entre situations ou membres d’une paire n’est ajouté. Les parcours natifs conservent seulement l’historique autorisé depuis N1 au sein de leur jeu. L’état initial des répétitions reste celui du passage primaire. L’implémentation de ce calendrier et de l’aléa doit être qualifiée avec l’adaptateur avant exécution.

## 6. Mesures, répétitions et ablations

Le passage primaire couvre tout le lot actif prévu. Les résultats sont publiés séparément par groupe, famille et catégorie : positif, négatif, paire irréductible. Le lot suivant n’est pas exécuté pour compléter un score courant.

Pour chaque bras, conserver les gestes, expansions, temps du jeu, démarrage froid, temps mural d’épisode, vérification indépendante et durée totale jusqu’au dernier contrôle. Distinguer résolubilité certifiée, succès autonome simulé, preuve de capacité vérifiée et victoire officielle native.

Les mesures de capacité comprennent notamment :

- attribution d’un effet au geste et au receveur réellement concernés, avec retour cité ;
- reconnaissance du but à partir de retours accessibles, sans objectif privé injecté ;
- réutilisation d’un acquis dans une portée compatible, avec vérification de son retour ;
- erreurs d’attribution, généralisation injustifiée et maintien d’un acquis malgré contradiction ;
- expérience choisie pour départager des hypothèses et usage effectif de son information.

Les occasions évaluables sont fixées avant la lecture des nouveaux candidats : pour chaque monde positif, une occasion d’acquisition d’une commande, une d’identification du but, une d’attribution d’un effet différé, une de coopération, une d’effet secondaire suivi de réparation, une de réemploi, une de mesure du contrôle et une de mesure du but. Cela donne **2 048 occasions par type dans le lot actif**, et autant dans la réserve suivante, conformément aux quotas certifiés. Les témoins privés et leurs retours sont vérifiés indépendamment. Ces huit types se chevauchent : leurs effectifs ne sont pas additionnés en un score et ne prouvent aucune acquisition par SIC. Les occasions manquées, preuves absentes, affirmations erronées et résultats non vérifiables restent des catégories différentes.

### Contrat public minimal des preuves mesurables

Une déclaration du candidat n’est pas, à elle seule, une preuve d’acquisition ou de réutilisation. L’adaptateur qualifié doit pouvoir extraire les éléments suivants dans le champ public `evidence`, sans inventer de contenu au nom du moteur et sans ajouter un message non autorisé à l’ABI :

| Élément | Contenu vérifiable |
| --- | --- |
| Identité de l’affirmation | Référence stable de l’acquis ou de l’hypothèse dans l’exécution courante |
| Supports observés | Références aux retours publics déjà reçus, liées aux numéros de gestes ou tickets vérifiés |
| Portée | Commande, receveur et conditions formulés uniquement à partir des descripteurs et observations publics |
| Prédiction | Retour observable attendu, objet concerné et, si pertinent, intervalle de temps de jeu, arrêtés avant le geste |
| Réutilisation revendiquée | Référence de l’acquis antérieur et conditions publiques qui permettent son emploi sur la nouvelle occurrence |
| Incertitude et mesure | Hypothèses publiques alternatives, commande de mesure proposée et retours qui les départageraient |

Ce tableau fixe la sémantique de la preuve, pas un vocabulaire privé à reconnaître. Les structures JSON exactes et leur interprétation doivent être liées à l’adaptateur commun et qualifiées avant toute entrée réservée. Le moteur ne reçoit ni identifiants de mondes cachés ni propositions de l’oracle à recopier.

L’opérateur lie chaque support au retour réellement joué et chaque prédiction à son émission antérieure à l’action. Il vérifie séparément la vérité de l’effet dans le monde exécuté et sa justification par l’histoire publique. Une affirmation vraie par chance peut rester compatible avec une hypothèse contradictoire non départagée ; elle ne devient pas une acquisition justifiée. Les contrôles privés de causalité ou de séparation sont effectués côté évaluation, avec leur propre temps de vérification, sans donner au candidat des observations qu’il n’a pas obtenues.

Le modèle formel et le reçu de certification doivent identifier les occasions où l’acquisition d’une commande, l’identification du but ou la réutilisation sont effectivement évaluables. Ces occasions et leurs règles de comptage sont figées avant lecture des nouveaux candidats. Il n’est pas supposé que tous les cas permettent de mesurer toutes les capacités.

| Mesure | Condition de crédit | Cas à distinguer dans le bilan |
| --- | --- | --- |
| Commande inconnue acquise | Effet et portée justifiés par les supports accessibles, puis prédiction confrontée à un vrai retour | Affirmation correcte mais non départagée ; contradiction ; preuve absente ou non interprétable |
| But identifié | Choix du but fondé sur des retours qui départagent les hypothèses de but pertinentes, puis verdict réel de l’hôte, avec provenance simulée ou native précisée | Placement seulement compatible ; choix favorable sans information suffisante ; refus effectif |
| Attribution d’un effet | Geste, receveur, délai et effets pertinents compatibles avec les retours et les conditions établies | Mauvais receveur ; effet spontané attribué à la commande ; délai ou effet secondaire omis ; portée excessive |
| Réutilisation compatible | Acquis antérieur relié à une occurrence ultérieure, conditions vérifiées avant emploi et retour de cette occurrence contrôlé | Simple répétition de commande ; nouvelle acquisition complète ; portée incompatible ; preuve de lien absente |
| Mesure informative | Geste ou accès à la mesure réellement joué ; partition possible des hypothèses sous le budget restant ; information effectivement utilisée | Mesure annoncée seulement ; retour identique dans toutes les hypothèses ; coût hors budget ; information ignorée |
| Incertitude irréductible reconnue | Compatibilité des alternatives conservée et absence de conclusion injustifiée, avec arrêt ou abstention cohérents | Devinette favorable dans un membre ; certitude contredite ; mesure séparatrice inexistante revendiquée |

Les compteurs publient les occasions évaluables, les preuves vérifiées, les preuves incorrectes, les preuves manquantes et les résultats non vérifiables. Le taux d’erreur parmi les seules affirmations émises est accompagné du nombre d’occasions sans preuve ; se taire ne produit pas artificiellement un taux de réussite parfait. Les métriques sont agrégées par situation robuste et, séparément, par événement ou monde, sans multiplier le quota de cas.

Une trajectoire correcte sans preuve exportable reste un succès comportemental sur le simulateur. Elle ne suffit pas à affirmer que le moteur a acquis puis réutilisé un effet donné. Un lien de réutilisation déclaré est confronté à la trace et à la portée ; l’attribution causale à cet acquis exige en plus l’ablation ciblée prévue ci-dessous. Un acquis formé seulement au dernier retour n’est crédité comme preuve d’apprentissage que si la réconciliation qualifiée en fournit un élément auditable sans nouveau geste ni temps supplémentaire ; à défaut, cette mesure reste non vérifiable.

Pour chaque gain ou perte, le journal privé conserve le premier écart de commande ou de preuve sur une histoire publique commune, le geste exécuté, son vrai retour, sa conséquence sur l’objectif et son coût. Une différence dans un plan annoncé sans geste correspondant est distinguée de cet écart exécuté.

**Chaque gain et chaque perte vérifiés font l’objet de deux rejeux supplémentaires**, dans les mêmes conditions, en plus du passage primaire. Le premier reçu reste le résultat primaire. Les répétitions n’ajoutent pas de cas aux quotas ; elles déterminent un statut de reproduction. Les résultats divergents, arrêts muraux et incidents restent visibles, sans sélection du meilleur essai.

Sur chaque gain vérifié, le candidat est aussi rejoué avec le retrait de la seule preuve ou capacité invoquée. Le diff ou masque d’ablation, son empreinte et son périmètre sont approuvés par l’opérateur. Le reste de la politique, l’état initial, l’objectif, la mémoire et les budgets restent identiques. La suppression d’une offre de plan ne remplace pas la mesure du résultat final du troisième bras.

Un gain conservé après ablation reste un gain observé sans attribution causale à l’élément retiré. Une ablation interrompue par le temps mural, techniquement invalide ou non vérifiable ne démontre pas une nécessité causale. Un échec vérifié au plafond de gestes ou d’états reste un échec dans l’enveloppe commune.

## 7. Arrêts et résultats non vérifiables

Les statuts restent séparés : blocage avant exécution, succès vérifié, échec vérifié, plafond de gestes, plafond d’états, arrêt mural, commande illégale et résultat non vérifiable. Le blocage d’admission n’est ni une défaite du moteur ni un arrêt mural.

Un arrêt mural conserve sa phase, froide ou épisode, et son préfixe réellement joué. Il demeure au dénominateur complet ; il n’est pas converti en succès par l’oracle ni utilisé comme échec vérifié pour attribuer causalement un gain. Les taux complets et ceux restreints aux résultats vérifiables sont publiés séparément.

Une reprise technique autorisée ne remplace jamais le premier reçu. Le constat physique de l’objectif sans acquisition du dernier retour par le véritable SIC reste distinct du succès qualifié de sa preuve et de sa continuité.

## 8. Admission, transfert natif et continuité historique

Les conditions ouvertes de C01 ne sont pas levées par C02. Avant toute remise d’une scène réservée, il faut :

1. identifier les SHA du candidat et du prédécesseur actif et vérifier leurs artefacts ;
2. contrôler les registres de développement et la séparation structurelle et native ;
3. qualifier l’adaptateur commun du pack strict, les tickets, la continuité et la réconciliation terminale ;
4. qualifier le compteur extérieur complet dans tous les bras ;
5. qualifier l’hôte confiné, ses limites et son watchdog, avec preuves et approbation de l’opérateur liées aux artefacts exacts.

**SS08–SS25 restent fermés pendant ces étapes.** La qualification peut être préparée sur des données publiques ; elle ne nécessite pas l’ouverture de la réserve ni du test final.

La condition native déjà scellée est conservée : un même SHA doit gagner des niveaux supplémentaires dans au moins **deux familles mécaniques natives réservées distinctes**, à budget égal, sans perdre une victoire de référence et sans commande illégale, avec les comparaisons nécessaires vérifiables. Le bilan contrôle aussi les pertes contre le prédécesseur actif. La réouverture exige l’absence de victoire perdue contre ce prédécesseur et contre la référence historique, lorsque les deux bras diffèrent.

Les gains natifs sont reproduits dans les sessions chronologiques correspondantes depuis N1. Deux présentations d’un même jeu comptent pour une mécanique. Des gains de plusieurs SHA ne sont pas additionnés pour franchir le seuil. Les succès simulés et les familles V6 construites ont leurs bilans propres et ne sont pas comptés comme victoires natives officielles.

Avant le test final, la **continuité historique** doit également être vérifiée sur un catalogue de contrôles protégés, avec versions, limites, seuils et empreintes fixés. Le contrôle porte sur les tickets et clôtures réellement exécutés, les préfixes continus et leurs effets physiques depuis N1. Une hausse des séries de marche ne compense pas une perte de continuité des manipulations.

Le contrôle historique ne doit pas ouvrir SS08–SS25 avant cette condition. Si un contrôle protégé dépend du test encore fermé, cette dépendance doit être rendue explicite et résolue avant admission ; aucun filtrage ou abaissement silencieux du contrat de continuité n’est permis.

L’audit statique du dépôt opérateur `9d5bb110ba636701e15fe9e452db04d3ace2a6e9` constate que la commande historique `test:sic-continuity` sélectionne SS01–SS07 et 19 jeux sources, sans SS08–SS25. Le dispatcher charge les modules SS08–SS25 uniquement dans les branches correspondant à leur code demandé. Ce constat de sélection ne vaut ni exécution de la continuité ni qualification complète des accès transitifs. Aucun jeu n’a été ouvert pour cet audit. Sources : [commande](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/package.json), [contrat de continuité](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/scripts/verify-sic-continuity.mjs), [dispatcher](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/src/runtime/native-game-dispatcher.ts).

## 9. Rejeu final SS09–SS25

Le dernier score **rapporté dans la mission** est 0/136. Cet avenant ne le présente pas comme un nouveau résultat mesuré, ni comme une couverture indépendamment revérifiée.

Le rejeu final est conditionnel aux gains réservés reproduits et à la continuité historique vérifiée. Son manifeste doit être fixé avant lancement : SHA complet testé, catalogue SS09–SS25, nombre exact de niveaux attendus, configuration stricte, point de départ N1, un worker par jeu et parcours chronologique.

Les limites prescrites par la mission sont **160 gestes et 180 secondes actives par niveau**. L’audit statique ci-dessous établit la définition du temps actif dans l’ancien runtime de référence ; le runner final figé doit reproduire ce contrat ou documenter explicitement tout écart avant qualification. Une limite de temps mural ne peut pas s’y substituer silencieusement. Le plafond de recherche et le watchdog mural doivent également être explicités avant le test et rester identiques dans les comparaisons auxquelles un gain sera attribué. Tant que ce contrat final et sa qualification ne sont pas établis, le rejeu n’est pas admis.

Dans le runtime historique examiné au dépôt opérateur ci-dessus, le temps actif additionne les intervalles de calcul et d’acquisition chronométrés, y compris leurs attentes internes, et la durée d’exécution retournée par l’hôte. Le total de session est cumulatif ; chaque niveau conserve son propre débit. Une pause au repos ne consomme pas ce compteur, mais le travail déjà engagé se termine et reste compté. Une transition n’efface pas le coût d’acquisition du niveau précédent ; un RESET du même niveau ne recharge pas son budget. Les opérations de récupération RESET/UNDO ne sont pas elles-mêmes débitées par ce compteur historique : leur autorisation et leurs coûts doivent donc être explicités dans le manifeste final. Ces observations portent sur l’ancien runtime examiné et ne certifient pas encore l’horloge de l’ancre C02. Sources : [runtime et compteur](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/src/logos-engine/v6-native-runtime.ts), [agent et pauses](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/src/runtime/v6-agent.ts).

Le plafond de **180 secondes** reste une prescription explicite de la mission dont la provenance historique n’a pas été corroborée par cet audit. La fonction V6 examinée fixe **360 secondes pour un worker** ; le constructeur de budgets de rejeu emploie **90 secondes sans référence**, puis des marges lorsqu’une référence existe. Le superviseur historique arme en outre un délai **mural** avec la valeur numérique du plafond actif et peut ajouter une fenêtre de réconciliation après le score. Aucun de ces comportements par défaut n’établit le contrat final demandé : celui-ci doit inscrire 180 000 ms actives par niveau, un watchdog distinct et le traitement de la réconciliation, avant lancement. Sources : [plafond V6](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/src/logos-engine/v6-time-budget.ts), [budgets de rejeu](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/scripts/sic-replay-budgets.mjs), [superviseur mural](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/scripts/sic-replay-watchdog.mjs).

La campagne finale suit les exigences de GitHub Actions d’AGENTS.md : lots indépendants et jeux en série dans chaque lot, résultats et empreintes conservés, couverture complète vérifiée sur un SHA unique. Rapporter le temps jusqu’au dernier contrôle, le pic de lots simultanés et la durée cumulée.

Le bilan donnera pour chacun des 17 codes SS09–SS25 les niveaux officiellement gagnés, les gestes, les temps et statuts de fin ; puis le total sur les 136 niveaux attendus, après vérification de ce catalogue, et le commit exact testé. Aucun score final nouveau ne sera publié en l’absence d’exécution qualifiée. SS08 n’est pas ajouté à ce rejeu final par cet avenant.

## 10. Échecs réduits, divulgation et réserve fraîche

Les scènes, graines, solutions et traces de réserve restent privées. Après évaluation, un échec réduit peut être transmis pour orienter une correction, à condition d’enregistrer sa divulgation avant transmission. Lorsque c’est suffisant, privilégier un témoin analogue construit à partir du développement.

Une réduction ne rend pas automatiquement un cas non révélateur. La portée divulguée est classée : cas particulier, combinaison d’effets ou famille de règles. Le périmètre ainsi exposé passe irréversiblement au développement. Si la réduction enseigne la règle d’une famille entière, remplacer seulement le cas ne suffit plus à revendiquer cette famille comme absente du développement.

Avant le prochain candidat, remplacer la portée révélée par une réserve fraîche, contrôler sa séparation et publier un nouvel engagement. Les familles R05–R08 et C05–C08 constituent la réserve intégrale constituée pour la suite ; leur fraîcheur est elle aussi contrôlée à ce moment, sans présumer qu’une absence de divulgation suffit à garantir leur disjonction avec un développement ultérieur.

Les anciens scellements et résultats restent immuables. Une réserve épuisée ou recouverte par le développement bloque le cycle concerné jusqu’à un nouveau scellement ; elle n’autorise pas à réutiliser un cas divulgué comme preuve indépendante.

## 11. Relais SIC SYNC

Le relais public contient les effectifs, agrégats par famille, SHA complets, empreintes, états de qualification et verdict. Il distingue effectifs prévus, cas certifiés, exécutions réelles et résultats vérifiés. Les données privées et les identités des jeux natifs réservés n’y figurent pas.

Le reçu de scellement de C02 doit précéder l’acceptation de toute nouvelle correction à évaluer. Le canal de relais adressable et son accusé de publication sont conservés ; un message dans le dépôt ne vaut pas livraison dans une autre conversation inaccessible.

## 12. Empreintes et vérification du scellement

Les empreintes de fichiers, d’archives et de corpus compressés sont des SHA-256 des octets exacts. `sourceSnapshotSha256` désigne le SHA-256 du manifeste de sources en JSON canonique : clés d’objet triées, UTF-8, aucun espace superflu, sans saut de ligne final. La signature Ed25519 du reçu porte sur le JSON canonique de tous ses champs sauf `signature` ; `signedCanonicalSha256` engage ces mêmes octets. Les empreintes individuelles des corpus et les effectifs figurent dans le reçu public. Les recettes, tables, politiques, trajectoires et coûts propres aux témoins de l’oracle restent privés.
