# RS-10E · Histoires compatibles, P24 et C12

[Hypothèse annoncée](PROTOCOLE.md) · [Parcours](parcours.json) · [Lectures](lectures.json) · [Retraits ponctuels](retraits.json) · [Retraits en partie](temoins.json)

Deux positions identiques d’un marqueur peuvent préparer deux mouvements différents. Une porte fermée peut être au début ou à la fin de sa fermeture. Inner Voice confronte les rythmes aux lectures antérieures puis demande à chaque histoire compatible ce qu’elle prévoit pour la question posée. Un accord sur une ouverture ne suffit pas pour fusionner les histoires.

## Ce que la phase apporte dans le moteur

Même moteur `88c7f974391746b5e5892b2b10b875a3f153300f`, mode actif, départ L1, un traitement à la fois, plafonds de référence. Aucun reset ou undo. Les douze niveaux avec phase reproduisent les commandes, les effets physiques et les empreintes des niveaux de la campagne 06M. Il n’y a aucun nouveau niveau par rapport à cette référence.

| Jeu | Avec historique | En retirant la phase | Première commande qui change |
|---|---|---|---|
| SIGN | 6 niveaux en 271 gestes | 3 niveaux, plafond de 27 gestes en L4, 142 au total | L4 geste 17, ACTION2 devient ACTION4, prise en charge par le rôle de curseur |
| SMLP | 6 niveaux en 59 gestes | 4 niveaux, plafond de 11 gestes en L5, 55 au total | L5 geste 2, le clic de réglage cède à un essai ACTION5 |

Le [témoin](sans-phase.mjs) conserve le cycle mesuré. Pour un contact de deux temps il admet toutes les phases de la position actuelle. Pour une ouverture il connaît même l’état prévu à la tentative, puis considère toutes les rotations compatibles avec cet état. Les commandes alternatives restent disponibles. Les niveaux qui précèdent chaque échec ont des empreintes strictement identiques. Les totaux des essais interrompus ne mesurent pas une économie de gestes.

- SIGN présente 31 décisions de cadence. La position seule laisse des prévisions concurrentes pour 20 mouvements suivants et 20 contacts, dont les quatre engagements de contact aux gestes cumulés 136, 189, 241 et 270. Le second temps de chacun est contrôlé sur la trajectoire native.
- SMLP présente 24 décisions de cadence et quatre départs. Cinq lectures d’horloge incluent en tout trois valeurs masquées. Chaque série a un seul rythme retenu. Sept des dix-sept questions distinctes d’ouverture deviennent indécidables après retrait de la phase. Ces calculs incluent des alternatives étudiées.
- Huit interventions C12 ont un retour acquis. Le registre de comparaison n’en déclare aucune décisive. L’expérience établit séparément la dépendance à l’ordre des observations sur deux parcours. Elle ne prouve ni l’unicité du mécanisme ni la nécessité individuelle de chacune des huit interventions.

## Erreurs corrigées et limites

[Le calcul partagé](../../../../src/sic/inner-voice-histories.ts) distingue rythme, position dans le cycle et réponse demandée. Une lecture masquée laisse passer du temps. Un rythme utilisable doit respecter les faits de la série, avec deux témoins par phase. Une réfutation ne supprime plus toute la piste. Les lecteurs de marqueur gardent au plus 24 positions. Les changements d’identité et les ruptures de suivi bornent leur mémoire.

Les quatre variations de piste retrouvent la période six à la douzième observation, puis prédisent juste sur les 52 lectures contrôlées. Il reste une erreur précoce avant la première réfutation du motif court. L’horloge artificielle admet les périodes deux et trois, autorise l’arrivée commune au temps 12 et suspend les arrivées incompatibles. Le désaccord de plusieurs rythmes est établi par ces variations. Les parties montrent le besoin de distinguer les phases d’un rythme. Une échéance périodique ne prouve pas la cause du mouvement.

## Revérifier

Depuis ce dossier avec Node 24, `node verify.mjs` puis `node temoins.mjs` vérifient les résultats conservés sans rejouer les jeux. [archive.mjs](archive.mjs) utilise les traces locales originales et le catalogue 06M pour vérifier les effets complets. Le contrôle indépendant des périodes binaires de longueur au plus cinq couvre les 59 049 séries ternaires de dix lectures. Typage, 977 tests ciblés et contrôle de continuité des 202 niveaux protégés réussis.
