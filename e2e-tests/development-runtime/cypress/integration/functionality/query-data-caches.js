


function updateData(config) {
  cy.exec(
    `npm run update -- --file content/query-data-caches/${config.slug}.json --replacements "before-edit:after-edit" --exact`
  )
}
function preTestSetup(config) {
  cy.exec(
    `npm run update -- --file content/query-data-caches/${config.slug}.json --restore`
  )
}

before(() => {
  cy.exec(`npm run reset`)
})

after(() => {
  cy.exec(`npm run reset`)
})

function setupForAssertingNotReloading() {
  cy.window().then(win => {
    win.__checkIfDidNotReload = true
  })
}

function assertNotReloading() {
  
  
  cy.window().its(`__checkIfDidNotReload`).should(`equal`, true)
}

function getExpectedCanonicalPath(config) {
  if (config.page === `404`) {
    return `/404.html`
  }

  return `/query-data-caches/${config.slug}/${
    config.page === `client-only`
      ? `:client-only`
      : `page-${config.page}/`
  }`
}

function pageTitleAndDataAssertion(config) {
  cy.log(
    `Asserting that we are on page "${config.page}" with data "${config.data}"`
  )

  if (config.page === `404`) {
    
    cy.findByText(`Preview custom 404 page`).click()
  }

  cy.findByTestId(`${config.prefix || ``}page-path`).should(
    `have.text`,
    getExpectedCanonicalPath(config)
  )

  cy.findByTestId(`${config.prefix || ``}query-data-caches-page-title`).should(
    `have.text`,
    `This is page ${config.page}`
  )

  cy.findByTestId(
    `${config.prefix || ``}${config.queryType}-query-result`
  ).should(
    `have.text`,
    `${config.slug} / ${
      config.page === config.initialPage ? `initial-page` : `second-page`
    }: ${config.data}`
  )
}

function runTests(config) {
  preTestSetup(config)

  cy.visit(`/query-data-caches/${config.slug}/page-A/`, {
    failOnStatusCode: config.initialPage !== `404`,
  }).waitForRouteChange()

  setupForAssertingNotReloading()

  
  pageTitleAndDataAssertion({
    ...config,
    page: config.initialPage,
    data: `before-edit`,
  })

  cy.findByTestId(`page-b-link`).click().waitForRouteChange()

  
  pageTitleAndDataAssertion({ ...config, page: `B`, data: `before-edit` })

  
  updateData(config)

  
  pageTitleAndDataAssertion({ ...config, page: `B`, data: `after-edit` })

  if (config.navigateBack === `link`) {
    cy.findByTestId(`page-a-link`).click().waitForRouteChange()
  } else if (config.navigateBack === `history`) {
    
    cy.findByTestId(`page-a-link`).should(`not.exist`)
    cy.go(`back`).waitForRouteChange()
  }

  
  pageTitleAndDataAssertion({
    ...config,
    page: config.initialPage,
    data: `after-edit`,
  })

  assertNotReloading()
}

describe(`Keeping caches up-to-date when updating data`, () => {
  describe(`Navigate from static page A to page B, invalidate some data resources for static page A, navigate back to static page A`, () => {
    describe(`Navigating back with gatsby-link`, () => {
      it(`page query (page has trailing slash)`, () => {
        const config = {
          slug: `page-query-with-trailing-slash-A-to-B-to-A-link`,
          queryType: `page`,
          navigateBack: `link`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`page query (page doesn't have trailing slash)`, () => {
        const config = {
          slug: `page-query-no-trailing-slash-A-to-B-to-A-link`,
          trailingSlash: false,
          queryType: `page`,
          navigateBack: `link`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`static query (page has trailing slash)`, () => {
        const config = {
          slug: `static-query-with-trailing-slash-A-to-B-to-A-link`,
          queryType: `static`,
          navigateBack: `link`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`static query (page doesn't have trailing slash)`, () => {
        const config = {
          slug: `static-query-no-trailing-slash-A-to-B-to-A-link`,
          trailingSlash: false,
          queryType: `static`,
          navigateBack: `link`,
          initialPage: `A`,
        }

        runTests(config)
      })
    })

    describe(`Navigating back with history.back()`, () => {
      it(`page query (page has trailing slash)`, () => {
        const config = {
          slug: `page-query-with-trailing-slash-A-to-B-to-A-history`,
          queryType: `page`,
          navigateBack: `history`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`page query (page doesn't have trailing slash)`, () => {
        const config = {
          slug: `page-query-no-trailing-slash-A-to-B-to-A-history`,
          trailingSlash: false,
          queryType: `page`,
          navigateBack: `history`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`static query (page has trailing slash)`, () => {
        const config = {
          slug: `static-query-with-trailing-slash-A-to-B-to-A-history`,
          queryType: `static`,
          navigateBack: `history`,
          initialPage: `A`,
        }

        runTests(config)
      })

      it(`static query (page doesn't have trailing slash)`, () => {
        const config = {
          slug: `static-query-no-trailing-slash-A-to-B-to-A-history`,
          trailingSlash: false,
          queryType: `static`,
          navigateBack: `history`,
          initialPage: `A`,
        }

        runTests(config)
      })
    })
  })

  describe(`Navigate from client-only page A to page B, invalidate some data resources for client-only page A, navigate back to client-only page A`, () => {
    describe(`Navigating back with gatsby-link`, () => {
      it(`page query`, () => {
        const config = {
          slug: `page-query-CO-to-B-to-CO-link`,
          queryType: `page`,
          navigateBack: `link`,
          initialPage: `client-only`,
        }

        runTests(config)
      })

      it(`static query`, () => {
        const config = {
          slug: `static-query-CO-to-B-to-CO-link`,
          queryType: `static`,
          navigateBack: `link`,
          initialPage: `client-only`,
        }

        runTests(config)
      })
    })

    describe(`Navigating back with history.back()`, () => {
      it(`page query`, () => {
        const config = {
          slug: `page-query-CO-to-B-to-CO-history`,
          queryType: `page`,
          navigateBack: `history`,
          initialPage: `client-only`,
        }

        runTests(config)
      })

      it(`static query`, () => {
        const config = {
          slug: `static-query-CO-to-B-to-CO-history`,
          queryType: `static`,
          navigateBack: `history`,
          initialPage: `client-only`,
        }

        runTests(config)
      })
    })
  })

  describe(`Navigate from 404 page A to page B, invalidate some data resources for 404 page A, navigate back to 404 page A`, () => {
    describe(`Navigating back with gatsby-link`, () => {
      it(`page query`, () => {
        const config = {
          slug: `page-query-404-to-B-to-404-link`,
          queryType: `page`,
          navigateBack: `link`,
          initialPage: `404`,
          prefix: `page-link-`,
        }

        runTests(config)
      })

      it(`static query`, () => {
        const config = {
          slug: `static-query-404-to-B-to-404-link`,
          queryType: `static`,
          navigateBack: `link`,
          initialPage: `404`,
          prefix: `static-link-`,
        }

        runTests(config)
      })
    })

    describe(`Navigating back with history.back()`, () => {
      it(`page query`, () => {
        const config = {
          slug: `page-query-404-to-B-to-404-history`,
          queryType: `page`,
          navigateBack: `history`,
          initialPage: `404`,
          prefix: `page-history-`,
        }

        runTests(config)
      })

      it(`static query`, () => {
        const config = {
          slug: `static-query-404-to-B-to-404-history`,
          queryType: `static`,
          navigateBack: `history`,
          initialPage: `404`,
          prefix: `static-history-`,
        }

        runTests(config)
      })
    })
  })
})

describe(`Keeping caches up to date when modifying list of static query hashes assigned to a template`, () => {
  describe(`using gatsby-link`, () => {
    it(`Navigate from page A to page B, add static query to page A, navigate back to page A`, () => {
      const config = {
        slug: `adding-static-query-A-to-B-to-A-link`,
        queryType: `static`,
        navigateBack: `link`,
        initialPage: `A`,
      }

      cy.visit(`/query-data-caches/${config.slug}/page-A/`).waitForRouteChange()

      setupForAssertingNotReloading()

      
      pageTitleAndDataAssertion({
        ...config,
        page: config.initialPage,
        data: `from-hardcoded-data`,
      })

      cy.getTestElement(`page-b-link`).click().waitForRouteChange()

      
      pageTitleAndDataAssertion({
        ...config,
        page: `B`,
        data: `from-static-query-results`,
      })

      cy.exec(
        `npm run update -- --file src/pages/query-data-caches/${config.slug}/page-A.js --replacements "adding-static-query-blank:adding-static-query-with-data" --exact`
      )

      
      
      
      
      
      cy.wait(10000)

      if (config.navigateBack === `link`) {
        cy.getTestElement(`page-a-link`).click().waitForRouteChange()
      } else if (config.navigateBack === `history`) {
        
        cy.getTestElement(`page-a-link`).should(`not.exist`)
        cy.go(`back`).waitForRouteChange()
      }

      
      pageTitleAndDataAssertion({
        ...config,
        page: config.initialPage,
        data: `from-static-query-results`,
      })

      assertNotReloading()
    })
  })
})
