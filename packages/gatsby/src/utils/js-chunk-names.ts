import memoize from "memoizee"
import { kebabCase as _kebabCase } from "lodash"
import { murmurhash as _murmurhash } from "gatsby-core-utils/murmurhash"
import path from "path"
import { store } from "../redux"

const kebabCase: (string?: string) => string = memoize(_kebabCase)
const pathRelative: (from: string, to: string) => string = memoize(
  path.relative
)
const murmurhash: (str: string, seed: number) => number = memoize(_murmurhash)












function replaceUnifiedRoutesKeys(
  kebabedName: string,
  filePath: string
): string {
  let newString = kebabedName

  filePath.split(path.sep).forEach(part => {
    if (part[0] === `[` || part[0] === `{`) {
      const match = /(\[(.*)\]|\{(.*)\})/.exec(part)
      newString = newString.replace(
        `-${match![2] || match![3]}-`,
        `-${match![0]}-`
      )
    }
  })

  return newString
}

const chunkNameCache = new Map()
export function generateComponentChunkName(
  componentPath: string,
  kind: "component" | "slice" = `component`
): string {
  if (chunkNameCache.has(componentPath)) {
    return chunkNameCache.get(componentPath)
  } else {
    const { program } = store.getState()
    const directory = program?.directory || `/`
    let name = pathRelative(directory, componentPath)
    if (name.includes(`__contentFilePath`)) {
      name = name.replace(
        /__contentFilePath=([^&]*)/,
        (_match, contentFilePath) =>
          `__contentFilePath=${pathRelative(directory, contentFilePath)}`
      )
    }
    name = replaceUnifiedRoutesKeys(kebabCase(name), name)

    
    const maxLength = 215
    const shouldTruncate = name.length > maxLength

    
    if (shouldTruncate) {
      const hash = murmurhash(name, 0)
      name = `${hash}-${name.substring(name.length - 60)}`
    }

    const chunkName = `${kind}---${name}`

    chunkNameCache.set(componentPath, chunkName)

    return chunkName
  }
}
