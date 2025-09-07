
import { maskText, formatPluginOptionsForCLI } from "../plugin-options"


process.env.FORCE_COLOR = `0`

const maskedCharacterCount = input =>
  input.split(``).filter(char => char === `*`).length

describe(`Mask text`, () => {
  it.each([
    [`handles very short inputs`, `a`, `*`],
    [`handles short inputs`, `abcd`, `***d`],
    [
      `handles long inputs`,
      `abcdefghijklmnopqrstuvwxyz`,
      `**********************wxyz`,
    ],
  ])(`%s`, (_, input, expectedResult) => {
    const result = maskText(input)

    
    expect(result).toEqual(expectedResult)

    
    expect(result.length).toEqual(input.length)
    
    expect(maskedCharacterCount(result)).toBeGreaterThanOrEqual(
      input.length * 0.75
    )
    
    expect(result.length - maskedCharacterCount(result)).toBeLessThanOrEqual(4)
  })
})

describe(`Formatting plugin options for CLI`, () => {
  it(`kitchen sink`, () => {
    const options = {
      accessToken: `abcdefghijklmnopqrstuvwxyz`,
      spaceId: `abcdefgh`,
      host: `wat`,
      localeFilter: locale => locale.code === `de`,
    }
    const annotations = {
      spaceId: `foo`,
      environment: `bar`,
    }
    const result = formatPluginOptionsForCLI(options, annotations)

    const lines = result.split(`\n`)

    
    expect(result).toContain(`accessToken`)
    expect(result).not.toContain(options.accessToken)
    expect(result).toContain(`spaceId`)
    expect(result).not.toContain(options.spaceId)

    
    expect(lines.find(line => line.includes(`downloadLocal`))).toContain(
      `default value`
    )
    expect(lines.find(line => line.includes(`useNameForId`))).toContain(
      `default value`
    )
    expect(lines.find(line => line.includes(`environment`))).toContain(
      `default value`
    )

    
    expect(lines.find(line => line.includes(`spaceId`))).toContain(
      annotations.spaceId
    )
    expect(lines.find(line => line.includes(`environment`))).toContain(
      annotations.environment
    )
  })
})
