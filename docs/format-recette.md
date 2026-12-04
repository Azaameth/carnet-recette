# Format d'une recette

> Une recette = un fichier `recettes/<id>.json`. `node scripts/recettes.mjs` les valide toutes et
> génère `recettes/index.json` (non versionné, jamais édité à la main). Toute recette invalide fait
> échouer la commande, donc `verify` et la CI.

## Exemple

```json
{
  "id": "wok-canard-ramen",
  "titre": "Wok canard-ramen",
  "section": "rapide",
  "portions": 2,
  "ingredients": [
    { "nom": "Magret de canard sans la peau", "quantite": 300, "unite": "g" },
    { "nom": "Sauce soja", "quantite": 30, "unite": "ml" }
  ],
  "etapes": ["Couper le magret en lamelles.", "Saisir au wok 2 min."],
  "nutrition": { "kcal": 635, "proteines": 48 },
  "conservation": "À consommer tout de suite (1 jour au frigo au maximum)",
  "tags": {
    "proteine": ["canard"],
    "legume": ["brocoli"],
    "feculent": ["nouilles"],
    "conservation": ["frais"]
  }
}
```

## Champs (tous obligatoires, aucun autre accepté)

| Champ | Type | Règle |
|---|---|---|
| `id` | texte | kebab-case, identique au nom du fichier sans `.json` |
| `titre` | texte | non vide ; l'index est trié dessus |
| `section` | texte | `rapide` (soir, week-end, avec du frais) ou `batch` (lots à conserver) |
| `portions` | entier | portions de base, de 1 à 20 ; les quantités correspondent à ce nombre |
| `ingredients` | liste | au moins un ; chaque élément `{ nom, quantite, unite }` |
| `ingredients[].quantite` | nombre | strictement positif |
| `ingredients[].unite` | texte | `g`, ou `ml` pour les liquides ; jamais cuillère, pincée ni pièce (D7) |
| `etapes` | liste de textes | au moins une, dans l'ordre |
| `nutrition` | objet | `{ kcal, proteines }` **par portion**, nombres positifs ; ce sont des estimations (D3) |
| `conservation` | texte | durée et lieu, en clair (« 4 jours au frigo, 3 mois au congélateur ») |
| `tags` | objet | les 4 familles ci-dessous, chacune une liste (vide permise, sauf `conservation`) |

## Tags (vocabulaire fermé)

Un tag hors de ces listes fait échouer la validation. Pour en ajouter un : l'ajouter dans `TAGS`
de `scripts/recettes.mjs` **et** ici, dans la même PR.

| Famille | Valeurs |
|---|---|
| `proteine` | poulet, dinde, boeuf, porc, canard, agneau, poisson, fruits-de-mer, oeufs, laitier, legumineuses, tofu |
| `legume` | butternut, potiron, courgette, aubergine, epinards, brocoli, chou, chou-fleur, carotte, poivron, tomate, champignons, haricots-verts, poireau, petits-pois, salade, oignon |
| `feculent` | riz, pates, nouilles, pommes-de-terre, patate-douce, quinoa, semoule, boulgour, pain |
| `conservation` | congelateur, frigo, frais (à consommer frais) |

## Index

`recettes/index.json` contient les recettes complètes (ingrédients compris, pour la recherche du
bloc 2.2), triées par titre sans tenir compte des accents ni de la casse.
