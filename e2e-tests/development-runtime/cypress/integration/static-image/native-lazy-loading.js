describe(`gatsby-plugin-image / native lazy loading`, () => {
  beforeEach(() => {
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
