import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { ApiError, Product } from '../../../core/models/produit.model';
import { Icon } from '../../../shared/icon/icon';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

type SortKey = 'id' | 'name' | 'price' | 'stock';
type StockFiltre = 'tous' | 'faible' | 'rupture';

const STOCK_FAIBLE = 5;

@Component({
  selector: 'app-produit-list',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, Icon, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produit-list.html',
  styleUrl: './produit-list.scss',
})
export class ProduitList {
  private readonly api = inject(ProduitService);
  private readonly toast = inject(ToastService);

  protected readonly stockFaible = STOCK_FAIBLE;
  protected readonly pageSize = 8;

  // --- état
  protected readonly produits = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly recherche = signal('');
  protected readonly filtreStock = signal<StockFiltre>('tous');
  protected readonly sortKey = signal<SortKey>('id');
  protected readonly sortDir = signal<1 | -1>(-1);
  protected readonly page = signal(1);
  protected readonly aSupprimer = signal<Product | null>(null);
  protected readonly suppressionEnCours = signal(false);

  // --- dérivés
  protected readonly stats = computed(() => {
    const list = this.produits();
    return {
      total: list.length,
      stockFaible: list.filter((p) => p.stock > 0 && p.stock <= STOCK_FAIBLE).length,
      valeurStock: list.reduce((s, p) => s + p.price * p.stock, 0),
      ruptures: list.filter((p) => p.stock === 0).length,
    };
  });

  protected readonly filtres = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    const f = this.filtreStock();
    const key = this.sortKey();
    const dir = this.sortDir();

    return this.produits()
      .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q))
      .filter((p) =>
        f === 'faible' ? p.stock > 0 && p.stock <= STOCK_FAIBLE : f === 'rupture' ? p.stock === 0 : true,
      )
      .sort((a, b) => {
        const va = a[key];
        const vb = b[key];
        return (typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'fr')) * dir;
      });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtres().length / this.pageSize)));
  protected readonly pageCourante = computed(() => Math.min(this.page(), this.totalPages()));
  protected readonly visibles = computed(() => {
    const start = (this.pageCourante() - 1) * this.pageSize;
    return this.filtres().slice(start, start + this.pageSize);
  });
  protected readonly filtresActifs = computed(() => !!this.recherche() || this.filtreStock() !== 'tous');

  constructor() {
    this.charger();
  }

  protected charger() {
    this.loading.set(true);
    this.error.set(null);
    this.api.getAll().subscribe({
      next: (list) => {
        this.produits.set(list);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  protected trier(key: SortKey) {
    if (this.sortKey() === key) this.sortDir.update((d) => (d === 1 ? -1 : 1));
    else {
      this.sortKey.set(key);
      this.sortDir.set(1);
    }
  }

  protected setFiltre<T>(setter: (v: T) => void, value: T) {
    setter(value);
    this.page.set(1);
  }

  protected reinitialiser() {
    this.recherche.set('');
    this.filtreStock.set('tous');
    this.page.set(1);
  }

  protected confirmerSuppression() {
    const p = this.aSupprimer();
    if (!p) return;
    this.suppressionEnCours.set(true);
    this.api.delete(p.id).subscribe({
      next: () => {
        this.produits.update((list) => list.filter((x) => x.id !== p.id));
        this.toast.success(`« ${p.name} » a été supprimé.`);
        this.aSupprimer.set(null);
        this.suppressionEnCours.set(false);
      },
      error: (e: ApiError) => {
        this.toast.error(e.message);
        this.suppressionEnCours.set(false);
      },
    });
  }

  protected readonly setRecherche = (v: string) => this.recherche.set(v);
  protected readonly setFiltreStock = (v: StockFiltre) => this.filtreStock.set(v);
}
