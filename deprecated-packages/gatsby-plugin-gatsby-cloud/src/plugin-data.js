import path from "path"
import fs from "fs-extra"

export function buildPrefixer(prefix, ...paths) {
  return (...subpaths) => path.join(prefix, ...paths, ...subpaths)
}




export default function makePluginData(store, assetsManifest) {
  const { program, pages, components, config } = store.getState()
  const publicFolder = buildPrefixer(program.directory, `public`)
  const functionsFolder = buildPrefixer(
    program.directory,
    `.cache`,
    `functions`
  )
  const stats = fs.readJSONSync(publicFolder(`webpack.stats.json`))
  
  const chunkManifest = stats.assetsByChunkName

  
  const manifest = { ...assetsManifest, ...chunkManifest }

  return {
    pages,
    components,
    manifest,
    program,
    pathPrefix: config.pathPrefix,
    assetPrefix: config.assetPrefix,
    publicFolder,
    functionsFolder,
  }
}
