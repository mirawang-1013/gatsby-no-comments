import "gatsby-cypress"

declare global {
  namespace Cypress {
    interface Chainable {
      
      assertRoute(value: string): Chainable<JQuery<HTMLElement>>
    }
  }
}

Cypress.Commands.add(`assertRoute`, route => {
  cy.url().should(`equal`, `${window.location.origin}${route}`)
})
