import { createRequireFromPath } from "gatsby-core-utils"
import * as path from "path"
import {
  IGatsbyConfigInput,
  mergeGatsbyConfig,
  PluginEntry,
  IPluginEntryWithParentDir,
} from "../../utils/merge-gatsby-config"
import { mapSeries } from "bluebird"
import { flattenDeep, isEqual, isFunction, uniqWith } from "lodash"
import DebugCtor from "debug"
import { preferDefault } from "../prefer-default"
import { getConfigFile } from "../get-config-file"
import { resolvePlugin } from "../load-plugins/resolve-plugin"
import reporter from "gatsby-cli/lib/reporter"

const debug = DebugCtor(`gatsby:load-themes`)

interface IThemeObj {
  themeName: string
  themeConfig: IGatsbyConfigInput
  themeDir: string
  themeSpec: PluginEntry
  parentDir: string
  configFilePath?: string
}


const resolveTheme = async (
  themeSpec: PluginEntry,
  configFileThatDeclaredTheme: string | undefined,
  isMainConfig: boolean = false,
  rootDir: string
): Promise<IThemeObj> => {
  const themeName =
    typeof themeSpec === `string` ? themeSpec : themeSpec.resolve
  let themeDir
  try {
    const scopedRequire = createRequireFromPath(`${rootDir}/:internal:`)
    
    themeDir = path.dirname(scopedRequire.resolve(themeName))
  } catch (e) {
    let pathToLocalTheme

    
    
    
    
    
    if (isMainConfig) {
      pathToLocalTheme = path.join(rootDir, `plugins`, themeName)
      
      try {
        const { resolve } = resolvePlugin(themeName, rootDir)
        themeDir = resolve
      } catch (localErr) {
        reporter.panic(`Failed to resolve ${themeName}`, localErr)
      }
    }

    if (!themeDir) {
      const nodeResolutionPaths = module.paths.map(p => path.join(p, themeName))
      reporter.panic({
        id: `10226`,
        context: {
          themeName,
          configFilePath: configFileThatDeclaredTheme,
          pathToLocalTheme,
          nodeResolutionPaths,
        },
      })
    }
  }

  const { configModule, configFilePath } = await getConfigFile(
    themeDir,
    `gatsby-config`
  )
  const theme:
    | IGatsbyConfigInput
    | ((options?: Record<string, unknown>) => IGatsbyConfigInput) =
    preferDefault(configModule)

  
  const themeConfig = isFunction(theme)
    ? theme(typeof themeSpec === `string` ? {} : themeSpec.options)
    : theme

  return {
    themeName,
    themeConfig,
    themeSpec,
    themeDir,
    parentDir: rootDir,
    configFilePath,
  }
}








const processTheme = (
  { themeName, themeConfig, themeSpec, themeDir, configFilePath }: IThemeObj,
  { rootDir }: { rootDir: string }
): Promise<Array<IThemeObj>> => {
  const themesList = themeConfig && themeConfig.plugins
  
  
  
  if (themeConfig && themesList) {
    
    
    return mapSeries(
      themesList,
      async (spec: PluginEntry): Promise<Array<IThemeObj>> => {
        const themeObj = await resolveTheme(
          spec,
          configFilePath,
          false,
          themeDir
        )
        return processTheme(themeObj, { rootDir: themeDir })
      }
    ).then(arr =>
      flattenDeep(
        arr.concat([
          { themeName, themeConfig, themeSpec, themeDir, parentDir: rootDir },
        ])
      )
    )
  } else {
    
    return Promise.resolve([
      { themeName, themeConfig, themeSpec, themeDir, parentDir: rootDir },
    ])
  }
}

function normalizePluginEntry(
  plugin: PluginEntry,
  parentDir: string
): IPluginEntryWithParentDir {
  return {
    resolve: typeof plugin === `string` ? plugin : plugin.resolve,
    options: typeof plugin === `string` ? {} : plugin.options || {},
    parentDir,
  }
}

export async function loadThemes(
  config: IGatsbyConfigInput,
  { configFilePath, rootDir }: { configFilePath: string; rootDir: string }
): Promise<{
  config: IGatsbyConfigInput
  themes: Array<IThemeObj>
}> {
  const themesA = await mapSeries(
    config.plugins || [],
    async (themeSpec: PluginEntry) => {
      const themeObj = await resolveTheme(
        themeSpec,
        configFilePath,
        true,
        rootDir
      )
      return processTheme(themeObj, { rootDir })
    }
  ).then(arr => flattenDeep(arr))

  
  debug(themesA)

  
  
  
  return (
    mapSeries(
      themesA,
      ({ themeName, themeConfig = {}, themeSpec, themeDir, parentDir }) => {
        return {
          ...themeConfig,
          plugins: [
            ...(themeConfig.plugins || []).map(plugin =>
              normalizePluginEntry(plugin, themeDir)
            ),
            
            {
              resolve: themeName,
              options: typeof themeSpec === `string` ? {} : themeSpec.options,
              parentDir,
            },
          ],
        }
      }
    )
      
      .reduce(mergeGatsbyConfig, {})
      .then(newConfig => {
        const mergedConfig = mergeGatsbyConfig(newConfig, {
          ...config,
          plugins: [
            ...(config.plugins || []).map(plugin =>
              normalizePluginEntry(plugin, rootDir)
            ),
          ],
        })

        mergedConfig.plugins = uniqWith(mergedConfig.plugins, isEqual)

        return {
          config: mergedConfig,
          themes: themesA,
        }
      })
  )
}
