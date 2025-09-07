import { page } from "../../../shared-data/head-function-export.js"

describe("Scripts", () => {
  beforeEach(() => {
    cy.visit(page.basic).waitForRouteChange()
  })

  
  
  it(`Inline script work and get called only once`, () => {

    
    
    cy.wait(3000)

    cy.window().then(win => {
      expect(win.__SOME_GLOBAL_TO_CHECK_CALL_COUNT__).to.equal(1)
    })
  })
})
