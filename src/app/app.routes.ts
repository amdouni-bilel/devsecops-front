import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'produits' },
  {
    path: 'produits',
    title: 'Produits · BeeStore',
    loadComponent: () =>
      import('./features/produits/produit-list/produit-list').then((m) => m.ProduitList),
  },
  {
    path: 'produits/nouveau',
    title: 'Nouveau produit · BeeStore',
    loadComponent: () =>
      import('./features/produits/produit-form/produit-form').then((m) => m.ProduitForm),
  },
  {
    path: 'produits/:id',
    title: 'Détail produit · BeeStore',
    loadComponent: () =>
      import('./features/produits/produit-detail/produit-detail').then((m) => m.ProduitDetail),
  },
  {
    path: 'produits/:id/modifier',
    title: 'Modifier le produit · BeeStore',
    loadComponent: () =>
      import('./features/produits/produit-form/produit-form').then((m) => m.ProduitForm),
  },
  {
    path: 'commandes',
    title: 'Commandes · BeeStore',
    loadComponent: () =>
      import('./features/commandes/commande-list/commande-list').then((m) => m.CommandeList),
  },
  { path: '**', redirectTo: 'produits' },
];
