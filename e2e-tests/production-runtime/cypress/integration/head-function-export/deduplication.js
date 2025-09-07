import headFunctionExportSharedData from "../../../shared-data/head-function-export.js"

it(`Deduplicates multiple tags with same id`, () => {
  cy.visit(headFunctionExportSharedData.page.deduplication).waitForRouteChange()

  
  cy.get(`link[rel=deduplication]`).should("have.length", 1)
  
  cy.get(`link[rel=deduplication]`).should("have.attr", "href", "/bar")
  
  cy.get(`link[rel=deduplication]`).should(
    "have.attr",
    "id",
    "deduplication-test"
  )

  
  cy.get(`link[rel=alternate]`).should("have.length", 2)
})
