# SRA-DIALOG-BIB — Intelligence conversationnelle symbolique

## D001 — Ouverture, 2026-12-19

Objectif : étudier les agents conversationnels dont le raisonnement est symbolique et dont l'exécution ne dépend d'aucun réseau neuronal. Distinguer les systèmes purement symboliques, hybrides, et les simples règles de dialogue. Les LLM peuvent assister la construction sans être requis à l'exécution. Relier les résultats à GSA (hypothèse {E07,S,C}), SIC, EBG, BCA et Inner Voice sans présumer leur équivalence ni leur originalité.

## Historique
1950–1965 : Turing, Logic Theorist, GPS, STUDENT, SIR. 1966 : ELIZA (motifs linguistiques, pas de modèle du monde). 1972 : SHRDLU (langage ancré, planification). Années 1970 : MARGIE, MYCIN, GUS, SAM, PAM. Années 1980 : Cyc et Soar (règles, apprentissage par chunking). Années 1990 : TRAINS/TRIPS, dialogue collaboratif et intentions. Années 2000 : GLAIR, OpenCog. Années 2010–2022 : Rosie, apprentissage interactif. 2023 : Longo et al., abductive–deductive cognitive chatbots, https://doi.org/10.1016/j.cogsys.2023.05.002 (à examiner).

## Inventaire initial
| Système | Sources | Statut et limites |
|---|---|---|
| Rosie | https://github.com/SoarGroup/rosie ; https://soar.eecs.umich.edu/rosie/ | BSD-3-Clause ; master affiché au 25 février 2022 ; agent d'apprentissage situé, langage restreint ; dépendances neuronales éventuelles à auditer par configuration ; pas de chatbot web public identifié |
| Soar | https://soar.eecs.umich.edu/ ; https://github.com/SoarGroup/Soar | Architecture cognitive ; version 9.6.5 annoncée sur site ; pas un chatbot complet |
| CHAT-80 | https://www.swi-prolog.org/pack/list?p=chat80 ; https://github.com/JanWielemaker/chat80 | MIT ; questions géographiques vers Prolog ; historique |
| Attempto | https://github.com/Attempto/APE ; https://attempto.ifi.uzh.ch/site/main.php?text=resources%2Fresources.html | Analyse de l'anglais contrôlé ; LGPL pour APE ; lexique GPL ; pas un agent général |
| OpenCog | https://github.com/opencog | AtomSpace annoncé actif en 2025 ; plusieurs anciens composants abandonnés ; architecture potentiellement hybride |
| Hyperon | https://github.com/trueagi-io/hyperon-experimental/ ; https://wiki.hyperon.dev/Hyperon_AI_Algorithms%2BMeTTa-NARS_%28Non-Axiomatic_Reasoning_System%29 | MeTTa, pré-alpha ; moteur symbolique, architecture globale potentiellement hybride |
| OpenNARS | https://www.opennars.org/ ; https://github.com/opennars/OpenNARS-for-Applications ; https://github.com/opennars/opennars-web | Raisonnement sous incertitude ; MIT pour ONA ; interface à tester |
| NARS-GPT | https://github.com/opennars/NARS-GPT | Hybride : GPT et embeddings à l'exécution ; exclu du périmètre strict |
| GOFAIGenAI | https://arxiv.org/abs/2507.13550 ; https://github.com/eduardogarrido90/GOFAIGenAI | 2025 ; distillation de connaissances LLM vers Prolog ; vérifier dépendances de chaque phase |

## Sources primaires Rosie
- Kirk & Laird, Interactive Task Learning for Simple Games (2014), https://web.eecs.umich.edu/~soar/sitemaker/docs/pubs/Interactive_task_learning_for_simple_games.pdf : apprend formulation des jeux par instruction, puis mobilise stratégies propres.
- Kirk & Laird (2019), Learning Hierarchical Symbolic Representations to Support Interactive Task Learning and Knowledge Transfer, référencé sur https://soar.eecs.umich.edu/rosie/
- Lindes, Mininger & Laird (2017), Grounding Language for Interactive Task Learning, référencé sur même site : Lucia, Embodied Construction Grammar.
- Mininger & Laird (2022), A Demonstration of Compositional, Hierarchical Interactive Task Learning, https://soar.eecs.umich.edu/rosie/papers/AAAI_22_Paper.pdf : réseau déclaratif de tâches compilé en règles procédurales par chunking, conditions, boucles, actions mentales et communicatives.

## Protocole
Pour chaque système : référence primaire, version/SHA, licence, dépendances de construction et d'exécution, architecture, représentation, inférences, apprentissage, dialogue, justification, incertitude, contre-exemples, limites, reproductibilité. Séparer déclaré, observé dans le code, reproduit expérimentalement et hypothèse. Ne pas assimiler langage restreint et dialogue généraliste. Ne pas conclure à l'originalité sur absence de résultat de recherche. Comparer apprentissage instruit et découverte autonome. Aucun système exécuté dans D001 ; inventaire non exhaustif.

## Lots
D002 Rosie/Soar/Lucia : audit des sources et plan d'exécution.
D003 : démonstration reproductible Rosie, si possible.
D004 : NARS et révision de croyances.
D005 : Hyperon/MeTTa et composition.
D006 : langage contrôlé, CHAT-80, Attempto.
D007 : recherche récente et antériorité, y compris systèmes non neuronaux moins connus.
D008 : synthèse comparative et protocole expérimental SRA.
Chaque lot court : lire AGENTS.md, vérifier branche distante, pousser documentation, donner SHA vérifié et prochain prompt. Ne pas modifier le moteur ni publier le site sans instruction.

## Prompt de reprise D002
Reprends yannick-fontan-1981/sra-playground, branche docs/sra-dialog-bib. Vérifie la tête distante, lis AGENTS.md et docs/diagnostics/sra-dialog-bib/README.md. Étudie Rosie, Soar et Lucia à partir des articles 2014, 2017, 2019, 2022 et du code public. Identifie les fichiers et règles effectifs de compréhension, dialogue, planification, chunking et explication. Audite les dépendances neuronales par configuration. Recherche un mode texte ou simulé exécutable sans robot et donne les commandes vérifiées ou les blocages. Compare à SIC, GSA, EBG, BCA et Inner Voice sans présumer d'équivalence. Consigne sources, SHA externes, limites et statut des preuves. Pousse un petit rapport D002.md et actualise le point de reprise. Termine par le SHA distant et le prompt D003. Ne modifie pas main ni le site.

## Reprise D002a
Lecture architecturale sauvegardée dans [D002a.md](D002a.md). D002 reste ouvert : reprendre D002b (audit du code et dépendances) selon le prompt en fin de D002a.

## Reprise D002b
[Audit initial des interfaces et tests](D002b.md). Mode CLI et domaine interne confirmés statiquement ; reprendre D002c pour dépendances, règles et reproduction.

## Reprise D002c
[Dialogue et mémoire](D002c.md) : circuit Java et sorties de référence inspectés ; reprendre D002d pour productions, dépendances et exécution. Nouveau candidat smem-question-answering.

## Reprise D002d
[Productions, dépendances et SMEM QA](D002d.md) : trois SHA externes figés, démonstrateur QA à questions prédéfinies. Reprendre D002e pour origine cognitive des messages et protocole expérimental.

## Reprise D002e
[Principes cognitifs du dialogue](D002e.md). Lecture initiale Rosie terminée, reproduction D003 ouverte. Prochain lot D004a OpenNARS, sans modification moteur/main/site.

## Reprise D004a
[NARS et ONA](D004a.md) : SHA figé, fonctions de vérité et interface inspectées. Reprendre D004b pour inférences, provenance et contrôle.

## Reprise D004b
[Provenance, révision et contrôle ONA](D004b.md). Reprendre D004c : implications temporelles, décisions et tests natifs.

## Reprise D004c
[Anticipation et généralisation](D004c.md). Reprendre D004d : reproduction native et tests A-E.

## Reprise D004d
[Qualification partielle NARS](D004d.md) : clonage bloqué DNS, calculs isolés exécutés, qualification native ouverte. Prochain lot D005a Hyperon/MeTTa.

## Reprise D005a
[Hyperon, MeTTa et arbre de connaissances](D005a.md). Prochain lot D005b : instructions minimales, ontologies et graphe de provenance.

## Reprise D005b
[Minimal MeTTa et mémoire structurée](D005b.md). Reprendre D005c : définitions GSA et contrat de graphe.

## Reprise D005c
[Mémoire cognitive et rapprochement GSA](D005c.md). Prochain lot D005d : ontologies, acquisition de concepts et interface mémoire-dialogue.

## Reprise D005d
[Formation de concepts et invention de prédicats](D005d.md). Reprendre D005e : FCA interactive, ILP et banc de transfert.

## Reprise D005e
[Invention de prédicats et métarègles](D005e.md). Reprendre D005f : minimisation des métarègles, Playgol et FCA interactive.

## Reprise D005f
[Réduction des métarègles et Playgol](D005f.md). Prochain lot D006a : CHAT-80 et Attempto ; approfondissements mémoire ouverts.

## Reprise D006a
[Langage contrôlé et requêtes symboliques](D006a.md). Reprendre D006b : grammaires, anaphores, paraphrases et licences.

## Reprise D006b
[Analyse, portée et verbalisation](D006b.md). Reprendre D006c : SHRDLU, TRAINS/TRIPS et dialogue ancré.
