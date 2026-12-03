# Obslide V29.37.0 — Table des graphiques et code panel (03/12/2026)

## Demande
- Slide « Table des graphiques » obligatoire, dans tous les exports : nom de chaque slide, paramètres et filtres appliqués, sources (fichiers Excel, JSON TotalRecoll…). Objectif : qu'une autre personne retrouve les mêmes chiffres dans 2 ans.
- Module « code panel » : saisir le code (ex. 81GXIZ) pour retrouver tout ce qui caractérise ce panel.

## Fait
- Onglet(s) `chartTable` (+ `chartTable-p2`…) toujours en fin de présentation, non supprimables ni duplicables (🔒), pages ajoutées automatiquement.
- Par slide : titre, source(s) (source de données, classeur bilan + feuilles lues, fichiers importés dans la slide, ou saisie manuelle), filtres de la slide (seulement ceux qui restreignent), effectif, code panel, réglages lus dans le panneau de la slide (textes, saisies de valeurs et filtres exclus).
- En-tête : source des données (Observatoire : classeur, onglet, dates, version du script, complément TotalRecoll et ses fichiers, filtres de l'Observatoire ; fichier local ; Apps Script ; collage ; démo), base reçue, valeurs complétées, mode d'emploi pour refaire.
- Exports : classeur PDF et Google Slides / PowerPoint (toutes les slides : table complète ; slide active : table de cette slide seule). PNG 4K / SVG restent des exports d'une slide (la table peut être exportée comme toute slide).
- Registre `obslide.panels.v1` (localStorage, 100 codes au plus) alimenté à chaque affichage de la ligne de périmètre et à chaque calcul de la table ; bouton « Code panel » (en-tête et réglages de la table).
- Nécessite Observatoire V6.73 (champ `sources` du transfert) et TotalRecoll app.js v48 (noms de fichiers dans l'envoi) pour les noms de classeur / fichiers.

## Contrôles (banc scratchpad ob/ct*.mjs, données de démonstration)
- Table : 3 pages pour 26 slides, sans débordement (police 13,5 px).
- Google Slides « toutes » : 29 slides dont 3 de table en fin ; « slide active » : 2 slides (slide + table de cette slide).
- Classeur PDF : 29 pages, table en fin.
- Tour des 29 onglets + ajout d'une slide par le catalogue : table toujours en dernier, 0 erreur.
- Code panel LIH35U retrouvé (présentation ouverte + registre).
- Non testé de bout en bout : transfert réel Observatoire → Obslide avec les noms de sources (pas de pont simulé sous file://).
