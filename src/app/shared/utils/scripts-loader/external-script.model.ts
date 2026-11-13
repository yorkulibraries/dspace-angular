/**
 * A third-party script that is loaded on demand from a CDN.
 */
export interface ExternalScript {
  name: ExternalScriptsNames;
  src: string;
}

export enum ExternalScriptsNames {
  ALTMETRIC = 'altmetric-embed',
  PLUMX = 'plumx-widget-all',
}

export enum ExternalScriptsStatus {
  LOADED = 'loaded',
  ALREADY_LOADED = 'already loaded',
  NOT_LOADED = 'not loaded',
}

/**
 * Result of a single {@link ExternalScriptLoaderService#load} call.
 */
export interface ExternalScriptLoadResult {
  script: ExternalScriptsNames;
  loaded: boolean;
  status: ExternalScriptsStatus;
}

export const ExternalScriptsList: ExternalScript[] = [
  {
    name: ExternalScriptsNames.ALTMETRIC,
    src: 'https://d1bxh8uas1mnw7.cloudfront.net/assets/embed.js',
  },
  {
    name: ExternalScriptsNames.PLUMX,
    src: 'https://cdn.plu.mx/widget-all.js',
  },
];
