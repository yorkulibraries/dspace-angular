import {
  DOCUMENT,
  isPlatformBrowser,
} from '@angular/common';
import {
  Inject,
  Injectable,
  PLATFORM_ID,
} from '@angular/core';

import {
  ExternalScriptLoadResult,
  ExternalScriptsList,
  ExternalScriptsNames,
  ExternalScriptsStatus,
} from './external-script.model';

/**
 * Loads third-party scripts (e.g. the Altmetric and PlumX badge widgets) by appending a script tag to the
 * document head. Each script is only requested once; later calls resolve with
 * {@link ExternalScriptsStatus.ALREADY_LOADED} so callers know they have to re-initialise the widget themselves.
 *
 * During server side rendering nothing is loaded and every script resolves as {@link ExternalScriptsStatus.NOT_LOADED}.
 */
@Injectable({ providedIn: 'root' })
export class ExternalScriptLoaderService {

  private readonly sources = new Map<ExternalScriptsNames, string>(
    ExternalScriptsList.map(({ name, src }) => [name, src]),
  );

  private readonly loaded = new Set<ExternalScriptsNames>();

  private readonly pending = new Map<ExternalScriptsNames, Promise<ExternalScriptLoadResult>>();

  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {
  }

  /**
   * Load the given scripts
   * @param scripts the scripts to load
   * @returns one result per requested script, never rejects
   */
  load(...scripts: ExternalScriptsNames[]): Promise<ExternalScriptLoadResult[]> {
    return Promise.all(scripts.map((script) => this.loadScript(script)));
  }

  private loadScript(name: ExternalScriptsNames): Promise<ExternalScriptLoadResult> {
    if (!isPlatformBrowser(this.platformId) || !this.sources.has(name)) {
      return Promise.resolve(this.result(name, ExternalScriptsStatus.NOT_LOADED));
    }
    if (this.loaded.has(name)) {
      return Promise.resolve(this.result(name, ExternalScriptsStatus.ALREADY_LOADED));
    }
    if (this.pending.has(name)) {
      // A second component asked while the first request is still in flight: it has to init the widget itself
      return this.pending.get(name).then((res) => res.loaded ? this.result(name, ExternalScriptsStatus.ALREADY_LOADED) : res);
    }

    const promise = new Promise<ExternalScriptLoadResult>((resolve) => {
      const script: HTMLScriptElement = this.document.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.src = this.sources.get(name);
      script.onload = () => {
        this.loaded.add(name);
        this.pending.delete(name);
        resolve(this.result(name, ExternalScriptsStatus.LOADED));
      };
      script.onerror = () => {
        // Remove the broken tag so a later page can retry
        script.remove();
        this.pending.delete(name);
        resolve(this.result(name, ExternalScriptsStatus.NOT_LOADED));
      };
      this.document.head.appendChild(script);
    });
    this.pending.set(name, promise);
    return promise;
  }

  private result(script: ExternalScriptsNames, status: ExternalScriptsStatus): ExternalScriptLoadResult {
    return { script, loaded: status !== ExternalScriptsStatus.NOT_LOADED, status };
  }
}
