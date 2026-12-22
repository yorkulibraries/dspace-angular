import {
  AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Input,
  OnChanges,
} from '@angular/core';
import { Item } from '@dspace/core/shared/item.model';

import { ExternalScriptsNames } from '../../../../../../shared/utils/scripts-loader/external-script.model';
import { ExternalScriptLoaderService } from '../../../../../../shared/utils/scripts-loader/external-script-loader.service';
import {
  getFirstMetricsIdentifier,
  MetricsIdentifier,
  MetricsIdentifierType,
} from '../metrics-identifiers';

/**
 * The identifier types PlumX supports. Our names for them are the same as PlumX's.
 * See https://plumx.elsevier.com/plum/developers/widgets
 */
const PLUMX_IDENTIFIER_TYPES: MetricsIdentifierType[] = ['doi', 'pmid', 'isbn', 'arxiv'];

/**
 * Shows the PlumX "plum print" popup badge for an item, looked up by its first DOI, PMID, ISBN or arXiv id.
 */
@Component({
  selector: 'ds-item-page-plumx-field',
  templateUrl: './item-page-plumx-field.component.html',
  styleUrls: ['./item-page-plumx-field.component.scss'],
  // <plumx-widget> is a custom element, defined by the PlumX script
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ItemPagePlumxFieldComponent implements OnChanges, AfterViewInit {

  @Input() item: Item;

  /**
   * The identifier to look the item up by, undefined if it has none that PlumX supports
   */
  identifier: MetricsIdentifier;

  /**
   * Options for the PlumX widget, which it reads as JSON
   */
  readonly widgetConfig = JSON.stringify({ hideWhenEmpty: true, popupDirection: 'right' });

  constructor(private scriptLoader: ExternalScriptLoaderService) {
  }

  ngOnChanges(): void {
    this.identifier = getFirstMetricsIdentifier(this.item, PLUMX_IDENTIFIER_TYPES);
  }

  ngAfterViewInit(): void {
    if (this.identifier) {
      // Once the script is loaded the browser draws every <plumx-widget> by itself, also ones added later
      void this.scriptLoader.load(ExternalScriptsNames.PLUMX);
    }
  }
}
