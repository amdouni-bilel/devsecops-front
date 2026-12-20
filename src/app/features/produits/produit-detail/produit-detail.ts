import { ChangeDetectionStrategy, Component, inject, input, signal, OnInit } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { ApiError, Product } from '../../../core/models/produit.model';
import { Icon } from '../../../shared/icon/icon';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-produit-detail',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, Icon, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produit-detail.html',
  styleUrl: './produit-detail.scss',
})
export class ProduitDetail implements OnInit {
  private readonly api = inject(ProduitService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly produit = signal<Product | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly confirmation = signal(false);
  protected readonly suppression = signal(false);

  ngOnInit() {
    this.api.getById(+this.id()).subscribe({
      next: (p) => this.produit.set(p),
      error: (e: ApiError) => this.error.set(e.message),
    });
  }

  protected supprimer() {
    const p = this.produit();
    if (!p) return;
    this.suppression.set(true);
    this.api.delete(p.id).subscribe({
      next: () => {
        this.toast.success(`« ${p.name} » a été supprimé.`);
        this.router.navigate(['/produits']);
      },
      error: (e: ApiError) => {
        this.toast.error(e.message);
        this.suppression.set(false);
      },
    });
  }
}
