# U769 · Attribution des décisions historiques

[Mandat permanent](GSA-distillation-bidirectionnelle.md) · [Registre](distillation/registre.md) · [Source H U722b](evidence/U722b-intact.json.gz) · [Rapprochement des déclarations](evidence/U769a-sources.json.gz) · [Sélection des paires](../../scripts/unified/historical-withdrawals.mjs)

## Observation préalable

Les observations A+B sont déjà ouvertes. Le contrôle de [U722b](U727-cloture.md) conserve les empreintes intégrales des décisions. La projection de travail en reprend les déclarations utiles, les affirmations effectivement associées à chaque résultat par identifiant, la relation du plan élu et le nombre d'alternatives. Les paquets originaux, décisions et gestes ont été contrôlés contre les empreintes avant projection. Il n'y a aucune nouvelle ouverture ni apprentissage à partir de ce relevé.

Sur 7 078 commandes, trois restaurations et 7 075 ensembles de prévisions donnent 62 036 affirmations. 43 005 accords, 11 700 démentis, 7 331 sans mesure. Les seules prévisions marquées comme intentions par le [mécanisme historique](../../src/gsa/factors/intent-observer.mjs) donnent 7 749 accords, 71 démentis et 133 sans mesure. La présence d'un tel marquage est partielle. En particulier, les attentes auxiliaires et la conclusion de victoire ne sont pas systématiquement des intentions.

Le [verdict global](../../src/gsa/factors/agent.mjs) donne priorité au crédit, puis à n'importe quel démenti. Parmi 5 277 commandes ainsi réfutées, 5 228 ont aussi un accord et 5 001 ont au moins une intention marquée avec toutes les intentions marquées concordantes. Cela interdit d'utiliser la proportion de réfutations globales comme taux d'erreur du plan. Il reste à montrer quelles distinctions changent l'action.

## Test fixé avant la première intervention

1. Reprendre les 40 départs natifs A+B, avec les mémoires, graines, budgets, politiques, exclusions et permissions ordinaires. Le témoin doit reproduire tous les gestes et chaque dossier U722b. Aucun autre jeu ou transformation. Aucune indication dans le moteur du jeu, d'une ouverture, d'un trajet, d'un rang ou d'un but. Processus séparé par entrée. La sélection et la collecte restent chez l'examinateur.
2. Pour chaque relation apparue au moins une fois dans un plan élu, refaire ce départ en retirant le seul droit de nomination correspondant par la commande expérimentale existante. Les relations sont sélectionnées à partir de l'historique, jamais à partir du gain du retrait. 26 relations, 67 paires dont six témoins d'accès. Tous les retraits sont fixés avant essai. Garder les reprises et les corrections possibles. Aucune intervention sur la commande de restauration.
3. Le [filtre](../../src/gsa/factors/relations.mjs) conserve les lectures et calculs, tout en pouvant modifier les autres propositions dépendantes de la liste admissible. Des décisions plus tardives peuvent réintroduire un plan hors de ce filtre. En particulier, la relation d'accès peut être construite après lui. Un retrait sans disparition de l'autorité sera signalé comme partiel ou inefficace. L'expérience ne démontre pas l'inutilité d'un calcul partagé s'il subsiste un parcours de secours.
4. Prévoir qu'au moins une relation se révélera nécessaire sur plusieurs départs, et qu'au moins une relation activée sera remplaçable. Relever les substitutions et les premiers écarts de geste ou d'arrêt avec leur préfixe public. Vérifier aussi chaque rejeu physique, les commandes de restauration, pertes de jeux, niveaux et coûts par comparaison. Une perte après intervention reste celle du témoin privé. Les écarts des retraits d'un même jeu ne s'additionnent pas. A et B conservent leurs recouvrements.
5. Les résultats ne serviront pas à choisir un spécialiste par identifiant. Les descendants restent à construire à partir de besoins publics dans un autre bras. Un mécanisme nécessaire au départ ne suffit pas à conclure à son transfert. Pas d'exécution du jury, aucun changement du contrôle U447z ni du pilote.

```sh
node scripts/unified/distillation-sources.mjs
node scripts/unified/historical-withdrawals.mjs
node --test tests/unified/common-distillation-sources.test.mjs
node scripts/unified/historical-withdrawals.mjs ../u-lab/U769-historical 4
```

La dernière commande nécessite la copie propre du gel. Les originaux locaux A+B permettent de revérifier l'extraction avec `node scripts/unified/distillation-sources.mjs ../u-lab/U722-roles`. L'archive distribuée contient la projection et les empreintes, sans les déclarations auxiliaires non nécessaires à ce contrôle.
