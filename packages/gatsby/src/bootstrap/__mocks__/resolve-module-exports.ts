"use strict"

let mockResults = {}

export const resolveModuleExports = (
  input: unknown
): Array<string> | undefined => {
  
  if (typeof input === `string`) {
    return mockResults[input]
  }

  
  if (typeof input !== `object`) {
    return []
  }

  
  mockResults = Object.assign({}, input)
  return undefined
}
