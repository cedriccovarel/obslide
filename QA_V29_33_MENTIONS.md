# Obslide V29.33.0 — Évolution annuelle des mentions et labels · Taille des opérations reliée au pont

## 1. Module « Évolution des mentions et labels » (market-trends.js)

Nouvelles slides, ajoutées uniquement depuis « Ajouter slide » (groupe « Évolution des mentions et labels ») : la présentation par défaut est inchangée (26 slides, ordre identique à V29.32).

| Slide | Type | Contenu |
|---|---|---|
| A | mtFamilies | Courbes par famille (6 max, sinon petits graphiques multiples), étiquettes en fin de courbe, 3 indicateurs (initial, final, évolution en points), dernière année incomplète en pointillés, pas de liaison sur une année sans donnée |
| B | mtMovers | Barres divergentes, top 5/10/15 progressions et reculs, points / absolu / relatif (pas de relatif si valeur initiale nulle), effectif minimal, date équivalente par défaut |
| C | mtHeatmap | Matrice monochrome verte, échelle commune, effectif exploitable sous chaque année ; n.d. (gris), « — » pas encore observée, * panel faible, 0 réel ; top 10/15, pagination, tri |
| D | mtEmerging | 1re année observée (base depuis 2019, mentions déjà présentes la 1re année exclues), 1re année / dernière année, part, 3 dernières années |
| E | mtTransition | Préréglages : RT 2012 → RE 2020, IC Construction 2025/2028/2031, IC Énergie 2025/2028, BBC Effinergie Rénovation, BBCA V1/V3/V4, Biosourcé 2013/2024 ; seuil réglementaire en contour pointillé ; barres groupées (jamais empilées : catégories non exclusives) |
| F | mtCreatedCertified | Barres appariées créées (vert forêt) / certifiées (bleu désaturé), même échelle, dénominateurs affichés ; année auto = dernière année complète |
| G | mtMoaFamilies | Petits multiples par famille de MOA (Promoteur, Bailleur social, Autres regroupées), même échelle / années / couleurs, dénominateurs par année (* si panel faible) |
| H | — | Non développée : aucun champ « mention obtenue » dans Salesforce (audit du 01/12/2026, note 5/20) |

Règles (validées par l'utilisateur le 01/12/2026) : unité = opération unique ; couple opération–mention dédupliqué ; une famille compte une opération une seule fois ; « Performance environnementale BEE Standard » = « Sans mention » ; axe certification = « Certification: Date de décision CD », sinon « Date de décision de certification » ; indicateur = « part des opérations du panel portant la mention » (pas de taux de pénétration : éligibilité non documentée). Date de création = « Date de création de l'affaire », sinon « Date de création » (11 opérations en 2024 dans le Suivi du 30/11).

Réglages : axe création / certification, volume / part, unités (opérations, contrats, occurrences, logements, bâtiments), niveau famille / mention / version, mentions ou performances, nature, annulations et préliminaires, région, client ou groupe, familles de MOA, années, date équivalente, effectif minimal, panel minimal, valeurs affichées, séries (recherche + cases), règles de regroupement modifiables (gardées dans le navigateur, bouton « Rétablir »), tableau numérateur / dénominateur, export CSV, liste des opérations d'un chiffre. Pied de page sur chaque slide : source, dernière date observée, période, axe, filtres, effectifs, dénominateur, réserves et avertissements.

## 2. « Bilan · Taille des opérations » relié à l'Observatoire

Les vues graphiques (vue illustrée logements / tertiaire, chiffre clé, courbe des centiles, centiles, statistiques) se calculent sur les opérations du périmètre reçues par le pont : feuilles « Taille par référentiel » et « Centiles … » recalculées (mêmes colonnes que le bilan Excel, valeurs strictement positives, centiles comme CENTILE.INCLURE). Réglage « Source des chiffres » : Automatique (Observatoire si connecté, sinon bilan Excel) / Observatoire / Bilan Excel. La note de source sous la slide indique la source réelle.

## 3. Contrôles effectués (Suivi tous contrats du 30/11/2026, local, non publié)

- Rapprochement des opérations retenues avec l'audit : identiques (2024 : 705 = 694 + 11 datées par « Date de création »).
- Parts recalculées = audit (BEE+ 64 % → 40 %, Sans mention 4 % → 25 %, etc.).
- Filtres, axes, unités, sélection de séries, familles de MOA, règles, petits multiples, CSV, liste des opérations : OK, 0 erreur.
- Exports : PNG 3840 × 2160, SVG, PPTX (heatmap et barres en formes et textes modifiables ; courbes en image vectorielle avec textes modifiables).
- Non-régression : 26 slides par défaut inchangées, parcours de toutes les slides sans erreur, rechargement identique.

## 4. Limites et points ouverts

- Corrigé (validé) : les lignes de pied d'un rapport Salesforce (« Total », sous-total d'une seule cellule, « Informations confidentielles… », « Copyright… ») sont ignorées à l'import, quel que soit le mode (collage, Google Sheet, pont) ; le nombre de lignes ignorées est indiqué au chargement.
- Mentions disponibles seulement depuis 2019 ; axe certification fiable à partir de 2024.
