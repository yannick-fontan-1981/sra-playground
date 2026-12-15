# RS-09O · Choisir un geste qui départage les réactions

[Protocole](PROTOCOLE.md) · [Comparaison native](parcours.json) · [Tickets](tickets.jsonl) · [Contrôle](verifier.mjs)

**FUIT, moteur SIC actif `bed36024373908f01727880269534436ae31cea5`**. Un parcours continu depuis L1, un seul moteur et aucune reprise. Le contrôle limité au L1 [retire uniquement la préférence C13 de P23](sans-contraste.mjs) sur le même code. Les routes proposées, les deux modèles du mouvement, les coûts et les gardes restent disponibles.

| Traitement | L1 | L2 | L3 | L4 | L5 | L6 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ancien parcours 06M | 48 | 18 | 25 | 47 | 26 | 26 | 190 |
| Préférence C13 de P23 | 40 | 18 | 25 | 47 | 26 | 26 | 182 |
| Sans cette préférence | 48 | | | | | | L1 seul |

**Première différence**. Les onze premiers gestes et leurs effets sont identiques. La série préparée au geste 10 contient quatre mouvements. À son troisième geste, les deux chemins prévoient un contact à six commandes. Les quatre ordres de réaction encore compatibles donnent la même prévision pour chaque modèle. Le choix par défaut vers le haut laisse la cible en place selon les deux modèles. Le déplacement à droite distingue une réaction vers la gauche d’un maintien sur place. La cible se déplace vers la gauche. La quatrième commande de la série reste couverte par la même décision et son garde. Les deux séries ont quatre gestes. Le test porte sur le troisième uniquement.

**Attribution**. [Le retrait sur les scènes antérieures](retrait.json) modifie un seul des 47 départs avant contact. Dans le contrôle natif, le retrait retrouve l’empreinte et les effets exacts de l’ancien L1. Le gain de huit gestes provient de la préférence au sein de cette version, conséquences du nouvel itinéraire comprises. L’archivage compare les 142 commandes et effets publics des cinq niveaux suivants à la référence. Ils sont identiques. Ce résultat ne démontre ni une économie de huit gestes dans toute poursuite, ni un gain sur les 111 jeux, ni un niveau supplémentaire.

## Ce qui est commun

[Le calcul P23](../../../../src/sic/inner-voice-reactions.ts), déjà employé pour [GARE](../rs09n/README.md), accepte une comparaison à bénéfice et coût projetés égaux. Les deux lecteurs fournissent les effets possibles et le rival indépendant. Le calcul distingue leurs prévisions avant action, puis requalifie le retour pour le même objet et la même commande. La projection indépendante est un contrôle dans le modèle. Elle ne suppose pas qu’une commande d’attente soit disponible. [Le lecteur de poursuite](../../../../src/sic/tracked-reactions.ts) garde les prévisions concurrentes, les obstacles et la cible. Le calcul du contact reste spécialisé.

Sur 40 gestes au L1, deux poussées et le contact ne sont pas utilisés pour tester une réaction isolée. Sur 37 retours, 30 sont compatibles avec les deux modèles et deux restent ambigus. Les cinq autres ne correspondent qu’au modèle conditionnel. Le registre de l’exécution contient trois préparations et cinq interventions. Il n’attribue aucun effet causal sans retrait. Le changement de décision est établi par le contrôle séparé.

**Limite utile à P26**. Au geste 22, la route prévoit la cible en (33, 22) et la prévision physique conditionnelle en (33, 12). Le retour correspond à cette seconde prévision. La route est clôturée pour écart, puis recalculée sur l’observation reçue. Les deux verdicts restent distincts. Il reste à utiliser cette différence pour réviser la seule prémisse démentie.

[Quatre présentations](transferts.json) varient la couleur, la position et l’orientation. Les commandes et les participants sont relus depuis les pixels transformés. Les choix se déplacent avec les relations. Ce contrôle porte sur le calcul et des retours simulés. La preuve de transfert entre familles repose sur les essais natifs de GARE et FUIT. La phrase du choix au geste 12 compose les positions prédites et la durée du trajet à partir du calcul. Seule cette justification est contrôlée, sans revendication de remplacement complet des phrases du Resolution Summary.

## Contrôles reproductibles

Exécuter dans ce répertoire `node reference.mjs`, `node retrait.mjs`, `node transferts.mjs` et `node verifier.mjs`. [L’observateur](observer.mjs) relie les émissions, les gardes et les retours. [L’archivage](archive.mjs) compare les deux parcours aux traces de 06M. Le typage et 443 tests ciblés passent.

Le contrat de continuité réutilise les tickets de ce passage et couvre 194 niveaux sur 30 jeux. Sur FUIT, L1 conserve 21 prolongements confirmés en 40 mouvements contre 29 en 48 auparavant. L6 en conserve 22 en 26. Les seuils sont proportionnels à la longueur de chaque niveau et les budgets d’origine sont conservés. Aucun prolongement n’est revendiqué sur les niveaux 2 à 5. Le contrôle rejette séparément la perte des confirmations sur L1 ou L6.
