# Lot 1 · Ce qui sépare encore la revue du résumé ordinaire

Le lecteur C5 admet 11 230 champs sur 11 661. Le moteur du résumé ordinaire appliqué aux mêmes chronologies admet **1 146 champs**. Les trois champs du reset de SS04 s’ajoutent aux 1 143 correspondances des commandes. La campagne n’a modifié aucune signature commune. Les anciennes clauses, le texte préécrit et les refus restent disponibles.

## Comparaison à population constante

Le [contrôle du résumé](../sic-clarity-lot-1/campaign-5/resume-ordinaire.mjs) reprend les appels du [panneau ordinaire](../../../src/sic/panel.ts). Il retrouve les preuves accessibles dans la chronologie, respecte la priorité des observations concurrentes et traite les récupérations séparément. Les clauses sont calculées à partir des chronologies natives. La phrase de revue sert uniquement de témoin à comparer après ce calcul. Il s’agit d’une mesure hors navigateur du moteur du panneau sur les sessions retenues, sans attribution de ces chiffres au site public.

| Champ | Revue C5 | Résumé ordinaire | Blancs propres à la revue | Préécrits dans le résumé |
|---|---:|---:|---:|---:|
| Why | 3 761 | 269 | 3 492 | 3 618 |
| Check | 3 841 | 866 | 2 975 | 3 021 |
| Observed | 3 628 | 11 | 3 617 | 3 876 |
| Ensemble | 11 230 | 1 146 | 10 084 | 10 515 |

Le [relevé par jeu](../sic-clarity-lot-1/campaign-5/resume-ordinaire.json) ne contient aucun conflit et aucun champ absent. L’échantillon historique de 444 champs redonne 49 composés et 395 préécrits. Les 256 commandes de la nouvelle sélection et le reset donnent 83 composés et 688 préécrits sur 771. Cette différence résulte de la sélection plus large. Le taux ordinaire ne progresse pas à périmètre inchangé.

## Deux groupes à traiter séparément

1. **2 787 champs** propres à la revue ont une clause commune dont le texte normalisé est identique et pour laquelle `exactFieldDigest` retourne une empreinte. ETAG en compte 459, SS04 369 et SS03 333. Vérifier le champ, le texte, la source, la connaissance accessible et le retour lié sur chaque trace de l’intégration commune. Une empreinte calculable ne donne aucun droit d’afficher du blanc. Le [registre ordinaire](../../../src/sic/resolution-explanation-migration.ts) doit reconnaître l’empreinte exacte ou une revalidation indépendante, ou disposer d’une variante éditoriale déjà qualifiée.
2. **7 297 champs** de revue n’ont pas de rendu commun identique parmi les clauses examinées. Il faut transmettre les faits et la composition au moteur de phrase, en conservant l’identité de l’opération. Une correspondance textuelle partielle, un hash d’archive ou un numéro de commande ne justifient aucune admission.

Dans les deux cas, reprendre l’instant de capture, les unités et la palette de l’opération. L’empreinte d’un résultat exige en plus le retour immédiatement lié. Conserver l’ordre des commandes natives. Un changement de niveau, de preuve ou d’objet impose une nouvelle vérification.

## Ce que les producteurs rendent disponible

| Producteur | Ce que le choix connaît déjà | Ce que le retour peut établir |
|---|---|---|
| [Transport et repères](../../../src/sic/contact-comparison.ts) | Vecteur mesuré, alignement, forme et couleur uniques. Le témoin d’un ancien niveau doit couvrir le repère. | Distinguer fermeture et déplacement solidaire, puis position prédite et position observée. En cas de double silhouette, suspendre l’attribution. |
| [Panneau](../../../src/sic/panel-comparison.ts) | Distance, profondeur des options, motif du sélecteur, position de la pièce et empreinte du terrain. | Contrôler la transition du motif sans conclure au transfert. Écarter le sol caché et distinguer l’animation de l’image finale. |
| [Plan et commandes](../../../src/sic/plan-links.ts) | Suite déjà engagée, traction prévue, marques visibles ou mémorisées sur une scène continue, projection de l’enregistrement. | La projection d’une fermeture ne prouve pas son exécution. Refaire les liens après rupture de suivi ou de niveau. |
| [Effets indirects](../../../src/sic/indirect-reading.ts) | État de l’appui, de l’échange, de la surface et de la réserve précédemment observée. | Situer la première image utile, la persistance et les limites de l’identification. |
| [Comparaison des prédictions](../../../src/sic/comparison-reading.ts) | Modèles concurrents, position de départ, composantes de la forme et cases de référence. | Distinguer trajectoire du sujet et réponse de la cible. Conserver uniquement ce que les masques et le verdict établissent. |

## Régression détectée et corrigée

Au gel `0f8f4a7c`, 49 Check faisaient concurrence à un champ ordinaire signé. Les contrôles visuels du premier passage pouvaient ignorer une page dont le panneau était masqué. Le contrôle indépendant des 11 661 champs a isolé 41 cas sur SB26, 6 sur KLOT et 2 sur GIGO. Le gel `0afd203e` garde les 49 textes antérieurs et impose un panneau visible à chaque ancrage. Il améliore notamment 31 Why de SB26 en vérifiant la couleur sur toute la bordure de la référence. L’ancienne signature reste obligatoire.

Ne retirer une formulation préécrite qu’après contrôle de ses usages dans le résumé ordinaire, les traces des autres lots et les cas sans preuve. Aucune suppression de ce type n’est établie par cette campagne. Le [bilan du lot](../sic-clarity-lot-1/campaign-5/BILAN-21.md) reste une évaluation de lecture, indépendante d’une publication.
