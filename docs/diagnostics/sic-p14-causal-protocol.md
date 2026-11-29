# P14 — causes temporelles, preuve consommée et premier cycle de correction

## Base, destination et portée

Le lot part exactement de `a4c62cc70ea41f1046983212e0ae4e61c54a7927`, sur `feat/sic-p14-causal-cycle-20261128`. Il reste distinct du lot P14 de 8 000 situations fondé sur `20433007` et du lot P07. Aucun contenu de SS08–SS25, ni réserve externe, n’est utilisé. Les seuls jeux natifs sélectionnés sont EVAS et G50T, depuis L1 et avec leurs plafonds d’origine.

La base possède déjà des périodes observées, des pulses à deux contrôleurs et des contrôles causaux (`inferControlledPulse`, `bindControlledPulse`). L’extension ajoute un service P14 pour plusieurs causes compatibles, avec décision P09 et garde de traversée. L’alphabet et la géométrie du laboratoire sont déclaratifs. Cette expérience ne qualifie ni une nouvelle perception de pixels, ni l’acquisition de l’alphabet des commandes, ni le transfert complet à tous les jeux natifs.

## Rôle appris et condition de réemploi

Le rôle est la relation entre une commande, les poses de deux contrôleurs, le temps du jeu et une évolution observée. Une suite de retours datés élimine les causes incompatibles. Une prédiction n’est admise comme garde que si **toutes** les causes encore compatibles l’autorisent pour l’intégralité de la commande envisagée. L’observation du présent reste dans `observed` ; la prédiction future est un autre objet.

Chaque prévision contient son instant d’émission, les ticks visés, son dernier tick de validité, la commande conditionnante, les références antérieures consommées et ses hypothèses inductives. Un autre geste, une modification de contrôleur hors projection, un reset, un retour contraire ou la fin de validité révoquent son usage. Le sujet réconcilie après chaque commande. Si toutes les hypothèses du vocabulaire sont réfutées, il s’arrête explicitement plutôt que de déclarer une loi apprise.

Le vocabulaire est **le même dans toutes les situations** : délais 1–8, périodes 2–12, largeurs 1–6, services de file 1–6, deux contrôleurs. Ce sont des bornes de capacité publiées, pas les paramètres vrais du scénario. Les causes compatibles qui restent multiples demeurent des hypothèses ; une route sûre commune ne prouve pas une cause unique.

## Sept familles indépendantes

Le générateur produit 84 situations structurellement distinctes, 12 par famille, et 14 diagnostics de budget séparés. Les paires ambiguës portent le total positif à 96 mondes, sans constituer des situations supplémentaires.

1. **Délai** : déclenchement puis ouverture différée persistante, même après relâchement.
2. **Maintien** : le relâchement annule la préparation temporelle ou révoque l’ouverture.
3. **Période** : fenêtre autonome, dont la phase ne dépend pas des contrôleurs ni du reset.
4. **Expiration** : durée relative à la création ou au renouvellement ; expiration stricte pendant une traversée.
5. **File** : demandes des deux contrôleurs servies FIFO ; une pose identique peut produire un nouvel événement.
6. **Retours intermédiaires** : progression observable, porte partiellement masquée et inspection accessible.
7. **Ambiguïté causale** : même interface et même observation initiale, effet après délai ou seulement à la commande active suivante.

La graine maître est `26112814`; la graine d’une famille d’indice i vaut `(seed ^ Math.imul(i + 1, 0x9e3779b9)) >>> 0`. Les identifiants opaques, ordre de présentation et permutation des contrôleurs sont éliminés de la signature structurelle. Les variations cosmétiques sont vérifiées hors quota. Le contrat des lois est [schema.md](../../scripts/sic-p14-causal/schema.md).

## Budget et oracle

Un cas positif autorise 48 commandes, 96 ticks et 100 000 états de recherche cumulés. Les retours intermédiaires ne créent pas de commandes gratuites. Les actions de préparation, de contrôle, d’observation et de reset consomment leur coût public. Un reset conserve le temps global et la préparation déjà exécutée.

Le simulateur, le simulateur des hypothèses du sujet et l’oracle ont trois implémentations séparées. L’oracle n’importe que `node:crypto`. Il certifie une politique réalisable : pour une paire indiscernable, un préfixe commun sûr produit d’abord des retours distincts, puis les branches peuvent différer. Les dépenses du préfixe restent dans les budgets des branches. Il rejoue aussi chaque trace produite par le sujet.

Un accès exige la traversée physique, ouverte avant et après chaque tick. Le score 1 du laboratoire est enregistré séparément. Un plan annoncé ne constitue ni une traversée ni une victoire de jeu natif.

## Cycle de correction et comparaisons

Deux vérifications distinctes sont conservées :

- **Contre-épreuve `optimistic-v0`** : même vocabulaire, mêmes retours et budgets, mais la proposition retient une seule cause compatible. Elle illustre les prévisions prématurées. Ce prototype appartient à ce nouveau lot ; il ne représente pas tout le SIC figé à la base.
- **Régression de renouvellement** : le mode `universal-before-renewal-fix` conserve la décision universelle mais reproduit le retrait erroné d’un `set(1)` lorsque la pose est déjà 1. Le correctif conserve cette commande quand elle peut renouveler une expiration, enfiler une demande ou déclencher un effet armé. Aucune famille ni identité de jeu ne choisit le comportement.

La régression a un préfixe effectivement joué de 11 commandes. Au tick 16, les deux contrôleurs sont `[1,0]`, la préparation est terminée, la porte est fermée et les services FIFO `[2,4]` ont été identifiés par les retours. Il reste trois ticks. L’ancien filtrage observe jusqu’à épuisement ; la correction rejoue le contrôleur rapide, obtient son effet puis franchit au tick 19. La fixture et le test conservent les deux exécutions : [fixture](../../tests/fixtures/sic-p14-causal-renewal.json), [test](../../tests/sic-p14-causal-model.test.mjs).

## Ablation d’une preuve temporelle

Le retrait intervient au checkpoint d’une commande vraiment exécutée et vise **un retour historique cité**, antérieur à l’observation courante. Ses canaux deviennent inconnus pour le sujet ; référence, date, poses, préparation, reçu, préfixe physique et budget restent inchangés. La dynamique du monde n’est jamais changée.

Le sujet est reconstruit avec cette unique mesure supprimée, de façon à restaurer les hypothèses qu’elle excluait. Il n’a aucun indicateur « ablation ». Un contrôle reconstruit sans retrait doit reproduire exactement le parcours original. L’oracle exige ensuite une autre commande **réellement jouée**, l’absence de réemploi de la preuve retirée et le même budget restant. La suite est exécutée jusqu’au franchissement ou à l’épuisement ; une réparation réussie reste une issue valide, distincte d’un accès perdu. Les tentatives sans changement sont conservées.

## Mesures et indiscernabilité

- Première prédiction utile : prévision émise avant son retour, consommée par la traversée, une suspension explicite ou un trajet P09 contenant une traversée. Une prévision expérimentale accessoire ne suffit pas.
- Fenêtre ratée : intervalle où une traversée préparée et abordable aurait effectivement tenu, puis qui se ferme sans être utilisée.
- Risque évité : traversée explicitement suspendue dont le contre-jeu au même checkpoint échoue dans le monde exécuté. Une attente générique ne suffit pas.
- Gestes, ticks du jeu, retours, états de recherche et temps mural sont distincts.
- Une prévision réfutée n’efface pas un franchissement ou score simulé obtenu ultérieurement. Les erreurs de preuve future, de date ou de rejeu restent des violations séparées.

Pour les paires qui restent indiscernables dans le budget, l’oracle publie l’expérience manquante et le préfixe sûr encore possible. L’agent conserve une préparation utile lorsqu’aucun achèvement ne peut tenir, même avec une porte supposée toujours ouverte. Les diagnostics négatifs ne complètent jamais le quota des cas résolubles.

## Validation native et publication

Deux scénarios construits, maintien et file, utilisent le même service à travers les tickets et scellements V6. Leur carte publique est adaptée à des commandes unitaires pour tenir dans l’alphabet du pont ; ils restent distincts des 84 situations et des scores EVAS/G50T.

Les témoins natifs ont deux rejeux chacun, base et candidat, avec un worker, une chronologie depuis L1 et les mêmes plafonds. Le protocole ne lance pas `npm run test:sic-continuity` : ce vérificateur importe un jeu réservé. Les tests ciblés autorisés sont publiés ; ils ne remplacent pas une qualification globale de continuité.

La campagne de 84 situations s’exécute dans GitHub Actions sur un SHA unique, en sept lots séquentiels. Les archives et empreintes sont conservées avec le bilan. Le code reste sur sa branche isolée ; aucune intégration à `main` ni publication Site ne découle de cette qualification de composant.
