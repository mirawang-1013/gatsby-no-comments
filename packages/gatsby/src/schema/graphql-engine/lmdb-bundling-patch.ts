

import { slash } from "gatsby-core-utils/path"
import path from "path"


const { createRequire } = require(`module`)


















export default function (this: any, source: string): string {
  let lmdbBinaryLocation: string | undefined

  try {
    const lmdbRoot =
      this?._module.resourceResolveData?.descriptionFileRoot ||
      path.dirname(this.resourcePath).replace(`/dist`, ``)

    const lmdbRequire = createRequire(this.resourcePath)
    const forcedBinaryModule = this.getOptions()?.forcedBinaryModule
    let absoluteModulePath
    if (forcedBinaryModule) {
      try {
        absoluteModulePath = lmdbRequire.resolve(forcedBinaryModule)
      } catch (e) {
        
      }
    }

    if (!absoluteModulePath) {
      let nodeGypBuild
      try {
        nodeGypBuild = lmdbRequire(`node-gyp-build-optional-packages`)
      } catch (e) {
        
        
      }

      if (!nodeGypBuild) {
        
        
        nodeGypBuild = lmdbRequire(`node-gyp-build`)
      }
      absoluteModulePath = nodeGypBuild.path(lmdbRoot)
    }

    lmdbBinaryLocation = slash(
      path.relative(path.dirname(this.resourcePath), absoluteModulePath)
    )
  } catch (e) {
    return source
  }

  if (!lmdbBinaryLocation) {
    return source
  }

  return source
    .replace(
      `require$1('node-gyp-build-optional-packages')(dirName)`,
      `require(${JSON.stringify(lmdbBinaryLocation)})`
    )
    .replace(
      `require$1('node-gyp-build')(dirName)`,
      `require(${JSON.stringify(lmdbBinaryLocation)})`
    )
    .replace(
      `loadNAPI__default["default"](dirName);`,
      `require(${JSON.stringify(lmdbBinaryLocation)})`
    )
    .replace(
      `require$2.resolve('./dict/dict.txt')`,
      `require.resolve('../dict/dict.txt')`
    )
    .replace(
      /fs\.readFileSync\(new URL\('\.\/dict\/dict\.txt',\s*\(typeof\s*document\s*===\s*'undefined'\s*\?\s*new\s*\(require\('u'\s*\+\s*'rl'\)\.URL\)\s*\('file:'\s*\+\s*__filename\).href\s*:\s*\(document\.currentScript\s*&&\s*document\.currentScript\.src\s*\|\|\s*new URL\('index\.cjs',\s*document\.baseURI\)\.href\)\)\.replace\(\/dist\[\\\\\\\/\]index\.cjs\$\/,\s*''\)\)\)/g,
      `fs.readFileSync(require.resolve('../dict/dict.txt'))`
    )
}
