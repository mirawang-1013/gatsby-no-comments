

let spy
Cypress.on(`window:before:load`, win => {
  spy = cy.spy(win.console, `error`).as(`errorMessage`)
})

Cypress.on(`uncaught:exception`, (err, runnable) => {
  
  
  return false
})

const getRandomInt = (min, max) => {
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random() * (max - min)) + min
}

const createMockCompilationHash = () => {
  const hash = [...Array(20)]
    .map(a => getRandomInt(0, 16))
    .map(k => k.toString(16))
    .join(``)
  cy.log({ hash })
  return hash
}

describe(
  `Webpack Compilation Hash tests`,
  {
    retries: {
      runMode: 2,
    },
  },
  () => {
    it(`should render properly`, () => {
      cy.visit(`/`).waitForRouteChange()
    })

    
    if (!Cypress.env(`TEST_PLUGIN_OFFLINE`)) {
      
      
      
      
      
      
      
      
      
      
      
      
      
      it(`should reload page on navigation if build occurs in background`, () => {
        const mockHash = createMockCompilationHash()

        cy.intercept("/deep-link-page/").as("deepLinkPage")

        cy.visit(`/`).waitForRouteChange()
        let didMock = false
        cy.intercept("/page-data/app-data.json", req => {
          if (!didMock) {
            req.reply({
              webpackCompilationHash: mockHash,
            })
            didMock = true
          }
        }).as(`appDataFetch`)
        cy.waitForAPI("onInitialClientRender")

        
        
        
        cy.window().then(w => w.beforeReload = true)
        cy.window().should('have.prop', 'beforeReload', true)

        cy.window().then(w => w.___navigate(`/deep-link-page/`))

        
        cy.wait("@deepLinkPage")
        cy.waitForRouteChange()

        
        cy.window().should('not.have.prop', 'beforeReload')

        
        cy.contains(
          `StaticQuery in wrapRootElement test (should show site title):Gatsby Default Starter`
        )
      })

      
      
      
      
      it(
        `should force reload page if on initial load the html is not matching newest app/page-data`, 
        {
          retries: {
            
            runMode: 4,
          },
        },
        () => {
        const mockHash = createMockCompilationHash()

        
        
        cy.intercept(/^\/$/).as(`indexFetch`)

        
        let shouldMockAppDataRequests = true
        let shouldMockPageDataRequests = true
        cy.intercept("/page-data/app-data.json", req => {
          if (shouldMockAppDataRequests) {
            req.reply({
              webpackCompilationHash: mockHash,
            })
            shouldMockAppDataRequests = false
          }
        }).as(`appDataFetch`)

        cy.readFile(`public/page-data/compilation-hash/page-data.json`).then(
          originalPageData => {
            cy.intercept("/page-data/index/page-data.json", req => {
              if (shouldMockPageDataRequests) {
                req.reply({
                  ...originalPageData,
                  
                  
                  
                  staticQueryHashes: [],
                })
                shouldMockPageDataRequests = false
              }
            }).as(`pageDataFetch`)
          }
        )

        cy.visit(`/`)
        cy.wait(1500)

        
        cy.contains("Loading (StaticQuery)").should("not.exist")

        
        cy.get(`@errorMessage`).should(`not.called`)

        
        cy.contains(
          `StaticQuery in wrapRootElement test (should show site title):Gatsby Default Starter`
        )

        cy.get("@indexFetch.all").should("have.length", 2)
        cy.get("@appDataFetch.all").should("have.length", 2)
        cy.get("@pageDataFetch.all").should("have.length", 2)
      })

      it(`should not force reload indefinitely`, () => {
        const mockHash = createMockCompilationHash()

        
        
        cy.intercept(/^\/$/).as(`indexFetch`)

        
        cy.intercept("/page-data/app-data.json", req => {
          req.reply({
            webpackCompilationHash: mockHash,
          })
        }).as(`appDataFetch`)

        cy.readFile(`public/page-data/index/page-data.json`).then(
          originalPageData => {
            cy.intercept("/page-data/index/page-data.json", req => {
              req.reply({
                ...originalPageData,
                
                
                
                staticQueryHashes: [],
              })
            }).as(`pageDataFetch`)
          }
        )

        cy.visit(`/`)

        cy.wait(1500)

        cy.get("@indexFetch.all").should("have.length", 2)
        cy.get("@appDataFetch.all").should("have.length", 2)
        cy.get("@pageDataFetch.all").should("have.length", 2)
      })
    }
  }
)
