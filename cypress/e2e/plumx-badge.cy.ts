// Runs against the real PlumX script, so it also notices when PlumX changes or retires its widget again.
describe('PlumX badge', () => {
  const ITEM = Cypress.expose('DSPACE_TEST_ENTITY_PUBLICATION');
  const KNOWN_DOI = '10.7202/1065722ar';
  const UNKNOWN_DOI = '10.9999/doesnotexist123';
  const PLUMX_API = 'https://api.plu.mx/**';

  /**
   * Open the test publication as if it had the given DOI
   */
  function visitItemWithDoi(doi: string) {
    cy.intercept({ method: 'GET', pathname: `**/api/core/items/${ITEM}` }, (req) => {
      req.continue((res) => {
        res.body.metadata['dc.identifier.doi'] = [
          { value: doi, language: null, authority: null, confidence: -1, place: 0 },
        ];
      });
    });
    // Drop the data a production build embeds in the page, so the browser requests the item itself
    cy.intercept({ method: 'GET', pathname: `/entities/publication/${ITEM}` }, (req) => {
      req.continue((res) => {
        res.body = res.body.replace(/<script id="dspace-angular-state" type="application\/json">[\s\S]*?<\/script>/, '');
      });
    });
    cy.visit(`/entities/publication/${ITEM}`);
    cy.get('ds-item-page', { timeout: 20000 }).should('be.visible');
  }

  it('should show the badge and link to the current PlumX details page', () => {
    visitItemWithDoi(KNOWN_DOI);

    cy.get('ds-item-page-plumx-field svg', { timeout: 20000 }).should('be.visible');
    cy.get('ds-item-page-metrics-field').contains('Metrics').should('be.visible');

    // The details popup opens on hover (React listens to mouseover to detect mouseenter)
    cy.get('ds-item-page-plumx-field button').trigger('mouseover');
    cy.get('ds-item-page-plumx-field').contains('a', 'see details')
      .should('be.visible')
      .and('have.attr', 'href', `https://plumx.elsevier.com/a/?doi=${encodeURIComponent(KNOWN_DOI)}`);
    cy.screenshot('plumx-badge-popup', { capture: 'viewport' });

    // Nothing may be left that uses the retired widget
    cy.get('script[src*="cdn.plu.mx"], a[href*="//plu.mx/"]').should('not.exist');
  });

  it('should show nothing for an item PlumX does not know', () => {
    cy.intercept(PLUMX_API).as('plumx');
    visitItemWithDoi(UNKNOWN_DOI);

    cy.wait('@plumx', { timeout: 20000 });
    cy.get('ds-item-page-plumx-field plumx-widget').should('exist').and('have.text', '');
    cy.get('ds-item-page-plumx-field svg').should('not.exist');
  });

  it('should show nothing when PlumX is unavailable', () => {
    cy.intercept(PLUMX_API, { statusCode: 500, body: {} }).as('plumx');
    visitItemWithDoi(KNOWN_DOI);

    cy.wait('@plumx', { timeout: 20000 });
    // The widget draws its own error message, which visitors should not see
    cy.get('ds-item-page-plumx-field plumx-widget [role="alert"]').should('exist').and('not.be.visible');
  });
});
