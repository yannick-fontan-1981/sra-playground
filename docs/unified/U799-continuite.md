# U799 · Apprendre quand un remplaçant suffit

[Mesures natives antérieures](U798-intervalles.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Distillation](GSA-distillation-bidirectionnelle.md) · [Douze parcours et deux révisions](evidence/U799-intervals.json)

**Le même état visible peut autoriser ou interdire une opération selon le chemin qui y mène.** Ce diagnostic de développement C construit à la main vérifie si une relation apprise change les chemins que la recherche conserve. Les observations de DIM6, SS02 et SS07 motivent la question. Aucun parcours natif ni connaissance acquise sur ces jeux n’entre dans la mémoire du test.

## Ce qui est fourni et ce qui est appris

La vue publique donne des registres binaires, des boutons, les préconditions et effets locaux affichés, une destination, un budget, des prises, des signes et une opération à effet incertain. Le lecteur remonte de la destination manquante à cette opération et cherche la prise correspondante. Sa fonction reste hypothétique. Il ignore si elle devait être alimentée antérieurement. L’association des prises par marque est fournie. Le contact et son porteur sont observables à chaque pas. La relation temporelle vraie appartient exclusivement à l’examinateur.

Le vocabulaire initial contient les sept propriétés de U798. La règle de départ suppose seulement la présence d’au moins un témoin lors de l’utilisation. Après des acceptations et des refus, le lecteur cherche une propriété ou une paire de propriétés, positives ou négatives, qui départage ces retours. Il conserve les autres possibilités de même taille. Si des cas se contredisent, il cherche une restriction parmi trois comparaisons de signes entre les deux rôles, ou suspend la conclusion. Une réussite répétée seule ne suffit jamais.

Dans [le journal](../../src/gsa/knowledge/common/temporal-records.mjs), les expériences locales sont regroupées par incidences des opérations sur les porteurs. Le parent est réinduit après suppression de cette adresse. L'instantané actif ne comporte aucune séquence ni nom local. Il contient des conditions, des termes, des limites de portée et des comptes de preuves. Le lecteur recharge cet instantané dans un nouveau processus. La recherche compare le plan à froid à une recherche qui sépare précisément les histoires utiles à la règle. Les prévisions précèdent le retour. Les refus sont payés. La reprise par reset exige une autre prévision accessible dans le solde disponible.

## Aller et retour

1. **Du particulier vers le général.** Au départ, quitter puis remplacer mène au refus. Après reset, remplacer puis quitter réussit. Sept commandes dont une réinitialisation. Les deux états avant utilisation sont les mêmes. Les observations permettent encore trois explications dans la grammaire, continuité de la fonction, porteur commun à chaque pas ou coexistence à un moment. Un seul épisode fournit les deux signes de la preuve.
2. **Retour sur la source à budget serré.** Trois commandes. Avec la première règle, le premier bouton devient 1 au lieu de 0 et l’accès est accepté. Calculer la règle et retirer son droit d’agir rend l'accès impossible sur le trajet choisi. Les deux bras ont fait neuf développements, 27 tests de transitions et deux recherches. Fusionner par état final seul perd aussi. Les histoires complètes et le calcul direct réussissent. L'avantage porte sur la distinction temporelle.
3. **Autre mécanisme.** L'apparition d'un échange simultané change l'incidence locale. La spécialité restreinte ne s'applique plus. Le parent permet d'envisager cette expérience. La politique d’enquête compare les trajectoires autorisées par l’explication de tête, avec au plus une commande de plus que le plan le plus court. Elle cherche à séparer les prévisions. Le premier bouton devient 2 au lieu de 0. Ni le bouton, ni sa fonction de sonde ne sont indiqués.
4. **Deux lois sous la même vue.** Si le rôle doit être assuré à chaque instant, l’échange réussit et élimine les deux rivales. S’il faut conserver un porteur en commun, l’échange échoue. La reprise avec recouvrement réussit et laisse encore deux explications. L’examinateur n’attribue aucune connaissance sur le critère vrai au-delà des contrastes observés.

| Politique sur le nouveau circuit | Continuité seule | Porteur commun requis | Développements respectifs |
|---|---:|---:|---:|
| Spécialité locale inapplicable | 3 gestes | 3 gestes | 5 et 5 |
| Parent sans enquête | 3 | 3 | 10 et 10 |
| Parent avec enquête | 3 | 7 | 16 et 30 |

L’enquête coûte jusqu’à quatre gestes de plus à score égal. L’extension de portée est mobilisée. Son intérêt pour les résolutions futures reste à éprouver après gel. L’essai ne prouve aucune nouvelle victoire native, aucune identification autonome des primitives et aucun transfert indépendant.

## Contrôles et reproduction

[Induction](../../src/gsa/knowledge/common/temporal-induction.mjs) · [Décision](../../src/gsa/knowledge/common/service-network.mjs) · [Examinateur](../../scripts/unified/continuity-chamber.mjs) · [Processus séparés](../../scripts/unified/continuity-session.mjs)

```sh
node --test tests/unified/common-service-interval.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-service-network.test.mjs
node scripts/unified/continuity-proof.mjs
```

15 tests, dont 756 confrontations sur trois petits circuits, douze lois fournies, sept horizons et trois modes de projection. Douze parcours reconstruits dans neuf processus, 44 commandes rejouées. La preuve déterministe exclut les chronomètres. Les coûts d'acquisition et de réemploi seront mesurés séparément sur le tirage enregistré. Aucune activation dans le pilote, aucun changement des droits.
