# SIC SYNC — C02 : réserve scellée, exécution non admise

**Scellement : `SIC-OP-20261128-02`, 28/11/2026 à 22:05:24 UTC−3 (`2026-11-29T01:05:24.268Z`).**

**Verdict à la publication : réserve constituée et certifiée ; comparaison SIC bloquée avant exécution. SS08–SS25 restent fermés.** Les résultats comparatifs de ce nouveau cycle sont non mesurés : aucun gain, perte, arrêt mural ou taux de commandes illégales n’est inventé.

## Identités et antériorité

| Rôle | Identité |
| --- | --- |
| Base initiale C02, désignée à partir du point de départ de Yannick | `a4c62cc70ea41f1046983212e0ae4e61c54a7927` |
| Référence historique C01 conservée | `20433007224accc36e3d7976696d9ee7a783a227` |
| Dernier candidat déjà lu avant cette préparation | `b408009aadc4663056208970e2ee999186226fcc` |
| Nouveau candidat accepté pour exécution | Aucun |
| SHA ayant fait l’objet d’une nouvelle campagne SIC | Aucun |

C02 a été construit après l’audit de b408009a, avant la lecture des corrections suivantes. Les seules informations consultées pour a4c62cc7 pendant la préparation sont ses métadonnées Git. Le protocole ne transforme ni ce point de départ ni un candidat reçu en moteur qualifié. Chaque future promotion du prédécesseur actif sera explicite et journalisée.

Les sources anciennes examinées pour le contrat historique ont le même arbre `src` que la référence 204330 : `401f4046ff47087b627ec5022d291db343cfc26d`. Aucun test final ni scène SS08–SS25 n’a été ouvert pour cet audit statique.

## Effectifs scellés

| Groupe | Familles actives | Positifs actifs | Familles entièrement gardées pour la suite | Positifs futurs | Négatifs, actif + futur | Paires irréductibles, actif + futur |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| Familles de règles | R01–R04 | 256 | R05–R08 | 256 | 32 + 32 | 32 + 32 |
| Combinaisons d’effets | C01–C04 | 256 | C05–C08 | 256 | 32 + 32 | 32 + 32 |
| Total C02 | 8 | 512 | 8 | 512 | 64 + 64 | 64 + 64 |

Chaque famille contient 64 positifs, 8 négatifs et 8 paires. Il y a **1 280 unités**, réparties en **640 actives** et **640 futures**. Les positifs comportent quatre mondes compatibles avec l’observation initiale ; les négatifs et paires en comportent deux. Total : **4 608 mondes**, dont **4 096 mondes positifs**.

La normalisation vérifiée donne **1 024 structures positives distinctes**, invariantes aux noms, graines et permutations de contrôle. Sa portée est le gabarit causal typé du corpus. **La disjonction avec le développement externe reste à qualifier à partir d’un registre complet et audité.** La conservation de familles entières pour le cycle suivant est une séparation interne vérifiée, pas une attestation de leur absence de tout développement externe.

Le scellement antérieur reste inchangé :

| Primitive C01 | Positifs actifs | Remplaçants | Négatifs | Paires irréductibles |
| --- | ---: | ---: | ---: | ---: |
| P05 | 2 000 | 400 | 200 | 200 |
| P07 | 2 000 | 400 | 200 | 200 |
| P14 | 2 000 | 400 | 200 | 200 |

Aucun cas C02 ne remplit un second quota C01. La sélection native privée antérieure — six familles mécaniques et 36 niveaux — reste liée à son manifeste scellé ; elle n’a pas donné lieu à une nouvelle campagne.

## Vérifications effectuées

- **32 tests opérateur réussis**, avec rejet d’altérations de durée, d’observation, d’état et de structure.
- **1 280 unités régénérées** à partir des recettes et sources figées ; certificats recalculés et index, quotas, partitions et signatures revérifiés.
- **17 652 272 transitions** contrôlées à la construction, puis de nouveau à la relecture, par un interpréteur distinct du générateur.
- Politiques positives rejouées dans **4 096 mondes**, à partir des seuls retours publics ; les certificats restent privés.
- **128 négatifs** prouvés insolubles dans chacun de leurs mondes, sous budget.
- **128 paires** individuellement solubles, sans politique publique commune gagnante ; bisimulation de tous leurs préfixes communs non terminaux vérifiée, durées comprises.
- **6 144 séparations informatives** vérifiées entre les mondes des positifs.
- Huit types d’occasions d’acquisition, d’attribution, de réemploi et de mesure préenregistrés : **2 048 occasions par type dans le lot actif**, et autant dans le lot futur. Ces types se chevauchent et ne sont pas additionnés en un score.

Ces vérifications établissent la résolubilité du corpus dans son interface publique scellée. Elles ne constituent ni une exécution autonome de SIC ni une victoire officielle native. Une projection différente vers le pack strict doit préserver les observations accessibles, les commandes et leurs coûts pour être admise.

## Conditions de comparaison

Les limites simulées restent **64 gestes, 12 000 états explorés et 10 000 ms murales par monde et par bras**, avec 30 000 ms de démarrage froid séparé, un worker, un cœur logique et 1 Gio de mémoire. Attentes, observations payantes, essais, préparation et gestes de préfixe sont facturés.

Le candidat est comparé à la version active précédente désignée ; la référence historique demeure un bras de contrôle lorsqu’elle diffère. Les états initiaux, objectifs, commandes, mémoires et flux d’aléa sont identiques. Les résultats primaires sont conservés ; chaque gain et perte vérifiés déclenchent deux rejeux supplémentaires. Chaque gain reçoit également une ablation de la seule preuve ou capacité invoquée. Le premier écart exécuté, son vrai retour, sa conséquence et son coût sont enregistrés privément.

Les arrêts muraux, résultats non vérifiables et blocages d’admission ont des catégories distinctes. Une mesure inexistante n’est pas exigée dans une paire irréductible : le bilan y distingue reconnaissance de l’incertitude, abstention et pari. Une affirmation sans preuve exportable n’est pas créditée comme acquisition vérifiée.

## Blocages concrets avant remise d’une scène réservée

| Condition | État au scellement et pièce nécessaire |
| --- | --- |
| Disjonction du développement | Registre complet des cas, familles et combinaisons utilisés, lié aux sources de chaque bras, avec normaliseur audité ; contrôle chez l’opérateur. |
| Capsule publique du véritable SIC strict | Adaptateur commun lié aux artefacts exacts, conservation des observations et des coûts, tickets et dernier retour acquitté après réconciliation réelle. Une famille V6 construite qui décide à la place du pack ne qualifie pas ce bras. |
| Compteur extérieur complet | Débit préalable de tout état effectivement examiné, y compris racines, buts, états invalides, recherches imbriquées et reprises ; quota d’épisode partagé dans tous les bras. La démonstration antérieure P07/P09 ne qualifie pas P05/P14 ni le pack entier. |
| Confinement | Hôte qualifié avec preuves de séparation des données privées, du système de fichiers, du réseau, des processus et des ressources, liées aux images et capsules exactes. Aucun hôte d’évaluation C02 n’est qualifié ; Docker et Podman sont absents de l’environnement local examiné. |
| Continuité et horloges | Contrat exécuté sur le SHA admis, préfixes et effets physiques contrôlés depuis N1 ; runner final à 180 000 ms actives explicites, plafond de recherche et watchdog mural distinct, traitement de RESET/UNDO et du dernier retour documenté. |

Le [contrat de capsule antérieur](https://github.com/yannick-fontan-1981/sra-playground/blob/9d5bb110ba636701e15fe9e452db04d3ace2a6e9/docs/diagnostics/sic-operateur-independant/2026-11-28/admissibilite-b408009a/CONTRAT_CAPSULE.md) reste applicable, avec les précisions de [PROTOCOLE_C02.md](PROTOCOLE_C02.md).

## Condition de réouverture du test final

Un **même SHA** doit gagner des niveaux natifs supplémentaires dans **au moins deux familles mécaniques réservées distinctes**, à budget égal, avec reproduction, sans victoire perdue contre le prédécesseur actif ni la référence historique, sans commande illégale et avec résultats vérifiables. Deux présentations du même jeu comptent pour une mécanique. La continuité historique doit aussi être vérifiée.

Le contrôle statique de l’ancienne commande `test:sic-continuity` sélectionne SS01–SS07 et 19 jeux sources ; il ne sélectionne pas SS08–SS25. Ce constat permet de préparer un contrôle historique sans ouvrir le test final ; il ne vaut pas réussite de ce contrôle.

Le rejeu demandé sera SS09–SS25 depuis N1, SIC strict, un worker par jeu, parcours chronologique, **160 gestes et 180 secondes actives par niveau**. L’ancien runtime compte les opérations chronométrées et les durées retournées par l’hôte ; ses défauts et son watchdog mural n’établissent pas automatiquement le plafond demandé. La campagne finale devra suivre GitHub Actions et publier couverture, résultats par jeu, total sur 136, SHA exact, temps mural, pic de lots et durée cumulée.

**Aucun nouveau score n’est publié. Le dernier score officiel rapporté par Yannick reste 0/136.** Il n’est pas transformé en résultat de ce cycle ni rattaché à un nouveau SHA sans reçu d’exécution.

Après une évaluation qualifiée, tout contre-exemple divulgué passe au développement. La portée révélée — cas, combinaison ou famille — sera retirée et remplacée par une réserve fraîche avant le prochain candidat.

## Empreintes principales

| Objet | SHA-256 |
| --- | --- |
| Manifeste privé C02 | `395750125ffa40d93d3b254dec04f653d53af79299f7d077218f6554ef4d8c7a` |
| Archive chiffrée C02 | `7befcc6c7ad628b47802f03d7cdbfda4898cdd20f4cf40cae3bc6b237e3d8ba7` |
| Manifeste canonique des sources | `f43a0240c557276b05ec6b2b46d6cc3d6bd1c09ba7102de275ceb439077ae48e` |
| Relecture exhaustive, fichier | `e1377e890eef0d503c5f73e2538a1d74f46a251c5596151e6978ce63f7407be6` |
| Manifeste natif C01 conservé | `655c74ba4b1d5ceafe02fefe2122ee7df39ff7a96b31382df705470a44edeb30` |

Le [reçu signé](SCELLEMENT_C02.json) fournit les empreintes de chaque corpus, les effectifs par famille et les autres engagements. `SHA256SUMS` vérifie les fichiers publics. Les cas, graines, solutions et traces restent dans le paquet privé chiffré de l’opérateur.
