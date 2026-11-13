import {
  Component,
  Inject,
  Input,
} from '@angular/core';
import {
  APP_CONFIG,
  AppConfig,
} from '@dspace/config/app-config.interface';
import { Item } from '@dspace/core/shared/item.model';

import { ItemPageAltmetricFieldComponent } from './altmetric/item-page-altmetric-field.component';
import { ItemPagePlumxFieldComponent } from './plumx/item-page-plumx-field.component';

/**
 * Shows the third-party metrics badges (Altmetric, PlumX) on the simple item page.
 * Each badge can be switched off with item.metrics in the UI config.
 */
@Component({
  selector: 'ds-item-page-metrics-field',
  templateUrl: './item-page-metrics-field.component.html',
  imports: [
    ItemPageAltmetricFieldComponent,
    ItemPagePlumxFieldComponent,
  ],
})
export class ItemPageMetricsFieldComponent {

  @Input() item: Item;

  readonly showAltmetric: boolean;

  readonly showPlumx: boolean;

  constructor(@Inject(APP_CONFIG) appConfig: AppConfig) {
    this.showAltmetric = appConfig.item?.metrics?.altmetric?.enabled ?? false;
    this.showPlumx = appConfig.item?.metrics?.plumx?.enabled ?? false;
  }
}
