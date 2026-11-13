import { Item } from '@dspace/core/shared/item.model';

/**
 * The kinds of identifier the Altmetric and PlumX badges can look an item up by.
 */
export type MetricsIdentifierType = 'doi' | 'handle' | 'pmid' | 'isbn' | 'arxiv' | 'uri';

export interface MetricsIdentifier {
  type: MetricsIdentifierType;
  value: string;
}

const DOI_URL_PREFIX = /^https?:\/\/(dx\.)?doi\.org\//i;
const HANDLE_URL_PREFIX = /^https?:\/\/hdl\.handle\.net\//i;

/**
 * Collect the identifiers of an item that the metrics badges understand, in order of preference.
 * DOIs and handles stored as full URLs are reduced to the bare identifier.
 * @param item the item to read the metadata from
 * @param types the identifier types the caller supports
 */
export function getMetricsIdentifiers(item: Item, types: MetricsIdentifierType[]): MetricsIdentifier[] {
  if (!item) {
    return [];
  }
  const uris: string[] = item.allMetadataValues('dc.identifier.uri') ?? [];
  const candidates: { type: MetricsIdentifierType, value: string }[] = [
    { type: 'doi', value: strip(item.firstMetadataValue('dc.identifier.doi'), DOI_URL_PREFIX) },
    { type: 'doi', value: strip(uris.find((uri) => DOI_URL_PREFIX.test(uri)), DOI_URL_PREFIX) },
    { type: 'handle', value: strip(uris.find((uri) => HANDLE_URL_PREFIX.test(uri)), HANDLE_URL_PREFIX) },
    { type: 'pmid', value: clean(item.firstMetadataValue('dc.identifier.pmid')) },
    { type: 'isbn', value: clean(item.firstMetadataValue('dc.identifier.isbn')) },
    { type: 'arxiv', value: clean(item.firstMetadataValue('dc.identifier.arxiv')) },
    { type: 'uri', value: clean(uris[0]) },
  ];
  return candidates.filter((c) => types.includes(c.type) && c.value);
}

/**
 * The first identifier of an item that the metrics badges understand, or undefined if there is none.
 */
export function getFirstMetricsIdentifier(item: Item, types: MetricsIdentifierType[]): MetricsIdentifier | undefined {
  return getMetricsIdentifiers(item, types)[0];
}

function clean(value: string): string {
  return value?.trim() || undefined;
}

function strip(value: string, prefix: RegExp): string {
  return clean(value?.trim().replace(prefix, ''));
}
