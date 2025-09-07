const TEST_ELEMENT = `test-element`

before(() => {
  cy.exec(`npm run reset`)
})

after(() => {
  cy.exec(`npm run reset`)
})

describe(`babelrc`, () => {
  it(`Applies .babelrc`, () => {
    cy.visit(`/babelrc/base/`).waitForRouteChange()

    cy.getTestElement(TEST_ELEMENT)
      .invoke(`text`)
      .should(`eq`, `babel-rc-is-used`)
  })

  describe(`hot reload`, () => {
    it(`editing .babelrc`, () => {
      cy.visit(`/babelrc/edit/`).waitForRouteChange()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-initial`)

      cy.exec(
        `npm run update -- --file src/pages/babelrc/edit/.babelrc --replacements "babel-rc-initial:babel-rc-edited" --exact`
      )

      cy.waitForHmr()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-edited`)
    })

    it(`adding .babelrc`, () => {
      cy.visit(`/babelrc/add/`).waitForRouteChange()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-test`)

      cy.exec(
        `npm run update -- --file src/pages/babelrc/add/.babelrc --file-source src/pages/babelrc/add/.babelrc-fixture`
      )

      
      
      
      
      
      cy.exec(
        `npm run update -- --file src/pages/babelrc/add/index.js --replacements "foo-bar:foo-bar" --exact`
      )

      cy.waitForHmr()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-added`)
    })

    it(`removing .babelrc`, () => {
      cy.visit(`/babelrc/remove/`).waitForRouteChange()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-will-be-deleted`)

      cy.exec(
        `npm run update -- --file src/pages/babelrc/remove/.babelrc --delete`
      )

      
      
      
      cy.exec(
        `npm run update -- --file src/pages/babelrc/remove/index.js --replacements "foo-bar:foo-bar" --exact`
      )

      cy.waitForHmr()

      cy.getTestElement(TEST_ELEMENT)
        .invoke(`text`)
        .should(`eq`, `babel-rc-test`)
    })
  })
})
