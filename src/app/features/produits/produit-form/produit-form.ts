import { ChangeDetectionStrategy, Component, computed, inject, input, signal, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProduitService } from '../../../core/services/produit.service';
import { ToastService } from '../../../core/services/toast.service';
import { ApiError, ProductRequest } from '../../../core/models/produit.model';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-produit-form',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produit-form.html',
  styleUrl: './produit-form.scss',
})
export class ProduitForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ProduitService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** Paramètre de route `:id` (absent en création). */
  readonly id = input<string>();

  protected readonly modeEdition = computed(() => !!this.id());
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly erreurGlobale = signal<string | null>(null);

  // Règles alignées sur l'entité Product de product-service (@NotBlank name, @Min(0) price et stock)
  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    stock: [0 as number | null, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.loading.set(true);
    this.api.getById(+id).subscribe({
      next: (p) => {
        this.form.patchValue({
          name: p.name,
          description: p.description ?? '',
          price: p.price,
          stock: p.stock,
        });
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.toast.error(e.message);
        this.router.navigate(['/produits']);
      },
    });
  }

  protected erreur(champ: keyof typeof this.form.controls): string | null {
    const c = this.form.controls[champ];
    if (!c.touched || !c.errors) return null;
    const e = c.errors;
    if (e['server']) return e['server'];
    if (e['required']) return 'Ce champ est obligatoire.';
    if (e['maxlength']) return `Au plus ${e['maxlength'].requiredLength} caractères.`;
    if (e['min']) return 'La valeur ne peut pas être négative.';
    if (e['pattern']) return 'Veuillez saisir un nombre entier.';
    return 'Valeur invalide.';
  }

  protected enregistrer() {
    this.erreurGlobale.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body: ProductRequest = {
      name: v.name.trim(),
      description: v.description.trim() || null,
      price: Number(v.price),
      stock: Number(v.stock),
    };

    this.saving.set(true);
    const id = this.id();
    const req$ = id ? this.api.update(+id, body) : this.api.create(body);
    req$.subscribe({
      next: (p) => {
        this.toast.success(id ? `« ${p.name} » a été mis à jour.` : `« ${p.name} » a été créé.`);
        this.router.navigate(['/produits', p.id]);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        // Erreurs de validation renvoyées par le GlobalExceptionHandler du service :
        // chaque message est affiché sous le champ concerné.
        if (e.status === 400 && e.details) {
          for (const [champ, msg] of Object.entries(e.details)) {
            const ctrl = this.form.get(champ);
            ctrl?.setErrors({ server: msg });
            ctrl?.markAsTouched();
          }
        }
        this.erreurGlobale.set(e.message);
      },
    });
  }
}
