import {
  AfterViewInit,
  Component,
  Input,
  OnChanges,
} from '@angular/core';
import { Item } from '@dspace/core/shared/item.model';

import {
  ExternalScriptsNames,
  ExternalScriptsStatus,
} from '../../../../../../shared/utils/scripts-loader/external-script.model';
import { ExternalScriptLoaderService } from '../../../../../../shared/utils/scripts-loader/external-script-loader.service';
import {
  getFirstMetricsIdentifier,
  MetricsIdentifier,
  MetricsIdentifierType,
} from '../metrics-identifiers';

/**
 * The data-* attribute the Altmetric embed script reads for each identifier type.
 * See https://badge-docs.altmetric.com/getting-started.html
 */
const ALTMETRIC_ATTRIBUTES: Record<MetricsIdentifierType, string> = {
  doi: 'data-doi',
  handle: 'data-handle',
  pmid: 'data-pmid',
  isbn: 'data-isbn',
  arxiv: 'data-arxiv-id',
  uri: 'data-uri',
};

/**
 * Shows the Altmetric "donut" badge for an item, looked up by its first DOI, handle, PMID, ISBN, arXiv id or URI.
 * The badge hides itself when Altmetric has no mentions of the item.
 */
@Component({
  selector: 'ds-item-page-altmetric-field',
  templateUrl: './item-page-altmetric-field.component.html',
})
export class ItemPageAltmetricFieldComponent implements OnChanges, AfterViewInit {

  @Input() item: Item;

  identifier: MetricsIdentifier;

  attributeName: string;

  constructor(private scriptLoader: ExternalScriptLoaderService) {
  }

  ngOnChanges(): void {
    this.identifier = getFirstMetricsIdentifier(this.item, Object.keys(ALTMETRIC_ATTRIBUTES) as MetricsIdentifierType[]);
    this.attributeName = this.identifier ? ALTMETRIC_ATTRIBUTES[this.identifier.type] : undefined;
  }

  ngAfterViewInit(): void {
    if (!this.identifier) {
      return;
    }
    void this.scriptLoader.load(ExternalScriptsNames.ALTMETRIC).then(([result]) => {
      // On first load the script scans the page by itself. When it was already on the page (e.g. after
      // navigating to another item) it has to be told to look for new badges.
      if (result.status === ExternalScriptsStatus.ALREADY_LOADED) {
        (window as any)._altmetric_embed_init?.();
      }
    });
  }
}
