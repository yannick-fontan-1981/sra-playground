# G — contrôle des sorties de continuité retrouvées

## Verdict

**La continuité complète de G n’est pas attestée par les fichiers retrouvés.** Le lot local conservé contient **10 des 27 jeux du contrat**, soit **76 niveaux**, y compris le témoin **SS10 L1–L5**. Les **17 autres jeux manquent**. Les fichiers et le journal de lancement ne conservent ni SHA source, ni état de propreté, ni empreinte de l’arbre au moment du rejeu. Ils restent des preuves partielles postérieures à F, sans attribution à `81e97572`.

Le contrat courant exige **27 jeux au total, SS10 compris** : 26 jeux et ce témoin supplémentaire. Aucun reçu F n’a été ajouté pour compléter artificiellement ce lot. Aucun nouveau rejeu n’a été lancé. La commande globale `npm run test:sic-continuity` n’a pas été relancée sur ce corpus incomplet.

## Ce qui a été contrôlé

L’export `checkRun` du vérificateur a été appliqué séparément aux dix reçus conservés. Il examine leurs tickets réellement exécutés, les séries et les obligations physiques du contrat. **10/10 passent pour leur propre périmètre**, couvrant **76 niveaux et 4 462 commandes exécutées**. Ce résultat ne démontre pas l’identité de la source native. Le vérificateur utilisé est identique, octet pour octet, à celui de G.

| Jeu retrouvé | Niveaux | Commandes exécutées | Contrôle des tickets | Source native attestée |
| --- | ---: | ---: | --- | --- |
| SIGN | 6 | 271 | Réussi | Non |
| SS01 | 8 | 444 | Réussi | Non |
| SS02 | 8 | 546 | Réussi | Non |
| SS03 | 8 | 491 | Réussi | Non |
| SS04 | 8 | 443 | Réussi | Non |
| SS05 | 8 | 393 | Réussi | Non |
| SS06 | 8 | 405 | Réussi | Non |
| SS07 | 8 | 549 | Réussi | Non |
| SS10 | 5 | 307 | Réussi | Non |
| WA30 | 9 | 613 | Réussi | Non |

Les réinitialisations restent comptées séparément dans le manifeste. Ces commandes de continuité ne remplacent pas les dénominateurs d’actions de la campagne stricte F.

## Pièces et intégrité

Les dix JSONL d’origine et le log `post-f-continuity.log` sont conservés dans [l’archive des traces](candidate-g-retained-continuity-traces.tar.gz). Le [manifeste détaillé](candidate-g-retained-continuity-check.json) fixe leurs empreintes, leurs tailles, le chemin original, les contrôles par niveau et la liste des manques. Le log s’arrête après SIGN, sans tableau agrégé final.

L’absence de SHA dans ces anciens fichiers ne permet pas de transformer leur emplacement, leur date ou l’état actuel d’un checkout voisin en preuve du code exécuté. Les trois reçus FT09/SPOR/ESCT G figés et leurs revues éditoriales restent un autre corpus, avec leur provenance propre.

## Manques et prochaine action exacte

Jeux manquants : **AR25, CGWL, COLM, DC22, ESCT, ETAG, GABA, GRAV, HANO, LF52, LKEY, LS20, PORT, SK48, SNAR, VOIS, WEAV**.

Pour établir la continuité complète de G avec des traces conservées, retrouver ces 17 reçus ainsi qu’une liaison enregistrée au moment du rejeu entre les 27 fichiers et leur source. Si cette liaison ou ces reçus n’existent plus, une exécution de continuité distincte sur un checkout propre et figé devra être planifiée. Le présent contrôle ne lance pas cette exécution et n’annonce aucun succès global G.
