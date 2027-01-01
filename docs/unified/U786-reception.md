# U786c · Une loi retrouvée peut-elle aider la compétence suivante ?

[Hypothèse](U786-protocole.md) · [Occasions avant essai](U786-sortie.md) · [Contrôle du relais](U785-resultats.md)

**Diagnostic sur les quatre occasions de transmission de U786b.** La sélection repose sur l'existence d'une correspondance admise au moment où K s'arrête. Parmi elles figure donc aussi une partie déjà achevée en relais. La série ne constitue pas une comparaison sur les quarante départs. Chaque exécution recommence à la première observation, en natif. La lecture d'une trajectoire de référence n'intervient qu'après la partie et le rejeu.

Le receveur expérimental attend la première lecture du mouvement de son propre raisonnement historique. La population des participants doit correspondre sans ambiguïté. Si la perception échoue, si le sujet n'est pas retrouvé, si la loi est déjà connue ou si la demande n'a pas lieu, aucun ajout. Sinon la loi déjà corroborée dans la même partie peut remplir une entrée absente de la mémoire de ce raisonnement. Les mécanismes ordinaires de démenti, de révision et de choix restent disponibles. Le contrôle n'installe jamais une commande, ne restaure pas la mémoire générale et ne modifie pas la politique de référence H.

- `retained` réalise la liaison et autorise son usage.
- `vetoed` paie la lecture et la liaison sans faire l'ajout, avec confrontation au relais sans message de U785.
- `simple` propose à la place une poussée axiale au premier voisin. Cette hypothèse fournie n'est pas une connaissance acquise.
- `direct` réalise par calcul local les mêmes déductions et compare les gestes, les questions et les retours.

Sur SS04 la mise au point du destinataire montre que la liaison d'échange est reçue. Le résultat reste à six niveaux. Le reste du diagnostic doit distinguer une activation, une décision modifiée et un effet sur le parcours. Le receveur et les travailleurs sont mesurés séparément. Les plafonds de gestes, les exclusions et les droits de lecture ne changent pas.

```sh
node --test tests/unified/common-motion-receiver.test.mjs tests/unified/common-motion-message.test.mjs tests/unified/common-receiving-seal.test.mjs
node scripts/unified/motion-relay.mjs ../u-lab/U786-motion retained,vetoed,simple,direct 4
```