import { GatsbyCLI } from "../test-helpers"

const MAX_TIMEOUT = 2147483647
jest.setTimeout(MAX_TIMEOUT)

describe(`gatsby recipes`, () => {
  const cwd = `gatsby-sites/gatsby-develop`

  beforeAll(() => GatsbyCLI.from(cwd).invoke(`clean`))
  afterAll(() => GatsbyCLI.from(cwd).invoke(`clean`))

  xit(`begins running the jest recipe`, async () => {
    
    const [childProcess, getLogs] = GatsbyCLI.from(cwd).invokeAsync(
      [`recipes`, `jest`],
      log => log.includes("Add recipe")
    )

    
    await childProcess

    const logs = getLogs()

    
    
    logs.should.contain(`Loading recipe`)
  })
})
