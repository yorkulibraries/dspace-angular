import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  Input,
  OnDestroy,
  PLATFORM_ID,
} from '@angular/core';
import {
  APP_CONFIG,
  AppConfig,
} from '@dspace/config/app-config.interface';
import { Item } from '@dspace/core/shared/item.model';
import { TranslateModule } from '@ngx-translate/core';

import { MetadataFieldWrapperComponent } from '../../../../../shared/metadata-field-wrapper/metadata-field-wrapper.component';
import { ItemPageAltmetricFieldComponent } from './altmetric/item-page-altmetric-field.component';
import { ItemPagePlumxFieldComponent } from './plumx/item-page-plumx-field.component';

/**
 * Shows the third-party metrics badges (Altmetric, PlumX) on the simple item page.
 * Each badge can be switched off with item.metrics in the UI config.
 * The "Metrics" heading only appears once at least one badge has actually been drawn,
 * so items the providers don't know about don't get an empty section.
 */
@Component({
  selector: 'ds-item-page-metrics-field',
  templateUrl: './item-page-metrics-field.component.html',
  imports: [
    ItemPageAltmetricFieldComponent,
    ItemPagePlumxFieldComponent,
    MetadataFieldWrapperComponent,
    TranslateModule,
  ],
})
export class ItemPageMetricsFieldComponent implements AfterViewInit, OnDestroy {

  @Input() item: Item;

  readonly showAltmetric: boolean;

  readonly showPlumx: boolean;

  /**
   * Whether a badge is visible, and so the heading should be shown
   */
  showTitle = false;

  private observer: MutationObserver;

  constructor(
    @Inject(APP_CONFIG) appConfig: AppConfig,
    @Inject(PLATFORM_ID) private platformId: object,
    private elementRef: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef,
  ) {
    this.showAltmetric = appConfig.item?.metrics?.altmetric?.enabled ?? false;
    this.showPlumx = appConfig.item?.metrics?.plumx?.enabled ?? false;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId) || !(this.showAltmetric || this.showPlumx)) {
      return;
    }
    // The badge scripts draw (or hide) the badges asynchronously, so watch for their changes
    this.observer = new MutationObserver(() => this.updateTitle());
    this.observer.observe(this.elementRef.nativeElement, { childList: true, subtree: true, attributes: true });
    this.updateTitle();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private updateTitle(): void {
    // Altmetric draws its donut as an <img>, PlumX draws its print as an <svg>
    const badges = Array.from(this.elementRef.nativeElement.querySelectorAll<Element>('.badge-slot img, .badge-slot svg'));
    const visible = badges.some((badge) => badge.getClientRects().length > 0);
    if (visible !== this.showTitle) {
      this.showTitle = visible;
      this.cdr.detectChanges();
    }
  }
}
