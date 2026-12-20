import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-confirm-dialog',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'cancel.emit()' },
  template: `
    <div class="backdrop" (click)="cancel.emit()"></div>
    <div class="dialog" role="alertdialog" aria-modal="true" [attr.aria-label]="title()">
      <div class="dialog__icon"><app-icon name="trash" [size]="22" /></div>
      <h2 class="dialog__title">{{ title() }}</h2>
      <p class="dialog__text">{{ message() }}</p>
      <div class="dialog__actions">
        <button class="btn btn--secondary" (click)="cancel.emit()" [disabled]="busy()">Annuler</button>
        <button class="btn btn--danger" (click)="confirm.emit()" [disabled]="busy()">
          @if (busy()) { <span class="spinner"></span> }
          {{ confirmLabel() }}
        </button>
      </div>
    </div>
  `,
})
export class ConfirmDialog {
  readonly title = input('Confirmer');
  readonly message = input('');
  readonly confirmLabel = input('Supprimer');
  readonly busy = input(false);
  readonly confirm = output<void>();
  readonly cancel = output<void>();
}
