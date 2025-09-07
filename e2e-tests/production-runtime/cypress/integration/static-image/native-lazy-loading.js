Cypress.on('uncaught:exception', (err) => {
  if ((err.message.includes('Minified React error #418') || err.message.includes('Minified React error #423') || err.message.includes('Minified React error #425')) && Cypress.env(`TEST_PLUGIN_OFFLINE`)) {
    return false
  }
})

describe(`gatsby-plugin-image / native lazy loading`, () => {
  beforeEach(() => {
    
    
    cy.wrap(Cypress.config().baseUrl).should(`not.contain`, `:8000`)
    cy.visit(`/static-image/lazy-loading`)
  })

  it(`lazy loads an image when scrolling`, () => {
    
    
    
    
    cy.wait(500)
    cy.get(`[data-cy=already-loaded]`)
      .should(`be.visible`)
      .then($img => {
        expect($img[0].complete).to.equal(true)
      })

    cy.get(`[data-cy=lazy-loaded]`)
      .should(`exist`)
      .then($img => {
        expect($img[0].complete).to.equal(false)
      })

    cy.scrollTo(`bottom`)

    cy.wait(500)
    cy.get(`[data-cy=lazy-loaded]`)
      .should(`exist`)
      .then($img => {
        expect($img[0].complete).to.equal(true)
      })
  })
})
