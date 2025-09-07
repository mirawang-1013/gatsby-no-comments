
describe.skip(`gatsby-config.js`, () => {
  beforeEach(() => {
    cy.visit(`/`).waitForRouteChange()
  })

  afterEach(async () => {
    cy.task(`resetGatsbyConfig`)
  })

  it(`prompts to restart when changed`, () => {
    cy.on(`window:confirm`, str => {
      expect(str).to.contain(`gatsby-config.js`)

      
      return true
    })

    cy.task(`changeGatsbyConfig`)
    cy.get(`[data-cy="restarting-screen"]`, { timeout: 10000 }).should(
      `be.visible`
    )
    
    cy.get(`[data-testid="page-component"]`, { timeout: 30000 }).should(
      `be.visible`
    )
  })
})
