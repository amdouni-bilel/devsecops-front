# BeeStore — Front Angular

Interface d'administration (CRUD produits) pour l'API Spring Boot `beestore`.

- Angular 22 (composants standalone, signals, nouveau control flow)
- Design system SCSS sur mesure (aucune librairie UI), police Inter, icônes SVG inline
- Liste avec statistiques, recherche, filtre par catégorie / statut, tri et pagination
- Formulaire de création / modification avec validation identique au `ProduitRequestDTO`
  (les erreurs 400 renvoyées par le backend s'affichent sous chaque champ)
- Fiche détail, confirmation de suppression, notifications (toasts), responsive mobile

## Démarrage

```bash
# 1. Backend (dossier parent) — API sur http://localhost:8080
./mvnw spring-boot:run

# 2. Front (ce dossier) — http://localhost:4200
npm install
npm start
```

L'URL de l'API se règle dans `src/environments/environment*.ts`
(`apiUrl: 'http://localhost:8080/api/v1'`).
Le backend autorise l'origine `http://localhost:4200` via `config/CorsConfig.java`.

## Structure

```
src/app
├── core/
│   ├── models/produit.model.ts      # Produit, ProduitRequest, ApiError (miroir des DTO)
│   └── services/                    # ProduitService (HTTP), ToastService
├── features/produits/
│   ├── produit-list/                # /produits
│   ├── produit-detail/              # /produits/:id
│   └── produit-form/                # /produits/nouveau, /produits/:id/modifier
├── shared/                          # icon, confirm-dialog, toast
├── app.ts / app.html                # layout (sidebar + topbar)
└── app.routes.ts                    # routes lazy-loaded
```

## Build de production

```bash
npm run build   # → dist/beestore-front/browser
```
