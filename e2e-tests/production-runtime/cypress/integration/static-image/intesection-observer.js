describe(`gatsby-plugin-image / intersection observer`, () => {
  beforeEach(() => {
    cy.visit(`/static-image/lazy-loading`)
    cy.window().then(win => {
      
      delete win.HTMLImageElement.prototype.loading
    })
  })

  it(`lazy loads an image when scrolling`, () => {
    cy.window().then(win => {
      expect(`loading` in win.HTMLImageElement.prototype).to.equal(false)
    })

    
    
    
    
    cy.wait(500)
    cy.get(`[data-cy=already-loaded]`)
      .should(`be.visible`)
      .then($img => {
        expect($img[0].complete).to.equal(true)
      })

    cy.get(`[data-cy=lazy-loaded]`)
      .should(`exist`)
      .then($img => {
        expect($img[0].naturalHeight).to.equal(0)
      })

    cy.scrollTo(`bottom`)

    cy.wait(500)
    cy.get(`[data-cy=lazy-loaded]`)
      .should(`exist`)
      .then($img => {
        expect($img[0].naturalHeight).to.be.greaterThan(0)
      })
  })
})
