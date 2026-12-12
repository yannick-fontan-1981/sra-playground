# Propositions, certificats et affichage

Le rejeu lit la couleur effective de chaque champ sur les pages Chromium du résumé Playground. La qualification réouvre les journaux natifs après la décision de lecture. Elle relie chaque phrase proposée à la ligne JSONL exacte et aux images publiques correspondantes. Le contrôle indépendant porte sur les 9 634 certificats. Il n’écrit aucune admission.

| Emplacement d’une proposition | Passe 5 | Passe 6 |
|---|---:|---:|
| Signature identique et blanc affiché | 2 505 | 2 327 |
| Autre signature et orange affiché | 2 215 | 2 393 |
| Aucune signature et orange affiché | 4 831 | 4 914 |
| Total éditorial | 9 551 | 9 634 |
| Dont orange à l’écran | 7 046 | 7 307 |

Le registre contient toujours 4 727 signatures sur le périmètre des 21 jeux. Sept emplacements inscrits sont hors sélection. Les 2 012 textes réservés comprennent ces sept positions. L’orange total atteint 9 319, dont 2 012 réservés et 7 307 proposés. Aucun candidat réservé n’est réellement blanc.

## Pourquoi 178 textes reviennent en orange

L’[empreinte exacte](../../../../src/sic/resolution-explanation-migration.ts) inclut le choix complet. Elle lie chaque champ à la justification de sa décision, à son texte et à son contexte de preuve. Le [contrôle comparatif](signatures.py) distingue les 7 156 certificats inchangés et les 2 395 qui changent sur les anciennes positions. Les 83 nouvelles propositions ne disposent pas encore de signature.

Parmi les 2 505 blancs antérieurs, 84 Why ont été reformulés et 94 Check ont conservé leurs deux textes. Dans ces 94 cas, l’image antérieure, les références citées et la structure du Check sont elles aussi identiques. Le Why du même choix a changé dans chacun des 94 cas. Recopier l’ancienne admission sans requalification ne serait donc pas justifié. Les autres modifications d’empreinte concernent des champs déjà orange.

| Jeu | Why réécrit | Check inchangé | Total perdu |
|---|---:|---:|---:|
| WA30 | 56 | 57 | 113 |
| GABA | 1 | 1 | 2 |
| TICT | 18 | 20 | 38 |
| CN04 | 5 | 12 | 17 |
| PORT | 4 | 4 | 8 |
| Total | 84 | 94 | 178 |

Les 629 pertes suivies au début de la cinquième campagne et les 540 apparues pendant celle-ci sont toujours orange. Ces 1 169 emplacements, puis les 178 pertes supplémentaires, forment un ensemble de 1 347 priorités pour la comparaison sur la source commune. Le [résumé](summary.json) donne chaque position dans les colonnes Why, Check et Observed. Les nouvelles pertes figurent dans `lostSame` et `lostEdited`, les pertes antérieures dans `historicMissing`. Le jeu, le niveau et le numéro servent à retrouver le reçu, jamais à modifier l’explication en production.

## Réemploi

1. Refaire le lien des décisions sur le code combiné. Contrôler chaque champ indépendamment et conserver le texte hérité avec « Prewritten explanation » lorsque le lien ou la qualité manque.
2. Comparer la position, la clause produite, le texte, les références, les empreintes des images et le verdict avec l’[archive](certificates/). Les index de preuves commencent à zéro sur le plateau initial. Les gestes commencent à un.
3. Revoir les écarts sur les retours et les contradictions. Requalifier les 94 Check avec le choix actuel. Protéger les autres lots pendant la comparaison. Aucun import direct des empreintes proposées.
4. Mesurer de nouveau les couleurs sur le panneau réel après l’admission commune. Les 83 propositions supplémentaires ne constituent pas un gain d’affichage dans cette campagne.
