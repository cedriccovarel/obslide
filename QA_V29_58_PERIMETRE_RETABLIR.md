# V29.58 — Périmètre Observatoire : « × » réversible, bouton « Rétablir »

## Problème
- La croix « × » du bloc « Périmètre Observatoire » (et l'import d'un fichier Excel OPERATIONS) **effaçait** le périmètre transmis par l'Observatoire (mémoire, stockage du navigateur, adresse) : impossible de le remettre sans relancer Obslide depuis l'Observatoire.
- Défaut ancien (depuis le 30/11) : au démarrage, la lecture du périmètre enregistré échouait en silence (`dataNormCache` utilisé avant sa déclaration) ; le périmètre n'arrivait que par l'Observatoire ouvert à côté.

## Correction
- « × » et l'import Excel **mettent le périmètre de côté** (onglet en cours) ; le bloc devient « Périmètre Observatoire retiré · N opérations · **Rétablir** ».
- « Rétablir » remet le périmètre. À défaut de périmètre mis de côté, il reprend les opérations reçues de l'Observatoire si elles sont chargées ; sinon message : relancer depuis « Générateur de rapports ».
- Un nouvel envoi de l'Observatoire remplace le périmètre et efface celui mis de côté.
- `dataNormCache` déclaré avant la lecture du périmètre au démarrage.

## Recette (Chrome sans interface, périmètre fictif de 3 opérations, envois Google bloqués)
- Ouverture avec périmètre → « Périmètre Observatoire · 3 opérations × ».
- « × » → « Périmètre Observatoire retiré · 3 opérations · Rétablir ».
- « Rétablir » → périmètre de retour.
- « × » puis rechargement → toujours « retiré », « Rétablir » disponible. Aucune erreur.
