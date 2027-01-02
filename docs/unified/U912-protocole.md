# U912a · Quand une possibilité apprise disparaît de la première simulation

[Départ U911b](U911-resultats.md) · [Diagnostic et origine](evidence/U912a-revival.json.gz) · [Leçon](instruction/revival.json) · [Demande simultanée](../../src/gsa/knowledge/common/concurrent-demand.mjs) · [Profils](../../src/gsa/knowledge/common/intermittent-effect.mjs) · [Épreuve](../../scripts/unified/transmission/revival.mjs)

La mémoire [des effets distingués](../../src/gsa/knowledge/common/capability-recall.mjs) de K exigeait une correspondance exacte avec une possibilité proposée par le capteur dans l'ouverture. Or l'indice du rayon d'un déplacement collectif peut n'apparaître qu'après le changement de contrôle. Dans U911b, le lecteur distingue la même loi portée par une marque quatre fois, aux observations 4, 64, 116 et 222, dont une fois après permutation des participants. Le paramètre vient des observations du lecteur dans sa partie. Il n'est pas écrit dans la leçon.

Les 361 indications historiques réunissant antécédent et annotation locale de H contiennent 61 confirmations vérifiées et 292 démentis. Le rôle possible du savoir antérieur vient de la comparaison rétrospective. La manière d'en relever le besoin et de reconstituer une portée est enseignée explicitement. Ni trajectoire, ni carte, ni annotation individuelle n'est accessible à K. L'extension du calcul de mémoire est facultative, le même graphe est contrôlé dans toutes les conditions et les empreintes précédentes sont reconstituées séparément dans [la salle](../../scripts/unified/transmission/room.mjs).

## Question, estimation et renoncement

1. Dès l'observation, le modèle met en regard les destinations et les maintiens nécessaires à leur occupation. Pour une condition qui contrôle directement une destination, il calcule les effectifs de supports admissibles, en intégrant les rôles cumulés et les acteurs disponibles. La borne est locale à la représentation. Une impossibilité de la représentation n'indique pas quel geste choisir.
2. Une fonction simultanée non pourvue donne une raison de rouvrir les effets de manipulation. K cherche une hypothèse compatible dans la partie, sans nom de producteur. L'absence de témoin sur un participant hors contrôle et la compatibilité de l'opération de base peuvent justifier de restituer un attribut. Deux contrastes déjà mesurés et consolidés, une population comparable et une signature sans ambiguïté sont requis dans la condition étudiée.
3. L'hypothèse guide la simulation. Le capteur conserve les concurrentes. Une observation contraire peut faire perdre sa priorité à l'effet restauré et invalider l'association. Aucune mémoire transmise entre parties.

## Contrôles

- [C isolé](evidence/U912a-concurrency.json.gz) compare 7 872 configurations et 232 896 affectations à la borne. Quatre types de conditions avec deux polarités, un à six supports, objectifs partagés, acteurs disponibles et occupation initiale variables. 1 406 cas exigent une ressource supplémentaire par rapport aux participants seuls. Dans 550 cas elle est encore à apporter. Les 760 cas sans effectif compatible donnent une abstention. Des scènes indépendantes éprouvent l'association, sa perte et la réidentification sous permutation. Aucun exemple ne sert à enseigner K.
- **Découverte en développement.** Le rappel systématique avait fait tomber SS18 de sept à trois crédits. Le plan du quatrième départ prenait 23 851 développements au lieu de 219 et le retour après 36 gestes devenait impossible. Conserver ce témoin. Le rappel conditionnel a retrouvé les sept crédits et rouvert la recherche au huitième, sans solution. Revérifier ces deux constats sur la version gelée.
- **A+B.** Les mêmes 40 départs, cinq conditions appariées. Dix-huit bras sur les sept témoins de mobilité, y compris les profils hérités seuls, le direct, la suppression du conseil après paiement, le retrait de la lecture sous recouvrement, le rappel systématique, le rappel sur une seule mesure et les interactions. Mesurer les gestes, les prévisions, la qualité et le coût jusqu'au prochain retour. Un contraste favorable face au rappel systématique ne démontre aucun gain face à U911b.
- **Frontière.** H hors décision, U447z, pilote par défaut, AC en pause et site inchangés. Pas d'accès au jury ni aux confirmations. Aucun changement des plafonds.

42 tests ciblés. Node 24, archives déjà présentes et nouveaux répertoires de sortie pour les rejeux.

```sh
node --test --test-concurrency=1 tests/unified/duration-of-need.test.mjs tests/unified/access-services.test.mjs tests/unified/substitution-services.test.mjs tests/unified/opportunity-services.test.mjs tests/unified/admission-services.test.mjs tests/unified/reliability-services.test.mjs tests/unified/survey-services.test.mjs tests/unified/intermittent-effect.test.mjs
node scripts/unified/relational/concurrent-demand.mjs
node scripts/unified/transmission/revival-teaching.mjs
node scripts/unified/transmission/revival.mjs ../u-lab/U912-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/revival.mjs ../u-lab/U912-contrast previous,combined,only,alone,direct,plain,reverse,flat,parent,withheld,unpaid,single,early,earlydirect,earlywithdrawn,earlysimple,nooverlay,noestimate 4
```
