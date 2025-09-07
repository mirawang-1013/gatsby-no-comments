

import "gatsby-cypress"

declare global {
  namespace Cypress {
    interface Chainable {
      
      assertRoute(value: string): Chainable<JQuery<HTMLElement>>
    }
  }
}

const PATH_PREFIX = Cypress.env(`PATH_PREFIX`) || ``

Cypress.Commands.add(`assertRoute`, route => {
  cy.url().should(`equal`, `${window.location.origin}${PATH_PREFIX}${route}`)
})
