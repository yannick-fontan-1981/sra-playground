# U939b · Trois dépendances locales et deux pertes encore inexpliquées

[Prévisions U939a](U939-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/d2cf08f0f08faa90e8bb8c5d1560fac32e09b381) · [70 parcours](evidence/U939b-withdrawals.json.gz) · [Examinateur](../../scripts/unified/readiness/family-results.mjs) · [Test inverse](U941-protocole.md)

**Une seule suppression fait perdre cinq niveaux sur chacun de trois départs. La fonction concernée diffère entre les trois.** Les gestes du premier niveau, l'image, les soldes et l'échéance à la première décision suivante concordent dans chaque comparaison. L'intervention a lieu une seule fois à cette frontière. Les sept jeux de développement viennent de [U928](U928-interruption.md). Les sept témoins continus de H reproduisent gestes, reçus et statistiques historiques.

| Départ | H continu | Instance redémarrée U928 | H privé des huit fonctions | Retrait individuel avec perte | Premier choix modifié au niveau 2 |
|---|---:|---:|---:|---|---|
| CAVA | 6 | 1 | 1 | État spatial | 1, clic (51,31) remplacé par (44,52) |
| FT09 | 6 | 1 | 1 | Contenu transmis | 1, clic (22,16) remplacé par (30,24) |
| MEMO | 6 | 1 | 1 | Expériences de trajets et de signes | 3, clic (33,48) remplacé par (34,50) |
| LS19 | 8 | 1 | 8 | Aucun | Aucun |
| LS20 | 7 | 1 | 7 | Aucun | Aucun |
| DICO | 6 | 6 | 6 | Aucun | Aucun |
| SS10 | 8 | 8 | 8 | Aucun | Aucun |
| **Total** | **47** | **19** | **32** | | |

Sur CAVA, la suppression isolée de l'état spatial reproduit la trajectoire du redémarrage complet. Sur FT09, le premier changement de clic par retrait du contenu transmis mène au même nombre de crédits que ce redémarrage. Il faut le retrait groupé pour retrouver aussi son empreinte parmi les conditions essayées. L'indice spatial relevé précocement sur FT09 ne permettait donc pas d'attribuer la perte. Sur MEMO, deux clics différents donnent d'abord la même empreinte visuelle après le troisième geste. Les parcours privés du module de trajets et de signes perdent le niveau. La contribution des parties du module reste ouverte.

Sur LS19 et LS20, les retraits de poursuite et des alphabets contredisent la prévision de dépendance individuelle. Même l'union des huit opérations laisse tous les reçus identiques. D'autres représentations ou des références conservées peuvent expliquer cet écart de treize crédits avec l'interruption totale. L'absence d'effet ne démontre pas l'absence de connaissance. DICO et SS10 conservent leurs parcours continus. Sur SS10 une instance neuve réussissait déjà avec une trajectoire différente.

## Coûts et portée

| Fonction retirée sur les sept départs | Niveaux | Fins | Gestes | Trajectoires modifiées | CPU lecteurs (s) |
|---|---:|---:|---:|---:|---:|
| Aucune | 47 | 7 | 1 646 | 0 | 185,931 |
| État spatial | 42 | 6 | 1 586 | 1 | 184,492 |
| Expériences de trajets et de signes | 42 | 6 | 1 611 | 1 | 205,995 |
| Contenu transmis | 42 | 6 | 1 587 | 1 | 183,805 |
| Poursuite, alphabet, crédit, mémoire de preuves ou arrangements locaux, chacun séparément | 47 par condition | 7 | 1 646 | 0 | 186,680 à 210,119 |
| Les huit fonctions | 32 | 4 | 1 492 | 3 | 178,227 |

Les 16 152 gestes sont couverts par les reçus de rejeu. Maximum de 28 branches. Le retrait groupé lui-même coûte 2,42 ms au total sur sept frontières. Les durées CPU incluent des parcours plus courts et une charge machine variable. La décomposition n'établit aucune rapidité relative. Les huit opérations ont toutes trouvé leur champ dans l'essai groupé. Elles ne garantissent ni des contenus informatifs ni une partition exhaustive.

PC8 mesure une nécessité conditionnelle dans H. Les interventions sont décidées par l'examinateur après le premier crédit. Il reste à montrer que le moteur prévoirait qui protéger avant une interruption, remobiliserait cette fonction et bénéficierait de sa décision à facture comparable. Aucun contenu de H n'est communiqué à K. Pas d'activation ni d'acquisition nouvelle. D et les confirmations restent fermés.

~~~sh
node --test tests/unified/family-removal.test.mjs tests/unified/boundary-observer.test.mjs
node scripts/unified/readiness/family-results.mjs
~~~
