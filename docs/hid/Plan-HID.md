# HID · Transmettre à GSA une distinction humaine vérifiable

Plan de travail proposé · version 1 · branche de référence `feat/gsa-world-models`

**Premier objectif.** Sur une situation rejouée, Yannick désigne ce que l’agent omet, formule une attente et explique comment départager deux interprétations. Codex lui restitue la distinction. GSA l’éprouve ensuite sans aide sur une autre situation. On doit pouvoir retrouver la remarque à l’origine d’une prévision, constater son utilité ou sa réfutation, puis retirer sa contribution sans effacer les observations indépendantes.

**Décision d’architecture.** Démarrer la collecte en parallèle d’AN289–291. HID porte le dialogue, la provenance, la traduction en propositions et le retour à l’enseignant. AN289–312 porte les mesures, l’épreuve des modèles concurrents, la mémoire et l’autorité du pilote. Un seul graphe et un seul protocole d’évaluation. Le fonctionnement autonome reste possible sans Codex.

## 1. Références figées

| État | Usage |
|---|---|
| [Pilote a1080830](https://github.com/yannick-fontan-1981/sra-playground/commit/a1080830693074ab978088c2a6eb863c71def346) et [qualification 05ba4b49](https://github.com/yannick-fontan-1981/sra-playground/blob/05ba4b490f1cc0636006eb6b991911330697018d/docs/diagnostics/gsr-algebra/cooperation/integration/AN228c-RAPPORT.md) | AN228c actif, 147 crédits sur 923, 269 niveaux tentés, 8 722 gestes. Les 654 niveaux non atteints restent hors de la revue native disponible. |
| [Première passe AN288 · 847167cd](https://github.com/yannick-fontan-1981/sra-playground/blob/847167cdf5620ce82f67f768559fa7a18ca4ec6b/docs/diagnostics/gsr-algebra/cooperation/integration/AN288-PREMIERE-PASSE.md) | 14 familles, 28 cohérences, 443 contrats. Les expériences hors ligne ne changent pas le joueur. |
| [Plan AN289–312 · c7d8dbf1](https://github.com/yannick-fontan-1981/sra-playground/blob/c7d8dbf1d028820e72ec49158c4c381a9a6803a6/docs/diagnostics/gsr-algebra/cooperation/integration/AN289-312-PLAN.md) | Feuille de route du moteur. AN302 est le point d’entrée commun des propositions. AN311 reste conditionnel. |
| Atelier local AN216b | Réutiliser l’ergonomie. Conserver ses annotations dans un espace séparé. Les anciens numéros de geste ne désignent pas automatiquement les mêmes situations. |

**Vérification réalisée pour ce plan.** Sous Node 24.22.3, exécution de `node an288.mjs` depuis `docs/diagnostics/gsr-algebra/cooperation/integration` sur les fichiers figés d’AN288. Le programme retrouve à l’identique les fichiers de transfert et des contrats. Il relit 137 jeux, 80 groupes, 37 430 occurrences de cohérence, 13 124 sondes et 9 204 verdicts interprétables. Ce contrôle vérifie le bilan archivé. Il ne relance pas les parties.

Le score de Brier de la cohérence seule était de 0,08534 contre 0,08821 avec le voisinage sémantique. Le second modèle a donc accru l’erreur sur cette cible. Ces valeurs concernent l’avis du juge historique. Il faudra établir une référence propre à chaque conséquence physique ou décision testée. Une proximité structurelle sert à chercher des exemples. Son utilité pour décider reste à démontrer.

## 2. Les huit lots HID

Chaque ligne est une unité de reprise. La dernière colonne donne la démonstration attendue. En cas d’échec, conserver la trace, le motif et le dernier état vérifié.

| Lot | Appui dans AN | Travail et livrable | Critère de sortie |
|---|---|---|---|
| HID-01 · Rejouer | AN289–291 | Importer les événements AN228c. Résoudre les 50 références du manifeste. Rejouer les commandes depuis L1 avec la graine et la version d’origine. Capturer les plateaux et leur historique public. | Sur CAVA, retrouver les 12 gestes du L2 après le L1. Pour chaque cas pilote, comparer les empreintes avant et après. Tout écart bloque l’annotation factuelle du cas et apparaît dans le registre. |
| HID-02 · Dialoguer | HID-01, AN289–291 | [Conduire la séance dans le chat](HID-02.md). Insérer le plateau, distinguer les objets, le geste, les alternatives et les inconnues. Permettre l’encadrement de zones et la liaison entre deux instants. | Yannick peut parcourir le préfixe, répondre librement, passer, reprendre et révéler la suite. Son texte initial reste intact. Modifier le résultat caché ne change rien à l’écran avant décision. |
| HID-03 · Formaliser | HID-02, AN292–294 | Séparer constat, attente, rival, principe, proposition de geste et doute. Restituer la reformulation de Codex avec les références et demander seulement la précision qui change le test. | Une même phrase produit une attente et un principe reliés. L’auteur peut les corriger séparément. Une lecture concurrente, une abstention et une interprétation refusée restent consultables. |
| HID-04 · Orienter | HID-03, AN295–297 et AN302 | Chercher si la capacité existe, si ses entrées sont observées, si elle est appelée et si elle pèse dans le choix. Dédupliquer les dossiers et proposer une correction ou un chantier. | Démontrer un savoir déjà disponible, une liaison manquante, une nouvelle notion en attente et un raccourci ciblé rejeté. Aucune proposition ne change une commande en production. |
| HID-05 · Faire varier | HID-03, AN298–300 | Retrouver des cas contrastés par rôles, intervention et dépendances. Autoriser Yannick à joindre une scène, à la dessiner ou à en décrire une autre. Cacher la suite avant son verdict. | Le dossier relie deux transferts distincts, un faux ami, un cas ambigu et une contradiction. Préciser les cas encore introuvables. Aucun exemple montré ne reste dans la réserve aveugle de cette version. |
| HID-06 · Distiller | HID-04 et 05, AN301–306 | Transformer une proposition confirmée en hypothèse déclarative ou en opération de raisonnement testable. Garder sa filiation, sa version, ses préconditions, ses dépendances et son juge. | Reproduire une prévision depuis les seules perceptions publiques. Exécuter le principe à blanc. Comparer au parent et à l’induction seule. Retirer une source, restaurer le journal et vérifier les faits survivants. |
| HID-07 · Mesurer le transfert | HID-06, AN307–310 | Geler le candidat, les critères, les coûts et les groupes. Évaluer d’abord sur données réservées, puis en observation passive dans le moteur. | Publier les erreurs, les abstentions, les faux déclenchements et la dispersion par groupe. En mode passif, la séquence des commandes, les états et les crédits doivent rester ceux du témoin. |
| HID-08 · Décider et restituer | HID-07, AN311–312 | Si l’épreuve précédente est favorable, comparer les variantes actives. Présenter à Yannick la première décision modifiée, le retour et le coût. | Pour chaque contribution, décider de l’activer dans son domaine vérifié, la maintenir en observation, la scinder, la réfuter ou la retirer. Démontrer le retour au témoin. Indiquer explicitement si l’essai actif n’a pas eu lieu. |

**Chemin critique.** 01 → 02 → 03 → 04 et 05 → 06 → 07 → 08. Dès 01, figer les groupes et préparer les tests de non-divulgation. Si AN302 n’est pas prêt, les dossiers de 04 restent en attente et la revue humaine de 05 avance. Si les objets sont mal appariés, conserver la remarque comme exemple perceptif et signaler exactement la mesure manquante.

## 3. Une séance type avec Yannick

1. **Avant le geste**, afficher le plateau stable, le contexte utile et, si nécessaire, les images intermédiaires. Une image d’animation n’ouvre pas artificiellement une nouvelle décision. La revue exhaustive reste disponible. Le mode guidé privilégie les hypothèses en désaccord, les retours inattendus et les décisions coûteuses. Un mode libre permet à Yannick de parler avant de voir la lecture de GSA.
2. **GSA expose son état.** Montrer séparément les observations, les interprétations, le but, les attentes horodatées, les inconnues, le geste retenu et la preuve de ce qui l’a motivé. Afficher « raison non consignée » si la trace ne permet pas de conclure. Une question issue d’AN288 après coup porte la mention « analyse rétrospective ». Codex ne peut l’attribuer au joueur AN228c.
3. **Question à chaque décision.** « Est-ce tout ce que tu vois ? Que comprends-tu autrement ? » Réponse libre ou « Rien à ajouter », « Je ne sais pas », « Passer ». Une absence de réponse ne donne aucune preuve. Si Yannick propose un autre geste, demander quel résultat il espère et ce qui le détromperait.
4. **Avant de révéler le retour**, figer la réponse originale, la version reformulée, les points ou régions désignés, la prédiction et l’horizon. Si la réponse arrive après révélation, la classer comme explication rétrospective. L’affichage d’une frame suivante marque toute transition déjà révélée par cette navigation.
5. **Après le geste**, comparer les prédictions à une observation indépendante. Une action alternative ouvre un rejeu séparé depuis le même préfixe vérifié. Tant qu’elle n’a pas été exécutée, son effet reste inconnu. Aucun résultat de la trajectoire principale ne lui est imputé.
6. **Retour à l’enseignant.** « Voici ce que j’ai compris de ta remarque. Est-ce fidèle ? Dans cet autre jeu, est-ce encore valable ? Quel détail ferait changer ta réponse ? » Si Yannick change la formulation après observation, créer une nouvelle version et chercher d’autres tests réservés.

### Cas de référence à ouvrir en premier

**CAVA L2, geste 4, ticket `solo/11`.** Le pilote suit une visite. Que permet de conclure le contact si l’acteur masque la marque ? Ouvrir ensuite le geste 5 (`solo/12`), puis les gestes 7 et 8. Masquer les observations futures dans la séance. Les points ci-dessous sont une proposition pédagogique pour le concepteur.

- **Attente sur le monde.** Une visite peut modifier un état durable. Une marque temporairement cachée peut aussi redevenir visible.
- **Principe de raisonnement.** Si l’intervention masque le témoin, différer le verdict jusqu’au premier instant où ce témoin est lisible, avec identité et repère comparables. En l’absence de lecture fiable, rester indéterminé.
- **Conséquence sur l’action.** Si la visite est étayée, éviter un détour redondant. Si la marque revient, rouvrir l’hypothèse de présence. Si les deux lectures conduisent au même geste, chiffrer l’intérêt d’attendre.
- **Objection utile.** L’objet qui découvre la marque peut lui-même provoquer le changement. Comparer un déplacement sans contact et, si possible, une seconde visite à durée équivalente.

AN228c dispose déjà d’un contrôle après départ dans CAVA. Ce cas vérifie que HID retrouve un mécanisme connu. Le premier résultat nouveau à chercher est sa réutilisation face à une autre forme d’occultation. Ne pas recréditer à HID la victoire de CAVA L2.

**Deuxième fil, plus difficile.** Pour deux objets qui avancent ensemble, distinguer liaison solidaire, transport, simple voisinage et changement de repère. Vérifier le fond, puis rechercher une séparation et un nouveau mouvement. Si aucune séparation n’est accessible, différer le verdict. Un exemple simulé reste étiqueté comme tel. La présence de C07 ou C27 ne prouve aucune solidarité physique.

## 4. Contrat entre l’atelier, Codex et le moteur

| Registre | Informations minimales | Autorité |
|---|---|---|
| Épisode | Version, groupe, graine, ticket, préfixe, images et empreintes, gestes accessibles, objets et identités concurrentes. | Sert à reproduire. Les identifiants du jeu restent hors de la règle. |
| Décision | État disponible avant action, raisons documentées, attentes, alternatives, coûts et geste. Séparer le retour et son instant. | Le moteur signe sa propre trace. L’explication de Codex reste liée à ses sources. |
| Enseignement | Auteur, texte original, instant de saisie, exposition antérieure au résultat, régions ou périodes désignées, corrections et accord sur la formulation. | L’enseignant confirme le sens de ses propos. Cette confirmation ne valide aucun fait physique. |
| Proposition | Type, relation ou opération, rôles variables, conditions, exceptions, alternative, prévision, unité, délai, témoin, critère de réfutation, suite envisagée, parents et statut. | Candidat sans autorité. Les suggestions ajoutées par Codex gardent une source distincte. |
| Épreuve | Version du candidat, épisode indépendant, prévision déposée, intervention réalisée, mesure, verdict, coût, dépendances et motif d’abstention. | Le juge de la tâche lit les observations publiques. Un avis humain reste une annotation séparée. |
| Adoption | Domaine testé, gain, échec, mécanisme retiré pour comparaison, décision et version de repli. | Seul le chemin qualifié peut influencer le pilote. |

**Branchement proposé.** Le client local enregistre les observations et contributions dans un journal versionné, exportable en JSONL. Un importateur Codex lit d’abord les fiches dont le résultat est masqué, produit des propositions et écrit ses questions dans un journal de réponses. L’interface montre les différences et recueille les corrections. Un traitement par échange de fichiers suffit au pilote. Une connexion directe peut ensuite réutiliser ces formats. Le code de décision n’a accès ni au texte brut ni aux résultats cachés.

**Frontière AN302.** Aujourd’hui, `principle()` dans `src/gsa/world-contrast.mjs` accepte uniquement une relation connue et une origine `human`, `llm` ou `induction`, et renvoie `pending: true`. Conserver ce filtre. Faire vivre la fiche riche hors du moteur, puis ne transmettre que la projection autorisée. Si un concept ou un opérateur manque, ouvrir un chantier typé. Une phrase humaine ne devient jamais du code exécutable par simple import.

**Répartition des connaissances.** Les concepts et relations vont à l’ontologie et aux familles de modèles. Les mesures et les liaisons relèvent de la perception. Les principes d’enquête deviennent des opérations avec préconditions, résultats et tests. `KnowledgeTree` indexe des expériences transférables par rôle et contexte. `WorldEvidence` et `Beliefs` suivent les preuves et leurs dépendances. Une correction peut rétracter des conclusions dérivées tout en conservant une observation indépendante.

### Comment trancher entre modification directe et chantier

1. Si le mécanisme est déjà présent, identifier son premier point de rupture parmi perception, liaison, appel, choix et vérification. Conserver un exemple de régression si la demande est déjà satisfaite.
2. Si une condition observable manque à un mécanisme existant et que le juge est disponible, proposer une modification isolée sur branche expérimentale avec test susceptible de la faire échouer. Le terme « directe » concerne la vitesse de préparation du correctif. Les critères d’activation restent communs.
3. Si le concept, le capteur, le principe ou le juge manque, ouvrir un dossier regroupant les cas concordants et opposés. Le prochain travail est le premier manque vérifiable. Une proposition visant un jeu, une couleur absolue, un emplacement fixe ou une suite de commandes reste un exemple d’enseignement à reformuler.
4. Si les observations ne permettent pas de départager les hypothèses, conserver le désaccord. Documenter le prochain contexte qui rouvrirait l’enquête. Un retour hors des deux prévisions est une occasion de proposer un troisième modèle.

## 5. Pilote de 50 décisions

Le fichier [HID-50-cas.json](HID-50-cas.json) contient cinq références par jeu, sans résultat. Les 50 références sont uniques et vérifiées dans les événements actifs de l’archive AN228c. Le contenu des plateaux reste à recapturer ou à vérifier en HID-01. Le manifeste constitue une file de revue, pas un jeu de résultats déjà annotés.

| Jeu | Groupe | Raison de la sélection |
|---|---:|---|
| CAVA | 39 | Vérification différée d’une visite et continuité du plan |
| SS09 | 42 | Poussée, transfert, superposition et contact |
| DAME | 55 | Comparer une réduction attendue et son arrivée |
| HOLE | 34 | Questionner ce qui rend un exemple réutilisable |
| LS20 | 66 | Examiner les contacts et les relations suggérées par C07 ou C06 |
| DIM2 | 68 | Séparer rôle, position permettant l’action et couplage supposé |
| TICT | 73 | Examiner le coût d’une enquête, dont le détour connu de L2 |
| REWI | 17 | Distinguer répétition utile, contraste et changement de stratégie |
| UPST | 47 | Comparer une investigation de rôle et une sonde induite |
| AMZE | 75 | Tester l’explication et l’abstention sans verdict de cohérence interprétable |

**Réserve.** Les dix groupes choisis englobent 64 jeux. Les 73 jeux des 70 autres groupes constituent une réserve potentielle. Vérifier l’historique d’exposition, notamment les annotations AN216b, avant de parler de nouveauté. Pour chaque proposition, exclure de la réserve tout groupe utilisé pour l’inventer, la corriger, choisir un seuil ou suggérer une analogie. Une situation réservée montrée à Yannick passe en développement pour la révision suivante. Si l’historique est incomplet, annoncer un transfert intergroupes rétrospectif et ajouter des scènes inédites pour l’épreuve aveugle.

**Rythme proposé.** Commencer par cinq décisions de CAVA en une séance. Réviser l’ergonomie avant d’ouvrir les 45 suivantes. Regrouper les répétitions. Les 50 décisions ne constituent ni un quota de contributions ni un seuil de preuve. Les jeux complets restent accessibles à la revue après fixation des réserves. Les niveaux inaccessibles depuis L1 demandent des parcours supplémentaires distinctement identifiés, sans crédit autonome.

## 6. Évaluer une transmission

**Avant les tests.** Écrire ce qui devrait changer, la métrique principale, la marge acceptable, l’ensemble des cas éligibles, les budgets et la règle d’arrêt. Distinguer application correcte, non-application correcte, ambiguïté et contradiction. Le cas source et deux transferts distincts avec variations de forme, couleur, position et commande constituent un test minimal de mécanisme. Le bilan sur familles réservées établit sa portée.

| Question | Comparaison | Résultat à publier |
|---|---|---|
| Codex a-t-il conservé l’idée ? | Texte initial, reformulation, corrections et accord de Yannick | Ajouts, pertes de sens, objections et temps humain par contribution retenue |
| L’anticipation est-elle meilleure ? | Persistance, cohérence seule, absence de transfert, relations permutées, modèle parent, induction seule et apport humain | Même cible et mêmes opportunités. Erreur de position ou de délai dans son unité, Brier pour un événement binaire, couverture, abstentions et dispersion par groupe |
| Le principe a-t-il été réutilisé ? | Version avec et sans le principe, sur les mêmes situations | Première utilisation pertinente, abstentions justifiées, déclenchements abusifs, vérifications évitées, gestes et coût de l’enquête |
| Qu’est-ce qui a changé en jeu ? | AN228c, version passive, active et active privée de la contribution, depuis L1 sur 137 jeux à conditions égales | Premières divergences, actions, temps, gains, pertes, niveaux devenus accessibles ou inaccessibles et crédits sur 923 |

Si le moteur évolue entre-temps, ajouter le parent immédiat sans HID pour isoler l’apport. Distinguer la reformulation par Codex d’une idée nouvelle proposée par Codex. Pour attribuer un effet à la transmission humaine, comparer à une variante privée de cette contribution et de ses dérivés, à expérience et budgets égaux. Une amélioration hors ligne autorise un essai actif seulement si elle résiste aux témoins à couverture comparable. Une régression inexpliquée ou une comparaison incertaine maintient la proposition en observation. Prévoir une décision de retrait aussi simple qu’une activation.

## 7. Organisation et reprise

- **Yannick** apporte des distinctions, leur domaine de validité et des contre-exemples. Il confirme ou corrige le sens de ce que Codex extrait.
- **Codex** prépare les dossiers, cherche les capacités existantes, traduit les idées en hypothèses et tests, et présente les différences de comportement.
- **GSA** perçoit, prédit, agit et révise sans aide humaine dans les essais autonomes. Le banc de contrôle indépendant conserve les témoins et mesure le résultat.
- **Budget indicatif** de huit sessions de travail pour une première passe HID, avec deux à quatre reprises possibles. Cette estimation recouvre des travaux communs avec AN289–312. Elle ne s’additionne pas mécaniquement à l’estimation AN et ne garantit ni délai ni gain. Réévaluer après HID-02 et HID-05.
- **Organisation Git proposée** dans une branche HID issue de la tête vérifiée de `feat/gsa-world-models`, avec un point de synchronisation avant AN302. Conserver la revue, les schémas et les tests à part du moteur. À chaque lot, consigner commit, preuves, commande de reproduction, limites et lot ouvert. Appliquer les contrôles du dépôt à toute intégration moteur. Aucune fusion sur main ni publication pendant cette passe de recherche.

### Prompt de lancement HID-01

> Vérifie la tête distante de feat/gsa-world-models, les AGENTS.md et les travaux AN289–312 déjà réalisés. Lis AN288-PREMIERE-PASSE.md, AN289-312-PLAN.md, le plan HID et HID-50-cas.json. Ouvre une branche de travail dédiée issue de cette tête. Commence par contrôler les 50 tickets à partir du reçu actif AN228c et du registre des groupes. Réutilise le système de capture AN289 s’il existe. Rejoue CAVA depuis L1, contrôle le préfixe puis les 12 gestes du L2, sépare les données avant décision des résultats et vérifie que les retours futurs restent invisibles. Étends aux autres tickets. Produis le manifeste de parité, les anomalies, un cas lisible avant/après et une commande de reproduction. Préserve les anciennes annotations sans les importer automatiquement. Ne modifie ni le pilote ni ses choix. Sauvegarde les travaux sur la branche dédiée, sans fusion ni déploiement. Indique les cas prêts pour HID-02, ceux qui restent bloqués et le premier manque observable.

