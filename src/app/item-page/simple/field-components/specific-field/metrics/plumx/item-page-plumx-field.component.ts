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
  MetricsIdentifierType,
} from '../metrics-identifiers';

/**
 * The query parameter PlumX uses for each identifier type it supports.
 * See https://plu.mx/plum/developers/widgets
 */
const PLUMX_PARAMETERS: Partial<Record<MetricsIdentifierType, string>> = {
  doi: 'doi',
  pmid: 'pmid',
  isbn: 'isbn',
  arxiv: 'arxiv',
};

/**
 * Shows the PlumX "plum print" popup badge for an item, looked up by its first DOI, PMID, ISBN or arXiv id.
 */
@Component({
  selector: 'ds-item-page-plumx-field',
  templateUrl: './item-page-plumx-field.component.html',
})
export class ItemPagePlumxFieldComponent implements OnChanges, AfterViewInit {

  @Input() item: Item;

  /**
   * Link to the item's PlumX page, which the PlumX script turns into the badge
   */
  href: string;

  constructor(private scriptLoader: ExternalScriptLoaderService) {
  }

  ngOnChanges(): void {
    const identifier = getFirstMetricsIdentifier(this.item, Object.keys(PLUMX_PARAMETERS) as MetricsIdentifierType[]);
    this.href = identifier
      ? `https://plu.mx/plum/a/?${PLUMX_PARAMETERS[identifier.type]}=${encodeURIComponent(identifier.value)}`
      : undefined;
  }

  ngAfterViewInit(): void {
    if (!this.href) {
      return;
    }
    void this.scriptLoader.load(ExternalScriptsNames.PLUMX).then(([result]) => {
      // On first load the script scans the page by itself; afterwards it has to be re-initialised.
      if (result.status === ExternalScriptsStatus.ALREADY_LOADED) {
        (window as any).__plumX?.widgets?.init?.();
      }
    });
  }
}
