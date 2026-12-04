# Backlog détaillé — carnet-recette

> Réservoir d'idées hors MVP, regroupées par épopée. Rien ici n'est engagé : un élément entre dans un
> sprint seulement quand il devient un bloc du plan (`docs/plan-projet.md`), avec ses critères
> d'acceptation. Ordre indicatif : **P1** = à envisager dès le sprint 2, **P2** = ensuite, **P3** = un jour.
> Une valeur non tranchée s'écrit `<À DÉFINIR>`.

---

## Épopée A — Nutrition calculée (table Ciqual de l'Anses)

**But :** ne plus saisir les kcal et protéines à la main ; les calculer à partir des ingrédients.

### Principe proposé : référentiel stocké, valeurs calculées au build

| Élément | Stocké ou calculé | Où |
|---|---|---|
| Composition des aliments (kcal, protéines, glucides, lipides… aux 100 g) | **Stocké** : extrait de la table Ciqual, versionné | `data/ciqual/aliments.json` |
| Lien ingrédient → aliment Ciqual | **Stocké** dans la recette | `recettes/<id>.json` (code Ciqual + état) |
| Poids réel de chaque ingrédient | **Stocké** dans la recette | quantité + équivalent en grammes |
| kcal et protéines par portion | **Calculés** par `scripts/recettes.mjs`, écrits dans `recettes/index.json` | build / CI |
| Mise à l'échelle des portions | **Calculée** dans le navigateur | `src/core/` |

Pourquoi pas un appel à une API en direct depuis la page : le site est statique, la table change
rarement (versions espacées de plusieurs années), et un calcul au build rend le résultat
reproductible et testable. En termes Kimball : Ciqual = dimension Aliment, une ligne d'ingrédient de
recette = fait au grain « ingrédient × recette », kcal et protéines = mesures additives, agrégées
par recette puis divisées par le nombre de portions.

### Éléments

- **A1 (P1) — Import d'un extrait Ciqual.** Script qui lit le fichier Ciqual téléchargé (open data
  Anses) et produit `data/ciqual/aliments.json` limité aux colonnes utiles. Version de la table et
  date d'import tracées. Source et format du fichier à confirmer : `<À DÉFINIR>`.
- **A2 (P1) — Code Ciqual dans le format de recette.** Champ facultatif par ingrédient ; la
  validation vérifie que le code existe dans l'extrait.
- **A3 (P1) — Calcul au build.** kcal, protéines (puis glucides, lipides, fibres) par portion,
  calculés quand tous les ingrédients ont un code ; sinon valeur saisie conservée et signalée
  « estimation manuelle ».
- **A4 (P1) — Gestion des états.** Cru / cuit, égoutté (conserves), partie comestible (épluchures,
  peau, os) : choisir le bon aliment Ciqual ou appliquer un coefficient documenté.
- **A5 (P2) — Écart saisi / calculé.** Rapport qui compare les valeurs saisies aux valeurs calculées
  et signale les écarts de plus de 15 %.
- **A6 (P2) — Macros complètes sur la carte.** Glucides, lipides, fibres, répartition en % de
  l'apport.
- **A7 (P3) — Mise à jour de la table.** Procédure (ou workflow manuel) pour réimporter une
  nouvelle version de Ciqual et voir quelles recettes changent.
- **A8 (P3) — Produits du commerce.** Pour les produits transformés absents de Ciqual (skyr d'une
  marque, lait de coco allégé…), valeurs d'étiquette saisies dans un petit référentiel local.

## Épopée B — Courses et stock

- **B1 (P1) — Liste de courses.** Sélectionner une ou plusieurs recettes et un nombre de portions,
  obtenir une liste regroupée par rayon, quantités additionnées.
- **B2 (P2) — « Ce que j'ai déjà ».** Cocher ce qui est déjà dans le placard pour le retirer de la
  liste.
- **B3 (P2) — Inventaire du stock.** Saisir son stock (frigo, placard, conserves) et proposer les
  recettes qui l'écoulent le mieux.
- **B4 (P3) — Export de la liste.** Copier en texte ou partager vers une appli de notes.

## Épopée C — Planification des repas

- **C1 (P2) — Semaine type.** Placer des recettes sur les midis et soirs de la semaine.
- **C2 (P2) — Bilan de la semaine.** Total kcal et protéines par jour par rapport à un objectif
  configurable (objectif stocké côté navigateur, jamais dans le repo public).
- **C3 (P3) — Rotation.** Suggérer des recettes pas faites depuis longtemps.

## Épopée D — Expérience en cuisine

- **D1 (P1) — Mode cuisine.** Étapes une par une, en gros caractères, écran maintenu allumé.
- **D2 (P2) — Minuteurs.** Un minuteur par étape qui en a besoin.
- **D3 (P2) — Ingrédients cochables** pendant la préparation.
- **D4 (P3) — Lecture vocale des étapes.**

## Épopée E — Contenu des recettes

- **E1 (P1) — Reprise des recettes déjà testées** (bloc 3.1 du plan).
- **E2 (P2) — Photos.** Une photo par recette, compressée, stockée dans le repo.
- **E3 (P2) — Variantes.** Une recette peut avoir des variantes (autre protéine, version végé).
- **E4 (P2) — Journal personnel.** Dates où la recette a été faite, note, remarques (« moins de
  sel »).
- **E5 (P3) — Fiches complètes** à la manière des fiches techniques de labo : coût par portion,
  pourcentages, rendement, temps actif / passif.
- **E6 (P3) — Coût estimé** par portion à partir de prix saisis.

## Épopée F — Recherche et navigation

- **F1 (P2) — Tri** par kcal, protéines, temps de préparation.
- **F2 (P2) — Filtres nutritionnels** : « plus de 35 g de protéines », « moins de 450 kcal ».
- **F3 (P3) — Recettes proches** : partage d'ingrédients ou de tags.

## Épopée G — Application et hors ligne

- **G1 (P2) — PWA.** Installable sur l'écran d'accueil du téléphone, consultable hors ligne.
- **G2 (P3) — Thème sombre.**
- **G3 (P3) — Impression** d'une fiche recette propre (A4).

## Épopée H — Ajout et qualité des données

- **H1 (P1) — Procédure d'ajout depuis un chat** (bloc 2.3 du plan).
- **H2 (P2) — Modèle de recette** prêt à copier (`recettes/_modele.json`) et contrôles
  supplémentaires : unités autorisées, tags normalisés, pas de doublon de titre.
- **H3 (P3) — Import** d'une recette depuis un texte libre ou une URL, relu avant ajout.

## Épopée I — Outillage et qualité du code

- **I1 (P2) — Tests d'interface** légers sur la page (rendu d'une carte, changement de portions).
- **I2 (P2) — Accessibilité** : contrastes, navigation clavier, tailles de texte.
- **I3 (P3) — Mesure de performance** de la page sur mobile.

---

## Questions ouvertes liées au backlog

| # | Question | Réponse |
|---|---|---|
| QB1 | Fichier source Ciqual : quelle version, quel format (CSV, XML, XLSX), où exactement ? | `<À DÉFINIR>` |
| QB2 | Les objectifs nutritionnels (épopée C) restent-ils uniquement dans le navigateur ? | `<À DÉFINIR>` |
| QB3 | Photos dans le repo ou hébergées ailleurs ? | `<À DÉFINIR>` |
