# U899b · Quand le choix d’une mesure change l’apprentissage suivant

[Protocole et origine](U899-protocole.md) · [Expériences](evidence/U899b-controls.json.gz) · [Redémarrages](evidence/U899b-transfer.json.gz) · [Bilan recalculé](evidence/U899b-report.json.gz)

**Dans 64 épisodes, deux stratégies rendent la même décision correcte, mais une seule sait encore répondre à la demande suivante.** La différence se produit avant la fin de la première enquête. Une stratégie consacre ses deux dernières observations groupées à identifier le canal. L’autre choisit une calibration qui lui permet de réemployer la dernière pour départager les lois du monde.

## Population et résultat mesuré

En C isolé, le programme repart de 24 situations et dix modèles de mesure. Sur les 240 présentations, 120 ont une conclusion déjà commune, 24 manquent d’une règle de mesure utilisable, 96 déclenchent l’enquête. La seconde décision n’est demandée qu’à ces 96. Les deux décisions en processus neuf sont demandées pour chaque ligne, y compris les autres 144. Ces dernières donnent toujours 288 abstentions. Il y a douze couples distincts de mémoire initiale et de situation en aval. Il s’agit de réemplois et de variations de conditions déjà examinées en développement. Les répétitions ne sont pas des univers indépendants.

Le tableau porte sur le changement silencieux de loi. Les quatre premières lignes concernent un canal fidèle. Les six suivantes ont un canal inversé après le premier retour. La dernière éprouve une absence complète d’information. Les lois identifiées sont les ensembles réduits à la seule bonne règle. Chaque case de réponse donne les bonnes décisions et les erreurs. Le reste correspond à des abstentions.

| Stratégie | Réponses sur 96 | Lois sur 96 | Après relance sur 480 | Sondes |
|---|---:|---:|---:|---:|
| Conserver la restriction initiale | 80 / 16 | 32 | 112 / 80 | 672 |
| Réexaminer le seul besoin présent | 96 / 0 | 32 | 128 / 0 | 768 |
| Chercher aussi ce qui distinguerait les lois | 96 / 0 | 96 | 192 / 0 | 960 |
| Même critère, groupe de deux | 96 / 0 | 96 | 192 / 0 | 800 |
| Lecture inchangée imposée, sans vérifier le canal | 0 / 96 | 0 | 32 / 160 | 864 |
| Canal réexaminé, priorité à la lecture présente | 96 / 0 | 32 | 128 / 0 | 1 056 |
| Canal réexaminé, chacun des quatre ordres fixes | 96 / 0 | 64 | 160 / 0 | 1 024 |
| Garder une occasion de départager les lois | 96 / 0 | 96 | 192 / 0 | 1 056 |
| Même choix par nombre brut de couples restants | 96 / 0 | 96 | 192 / 0 | 1 056 |
| Groupes de trois avec examen du canal | 0 / 0 | 0 | 0 / 0 | 1 056 |
| Même méthode face à un signal constant, groupes de deux | 0 / 0 | 0 | 0 / 0 | 1 056 |

Quand le canal est constant, présumer qu’il est inversible produit 48 erreurs immédiates et 96 erreurs ultérieures pour chacune des deux constantes. La version prudente s’abstient. Quand la règle et le canal restent stables, s’appuyer sur le premier résultat donne les 192 réponses avec 672 sondes au lieu de 960. Sur un canal fidèle et une loi modifiée, la stratégie de calibration immédiate donne elle aussi 192 réponses en groupes de deux. Le coût de l’enquête complémentaire dépend ainsi du risque de changement.

## Premier écart vérifiable

Dans la quatrième situation du lecteur `any`, le premier groupe de cinq rend 1. Les deux stratégies reprennent l’alternative 0 qui avait été écartée et reçoivent encore 1. Elles ont deux enquêtes possibles. Les deux références sont réalisables et leurs résultats sont unanimement prédits par les lois vivantes. Selon l’étalon, les deux réponses possibles laissent des groupes de taille 1 et 3 ou 2 et 2. Le choix guidé par la lecture habituelle demande un signal attendu 0. Il reçoit 1, puis doit confirmer le sens par un second étalon. Le résultat identifie le besoin présent mais laisse ouverts le chevauchement et la délégation.

Le choix guidé par la plus grande incertitude résiduelle demande un signal attendu 1. Il reçoit 0. K peut alors employer la dernière enquête sur la distinction qui subsiste alors que sa décision est déjà acquise. Il reprend la comparaison 1, obtient 1 et retient le chevauchement. Après redémarrage, les deux orientations d’autorité aboutissent, contre une avec la première stratégie. L’examinateur vérifie que chaque calibration proposée a bien la même valeur prévisible sous chaque loi vivante. La transformation du canal est absente du message au lecteur.

Sur les 96, 64 premières calibrations changent, avec 64 réponses supplémentaires après redémarrage sans perte. Chaque ligne consomme quatre enquêtes et onze sondes dans les deux conditions. Le décompte brut des possibilités fait les mêmes choix, ce qui limite l’attribution à l’utilité d’anticiper l’incertitude restante. Le regroupement des pannes constantes ne donne pas de gain propre établi.

## Retour sur les deux principes natifs

**LS19.** Une première mesure change l’ordre d’attention dans 80 cas. Le calcul `conjugate` de LS19 est importé seul avec son empreinte. K construit la bijection entre les anciens indices des énoncés et les nouveaux. Garder les indices périmés donne 32 erreurs sur 96 à loi fixe, 16 à loi modifiée. Le transport, son contrôle par recalcul, le calcul direct et l’ordre inchangé retrouvent les mêmes trajectoires correctes. Le bénéfice est conditionnel au déplacement des représentations. Sur la loi modifiée et le canal fidèle, 661 920 unités de travail sur les arêtes avec transport, 678 048 en recalculant, 661 920 en gardant les indices.

**LS20 et MEMO.** Après le changement silencieux, l’ancienne restriction exclurait la vraie loi dans 64 cas. Dans 32 autres, la première réponse demeurerait identique avec la nouvelle règle. La réouverture sans éviction irrévocable récupère les 96 lois. Parmi les 160 mesures de contenu, 96 exploitent une possibilité antérieurement écartée et 64 sont faites une fois la réponse présente connue. Sans autorisation des relations nécessaires, 64 réponses immédiates et 128 en aval. À capacité insuffisante, aucune des 96. Le lecteur ne reçoit pas d’étiquette indiquant le changement de règle. La politique de rouvrir systématiquement les lois après changement de demande est enseignée. Il reste à apprendre quand son coût est justifié.

Dans les contrôles de mémoire du canal fidèle, les décisions de la phase d’enquête restent intactes. Après redémarrage, la mémoire froide donne zéro conclusion, la première seule 48 bonnes et 80 erronées, la révision partielle 128 bonnes et la révision complète 192. Aucun lecteur relancé ne prend de nouvelle mesure. Le passage d’une règle à une autre est évalué dans les deux sens d’une délégation, sans encore mesurer le retour ultérieur de l’ancienne règle dans le même historique.

## Coûts, origine et contrôle

La calibration prospective sur canal inversé débite 658 048 unités du compteur des arêtes et 15 832 tests sur les 240 lignes. La calibration immédiate en dépense 580 232 et 13 960. Le plafond de calcul et le prix en sondes sont identiques, la consommation de calcul est supérieure. Les durées de consultation au 95e centile sont respectivement 0,425 et 0,41 ms environ, hors lancement, transport et examinateur. Le maximum est de 30 branches sur 32. Aucun dépassement dans les 89 conditions. Le choix de groupes plus grands peut néanmoins épuiser les fonds utiles avant la dernière mesure.

Les hypothèses du monde viennent d’un apprentissage antérieur en laboratoire et les règles de lecture antérieures de U892. Le développeur fournit le rapprochement entre conservation spatiale et conservation d’une preuve, le domaine binaire, les opérations licites et le critère de préférence. Les expériences successives, la calibration particulière, le sous-ensemble conservé et le plan ultérieur sont calculés à partir des données. **La relation réduite survit à la relance. L’apprentissage autonome de la stratégie d’enquête reste ouvert.**

G construit les interventions, M rattache les prévisions à leurs hypothèses, R oppose la continuité supposée à une mesure et E rend la même propriété utilisable sur un autre domaine. L’épreuve est réflexive en C. Aucun crédit supplémentaire natif revendiqué, aucune circulation de mémoire vers les jeux. Les sources, H, U447z, D, AC et le pilote conservent leurs droits antérieurs.

Les contrôles ont été produits sur `d43d2b4d574c2cd4bcb5e41d9c101dcdb2f1cc19`. L’examinateur relit les empreintes, reconstruit les 21 360 parcours de calcul et 45 600 évaluations après redémarrage, réévalue les prévisions et les réponses. Pour une reproduction intégrale, suivre [le protocole](U899-protocole.md) sur le gel. Les empreintes archivées incluent les mesures de temps. La commande ci-dessous vérifie les résultats à partir des pièces publiées.

```sh
node scripts/unified/relational/revision-report.mjs
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/measurement-report.test.mjs tests/unified/verify-reading.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/resume-inquiry.test.mjs tests/unified/reconsider-report.test.mjs tests/unified/revise-authority.test.mjs tests/unified/revision-report.test.mjs
```
