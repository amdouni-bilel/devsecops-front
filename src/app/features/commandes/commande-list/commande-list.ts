import { ChangeDetectionStrategy, Component, computed, inject, input, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CommandeService } from '../../../core/services/commande.service';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { ApiError, Product } from '../../../core/models/produit.model';
import { Order, OrderStatus } from '../../../core/models/commande.model';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-commande-list',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './commande-list.html',
  styleUrls: [
    '../../produits/produit-list/produit-list.scss',
    '../../produits/produit-form/produit-form.scss',
    './commande-list.scss',
  ],
})
export class CommandeList implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly commandes = inject(CommandeService);
  private readonly produits = inject(ProduitService);
  private readonly toast = inject(ToastService);

  /** Paramètre d'URL ?produit=ID (lien « Commander » depuis la page Produits). */
  readonly produit = input<string>();

  // --- état
  protected readonly orders = signal<Order[]>([]);
  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly erreurCommandes = signal<string | null>(null);
  protected readonly erreurProduits = signal<string | null>(null);
  protected readonly saving = signal(false);

  // --- formulaire : correspond à CreateOrderRequest côté order-service
  protected readonly form = this.fb.group({
    productId: [null as number | null, [Validators.required]],
    quantity: [1, [Validators.required, Validators.min(1), Validators.max(100), Validators.pattern(/^\d+$/)]],
    customerName: ['', [Validators.required, Validators.maxLength(100)]],
  });

  // --- dérivés
  /** Index id -> produit : order-service ne stocke que productId, le nom vient de product-service. */
  protected readonly produitsParId = computed(() => new Map(this.products().map((p) => [p.id, p])));

  protected readonly triees = computed(() => [...this.orders()].sort((a, b) => b.id - a.id));

  protected readonly stats = computed(() => {
    const list = this.orders();
    const count = (s: OrderStatus) => list.filter((o) => o.status === s).length;
    return { total: list.length, pending: count('PENDING'), confirmed: count('CONFIRMED'), rejected: count('REJECTED') };
  });

  ngOnInit() {
    const preselection = Number(this.produit());
    if (preselection) this.form.controls.productId.setValue(preselection);
    this.charger();
  }

  protected charger() {
    this.loading.set(true);
    this.erreurCommandes.set(null);
    this.erreurProduits.set(null);

    // Les deux microservices sont appelés indépendamment :
    // si l'un est arrêté, l'autre partie de la page continue de fonctionner.
    this.produits.getAll().subscribe({
      next: (list) => this.products.set(list),
      error: (e: ApiError) => this.erreurProduits.set(e.message),
    });
    this.commandes.getAll().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.erreurCommandes.set(e.message);
        this.loading.set(false);
      },
    });
  }

  protected nomProduit(id: number): string {
    return this.produitsParId().get(id)?.name ?? `Produit #${id}`;
  }

  protected erreur(champ: keyof typeof this.form.controls): string | null {
    const c = this.form.controls[champ];
    if (!c.touched || !c.errors) return null;
    if (c.errors['server']) return c.errors['server'];
    if (c.errors['required']) return 'Ce champ est obligatoire.';
    if (c.errors['min']) return 'La quantité doit être au moins 1.';
    if (c.errors['max']) return 'La quantité ne peut pas dépasser 100 par commande.';
    if (c.errors['pattern']) return 'Veuillez saisir un nombre entier.';
    if (c.errors['maxlength']) return 'Au plus 100 caractères.';
    return 'Valeur invalide.';
  }

  protected commander() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.commandes
      .create({ productId: Number(v.productId), quantity: Number(v.quantity), customerName: v.customerName.trim() })
      .subscribe({
        next: (o) => {
          this.orders.update((list) => [...list, o]);
          this.toast.success(`Commande #${o.id} enregistrée (${o.status}) et publiée dans Kafka.`);
          this.form.reset({ productId: v.productId, quantity: 1, customerName: '' });
          this.saving.set(false);
        },
        error: (e: ApiError) => {
          // Le serveur reste la référence : il renvoie le détail par champ (ApiError.details)
          if (e.status === 400 && e.details) {
            for (const [champ, msg] of Object.entries(e.details)) {
              const ctrl = this.form.get(champ);
              ctrl?.setErrors({ server: msg });
              ctrl?.markAsTouched();
            }
          }
          this.toast.error(e.message);
          this.saving.set(false);
        },
      });
  }

  protected libelleStatut(s: OrderStatus): string {
    return s === 'PENDING' ? 'En attente' : s === 'CONFIRMED' ? 'Confirmée' : 'Rejetée';
  }

  /** Rafraîchit uniquement les commandes (pour voir un changement de statut). */
  protected actualiserCommandes() {
    forkJoin({ o: this.commandes.getAll(), p: this.produits.getAll() }).subscribe({
      next: ({ o, p }) => {
        this.orders.set(o);
        this.products.set(p);
      },
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }
}
