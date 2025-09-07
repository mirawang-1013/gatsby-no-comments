import { slash } from "gatsby-core-utils"
import { uniqWith, isEqual } from "lodash"
import path from "path"
import { store } from "../../redux"
import {
  IPluginInfo,
  IPluginRefObject,
  IPluginRefOptions,
  ISiteConfig,
} from "./types"
import { processPlugin } from "./process-plugin"
import { createPluginId } from "./utils/create-id"
import { createFileContentHash } from "./utils/create-hash"
import { getResolvedFieldsForPlugin } from "../../utils/parcel/compile-gatsby-files"

const TYPESCRIPT_PLUGIN_NAME = `gatsby-plugin-typescript`

export function loadInternalPlugins(
  config: ISiteConfig = {},
  rootDir: string
): Array<IPluginInfo> {
  
  const plugins: Array<IPluginInfo> = []
  const configuredPluginNames = new Set()

  
  const internalPlugins = [
    `../../internal-plugins/dev-404-page`,
    `../../internal-plugins/load-babel-config`,
    `../../internal-plugins/internal-data-bridge`,
    `../../internal-plugins/prod-404-500`,
    `../../internal-plugins/webpack-theme-component-shadowing`,
    `../../internal-plugins/bundle-optimisations`,
    `../../internal-plugins/functions`,
  ].filter(Boolean) as Array<string>

  internalPlugins.forEach(relPath => {
    const absPath = path.join(__dirname, relPath)
    plugins.push(processPlugin(absPath, rootDir))
  })

  
  if (config.plugins) {
    config.plugins.forEach(plugin => {
      const processedPlugin = processPlugin(plugin, rootDir)
      plugins.push(processedPlugin)
      configuredPluginNames.add(processedPlugin.name)
    })
  }

  
  
  
  
  
  plugins.forEach(plugin => {
    plugins.push(
      processPlugin(
        {
          resolve: require.resolve(`gatsby-plugin-page-creator`),
          options: {
            path: slash(path.join(plugin.resolve, `src/pages`)),
            pathCheck: false,
          },
        },
        rootDir
      )
    )
  })

  
  if (!configuredPluginNames.has(TYPESCRIPT_PLUGIN_NAME)) {
    const processedTypeScriptPlugin = processPlugin(
      {
        resolve: require.resolve(TYPESCRIPT_PLUGIN_NAME),
        options: {
          
          
          allExtensions: false,
          isTSX: false,
          jsxPragma: `React`,
        },
      },
      rootDir
    )
    plugins.push(processedTypeScriptPlugin)
  }

  
  plugins.push({
    resolve: slash(process.cwd()),
    id: createPluginId(`default-site-plugin`),
    name: `default-site-plugin`,
    version: createFileContentHash(process.cwd(), `gatsby-*`),
    pluginOptions: {
      plugins: [],
    },
    ...getResolvedFieldsForPlugin(rootDir, `default-site-plugin`),
  })

  const program = store.getState().program

  
  let pageCreatorOptions: IPluginRefOptions | undefined = {
    path: slash(path.join(program.directory, `src/pages`)),
    pathCheck: false,
  }

  if (config.plugins) {
    const pageCreatorPlugin = config.plugins.find(
      (plugin): plugin is IPluginRefObject =>
        typeof plugin !== `string` &&
        plugin.resolve === `gatsby-plugin-page-creator` &&
        slash((plugin.options && plugin.options.path) || ``) ===
          slash(path.join(program.directory, `src/pages`))
    )
    if (pageCreatorPlugin) {
      
      pageCreatorOptions = pageCreatorPlugin.options
    }
  }

  const processedPageCreatorPlugin = processPlugin(
    {
      resolve: require.resolve(`gatsby-plugin-page-creator`),
      options: pageCreatorOptions,
    },
    rootDir
  )

  plugins.push(processedPageCreatorPlugin)

  
  
  
  plugins.push(
    processPlugin(
      path.join(__dirname, `../../internal-plugins/partytown`),
      rootDir
    )
  )

  const uniquePlugins = uniqWith(plugins, isEqual)

  return uniquePlugins
}
