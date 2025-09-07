Cypress.on('uncaught:exception', (err) => {
  if ((err.message.includes('Minified React error #418') || err.message.includes('Minified React error #423') || err.message.includes('Minified React error #425')) && Cypress.env(`TEST_PLUGIN_OFFLINE`)) {
    return false
  }
})

describe(`Scroll behaviour`, () => {
  it(`should restore scroll position only when going back in history`, () => {
    cy.visit(`/`).waitForRouteChange()

    cy.getTestElement(`long-page`).click().waitForRouteChange()

    cy.scrollTo(`bottom`)

    
    
    
    cy.wait(500)

    cy.getTestElement(`below-the-fold`).click().waitForRouteChange()

    
    
    cy.go(`back`).waitForRouteChange()

    cy.window().then(win => {
      expect(win.scrollY).not.to.eq(0, 0)
    })

    cy.go(`forward`).waitForRouteChange()

    
    cy.getTestElement(`long-page`).click().waitForRouteChange()

    cy.window().then(win => {
      expect(win.scrollY).to.eq(0, 0)
    })

    
    cy.getTestElement(`index-link`).click().waitForRouteChange()
  })

  it(`should scroll to hashes - even with encoded characters`, () => {
    cy.visit(`/`).waitForRouteChange()
    cy.getTestElement(`long-page-id`).click().waitForRouteChange()

    
    cy.window().then(win => {
      let idScrollY = win.scrollY
      expect(win.scrollY).not.to.eq(0, 0)

      cy.scrollTo(`bottom`)
      cy.wait(500) 
      cy.go(`back`).waitForRouteChange()
      cy.go(`forward`).waitForRouteChange()

      cy.window().then(updatedWindow => {
        expect(updatedWindow.scrollY).to.eq(idScrollY)
      })
    })
  })

  it(`should keep track of location.key`, () => {
    cy.visit(`/`).waitForRouteChange()

    cy.getTestElement(`long-page`).click().waitForRouteChange()

    cy.getTestElement(`below-the-fold`)
      .scrollIntoView({
        
        duration: 100,
      })
      .wait(500) 
      .storeScrollPosition(`middle-of-the-page`)
      .click()
      .waitForRouteChange()

    cy.getTestElement(`long-page`).click().waitForRouteChange()

    cy.getTestElement(`even-more-below-the-fold`)
      .scrollIntoView({
        
        duration: 100,
      })
      .wait(500) 
      .storeScrollPosition(`bottom-of-the-page`)
      .click()
      .waitForRouteChange()

    cy.go(`back`).waitForRouteChange()

    cy.location(`pathname`)
      .should(`equal`, `/long-page/`)
      .wait(500)
      
      .shouldMatchScrollPosition(`bottom-of-the-page`)
      .shouldNotMatchScrollPosition(`middle-of-the-page`)

    cy.go(`back`).waitForRouteChange()
    cy.go(`back`).waitForRouteChange()

    cy.location(`pathname`)
      .should(`equal`, `/long-page/`)
      .wait(500)
      
      
      .shouldMatchScrollPosition(`middle-of-the-page`)
      .shouldNotMatchScrollPosition(`bottom-of-the-page`)
  })
})
