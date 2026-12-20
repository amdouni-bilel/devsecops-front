import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'box' | 'plus' | 'search' | 'edit' | 'trash' | 'eye' | 'arrow-left' | 'x'
  | 'check' | 'alert' | 'info' | 'refresh' | 'tag' | 'layers' | 'coins' | 'package-x'
  | 'grid' | 'list' | 'api' | 'menu' | 'cart';

/** Icônes SVG inline (style trait, 24x24) : aucune dépendance externe. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', '[style.width.px]': 'size()', '[style.height.px]': 'size()' },
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name()) {
        @case ('box') { <path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/> }
        @case ('plus') { <path d="M12 5v14M5 12h14"/> }
        @case ('search') { <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/> }
        @case ('edit') { <path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/> }
        @case ('trash') { <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/> }
        @case ('eye') { <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/> }
        @case ('arrow-left') { <path d="M19 12H5M12 19l-7-7 7-7"/> }
        @case ('x') { <path d="M18 6 6 18M6 6l12 12"/> }
        @case ('check') { <path d="M20 6 9 17l-5-5"/> }
        @case ('alert') { <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/> }
        @case ('info') { <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/> }
        @case ('refresh') { <path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/> }
        @case ('tag') { <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/> }
        @case ('layers') { <path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/> }
        @case ('coins') { <circle cx="9" cy="9" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.4 18.1"/> }
        @case ('package-x') { <path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m9.5 10.5 5 5M14.5 10.5l-5 5"/> }
        @case ('grid') { <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/> }
        @case ('list') { <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/> }
        @case ('api') { <path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/> }
        @case ('menu') { <path d="M3 6h18M3 12h18M3 18h18"/> }
        @case ('cart') { <circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6"/> }
      }
    </svg>
  `,
  styles: `:host{display:inline-flex;flex-shrink:0} svg{width:100%;height:100%}`,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(18);
}
