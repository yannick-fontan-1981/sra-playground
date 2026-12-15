# RS-07R · Jusqu’où prévoir une cadence ?

[Mesure SMLP](smlp.json) · [Calcul](smlp.mjs) · [Mesure EVAS](evas.json) · [Comparaison](evas.mjs)

## SMLP

Relecture des quatre animations du témoin de [07Q](../rs07q/README.md). Pour chaque mobile, le calcul reçoit uniquement les observations disponibles avant la prévision. La dernière arrivée au récepteur pourrait être reconstruite par le lecteur. Elle est exclue de la mesure.

Sur dix pistes, le premier intervalle après l’ouverture de C12 dure bien trois images. Sur les 187 intervalles suivants, en incluant ces dix, la durée majoritaire et la durée appuyée par deux observations donnent à chaque fois la même prévision. Deux pas sont plus longs. Au geste 45, neuf images au lieu de trois. Au geste 51, six au lieu de trois. Prolonger mécaniquement le rythme jusqu’au dernier point visible sous-estimerait le temps de six et trois images. Les délais locaux du planificateur gardent leur utilité.

## EVAS

Archive de 86 gestes, source `195f23c16`. Les 14 décisions de parcours chronométré ont été recalculées avec le même planificateur et un horizon commun de quatre commandes. Les données d’entrée sont la géométrie et les observations d’exposition accumulées avant la décision. Les images suivantes servent au contrôle. Les masques représentent la lumière et les patrouilles visibles.

| Hypothèse | Résultat sur les parcours enregistrés |
|---|---|
| Prolonger le cycle mesuré du lecteur actuel | 14 parcours retrouvés, 544 images d’exposition exactes. |
| Retenir la suite majoritaire de chaque masque, première observée à égalité | 10 parcours avec au moins une erreur de prévision. Même destination trois fois, autre destination trois fois et aucune route trouvée huit fois. |
| Chercher combien de masques successifs distinguent les suites concurrentes | Une image suffit sur les trois décisions du L3. Deux suffisent sur les onze autres. Les 14 parcours et 544 images sont retrouvés. |

Le geste 34 illustre le problème. Deux moments distincts du cycle ont la même apparence. La majorité seule propose de viser directement la sortie. La direction de l’évolution permet de retrouver la halte intermédiaire choisie par le lecteur actuel. Aucune commande alternative n’a été jouée.

**Limite de l’attribution.** Sur ces 14 départs, aucune transition immédiate à partir du masque courant ne possède deux témoins identiques permettant d’ouvrir C12 sur ce seul masque. Le calcul d’historique est une comparaison hors moteur. Son égalité avec le cycle existant ne démontre aucun gain pour la BCA. La distinction entre modèle compatible et répétition effectivement attestée est à préserver.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07r'
node "$dir/smlp.mjs" .sic-iv08/07Q/none.jsonl
node "$dir/evas.mjs" .sic-iv08/k-release/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz
```
