import { getConfigStore, getGatsbyVersion } from "gatsby-core-utils"
import {
  setFeedbackDisabledValue,
  userPassesFeedbackRequestHeuristic,
} from "../feedback"
jest.mock(`date-fns/getDayOfYear`, (): (() => number) => (): number => {
  
  
  const currentQuarter = Math.floor((new Date().getMonth() + 3) / 3)
  return 1 * 30 * 3 * currentQuarter
})
jest.mock(`gatsby-core-utils`, () => {
  return {
    ...jest.requireActual(`gatsby-core-utils`),
    getGatsbyVersion: jest.fn(() => `2.1.1`),
    isCI: (): boolean => false,
  }
})

jest.mock(
  `latest-version`,
  (): (() => Promise<string>) => (): Promise<string> => Promise.resolve(`2.1.1`)
)

const dateFromSixMonthsAgo = new Date()
dateFromSixMonthsAgo.setMonth(dateFromSixMonthsAgo.getMonth() - 6)
const mathRandom = Math.random





const clearStateToAllowHeuristicsToPass = (): void => {
  
  Math.random = jest.fn(() => 1)
  
  setFeedbackDisabledValue(false)
  
  delete process.env.GATSBY_FEEDBACK_DISABLED
  
  getConfigStore().set(`feedback.lastRequestDate`, dateFromSixMonthsAgo)
  getConfigStore().set(`feedback.sevenDayFeedbackDate`, dateFromSixMonthsAgo)
  
  ;(getGatsbyVersion as jest.Mock).mockReturnValue(`2.1.1`)
}

describe(`feedback`, () => {
  describe(`userPassesFeedbackRequestHeuristic returns false when`, () => {
    beforeEach(clearStateToAllowHeuristicsToPass)

    afterEach(() => {
      Math.random = mathRandom
    })

    it(`Heuristic 1: The random number generator hits today`, async () => {
      
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)

      
      ;(Math.random as jest.Mock).mockReturnValue(0.5)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(false)

      
      ;(Math.random as jest.Mock).mockReturnValue(1)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)
    })

    it(`Heuristic 2: the gatsby disabled key is set to false`, async () => {
      
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)

      setFeedbackDisabledValue(true)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(false)

      
      setFeedbackDisabledValue(false)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)
    })

    it("Heuristic 3: the process.env.GATSBY_FEEDBACK_DISABLED argument is set to `1`", async () => {
      
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)

      process.env.GATSBY_FEEDBACK_DISABLED = `1`
      expect(await userPassesFeedbackRequestHeuristic()).toBe(false)

      
      process.env.GATSBY_FEEDBACK_DISABLED = `0`
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)
    })

    it(`Heuristic 4: It has been more than 3 months since the last feedback request`, async () => {
      
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)

      
      getConfigStore().set(`feedback.lastRequestDate`, Date.now())
      expect(await userPassesFeedbackRequestHeuristic()).toBe(false)

      
      getConfigStore().set(`feedback.lastRequestDate`, dateFromSixMonthsAgo)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)
    })

    it(`Heuristic 5: The installed Gatsby is on the latest major + minor version`, async () => {
      
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)

      
      ;(getGatsbyVersion as jest.Mock).mockReturnValue(`2.0.0`)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(false)

      
      ;(getGatsbyVersion as jest.Mock).mockReturnValue(`2.1.1`)
      expect(await userPassesFeedbackRequestHeuristic()).toBe(true)
    })
  })
})
