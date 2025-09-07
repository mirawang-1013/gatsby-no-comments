import babelLoader from "babel-loader"
import type { Compiler } from "webpack"
import Babel, { ConfigItem } from "@babel/core"
import {
  prepareOptions,
  getCustomOptions,
  mergeConfigItemOptions,
  addRequiredPresetOptions,
  ICustomOptions,
} from "./babel-loader-helpers"
import type { Stage } from "../commands/types"
import { getBrowsersList } from "./browserslist"



interface IBabelCustomLoader {
  custom: ICustomOptions
  loader: Record<string, unknown>
}

const customOptionsCache = new Map()
const configCache = new Map()
const babelrcFileToCacheKey = new Map()

const customBabelLoader = babelLoader.custom(babel => {
  return {
    
    customOptions({
      stage = `test` as Stage,
      reactRuntime = `classic`,
      reactImportSource,
      isPageTemplate,
      resourceQuery,
      rootDir = process.cwd(),
      ...options
    }): IBabelCustomLoader {
      const customOptionsCacheKey = `${stage}-${isPageTemplate}-${resourceQuery}`

      if (customOptionsCache.has(customOptionsCacheKey)) {
        return customOptionsCache.get(customOptionsCacheKey)
      }

      const toReturn = {
        custom: {
          stage,
          reactRuntime,
          reactImportSource,
          isPageTemplate,
          resourceQuery,
        },
        loader: {
          cacheIdentifier: JSON.stringify({
            browsersList: getBrowsersList(rootDir),
            babel: babel.version,
            gatsbyPreset: require(`babel-preset-gatsby/package.json`).version,
            env: babel.getEnv(),
          }),
          sourceType: `unambiguous`,
          ...getCustomOptions(stage as Stage),
          ...options,
        },
      }

      customOptionsCache.set(customOptionsCacheKey, toReturn)

      return toReturn
    },

    
    config(partialConfig, { customOptions }): Babel.TransformOptions {
      const { stage, isPageTemplate, resourceQuery } = customOptions
      let configCacheKey = `${stage}-${isPageTemplate}-${resourceQuery}`

      if (partialConfig.hasFilesystemConfig()) {
        
        partialConfig.files.forEach(configFilePath => {
          configCacheKey += `_${configFilePath}`
        })

        
        
        partialConfig.files.forEach(configFilePath => {
          let cacheKeysToInvalidate = babelrcFileToCacheKey.get(configFilePath)
          if (!cacheKeysToInvalidate) {
            cacheKeysToInvalidate = new Set()
            babelrcFileToCacheKey.set(configFilePath, cacheKeysToInvalidate)
          }

          cacheKeysToInvalidate.add(configCacheKey)
        })
      }

      let { options } = partialConfig
      if (configCache.has(configCacheKey)) {
        return { ...options, ...configCache.get(configCacheKey) }
      }

      const [
        reduxPresets,
        reduxPlugins,
        requiredPresets,
        requiredPlugins,
        fallbackPresets,
      ] = prepareOptions(babel, customOptions)

      
      
      if (!partialConfig.hasFilesystemConfig()) {
        options = {
          ...options,
          plugins: requiredPlugins,
          presets: [...fallbackPresets, ...requiredPresets],
        }
      } else {
        
        options = {
          ...options,
          plugins: [...options.plugins, ...requiredPlugins],
          presets: [...options.presets, ...requiredPresets],
        }
        
        
        addRequiredPresetOptions(babel, options.presets, customOptions)
      }

      
      reduxPresets.forEach(preset => {
        options.presets = mergeConfigItemOptions({
          items: options.presets,
          itemToMerge: preset as ConfigItem,
          type: `preset`,
          babel,
        })
      })

      reduxPlugins.forEach(plugin => {
        options.plugins = mergeConfigItemOptions({
          items: options.plugins,
          itemToMerge: plugin as ConfigItem,
          type: `plugin`,
          babel,
        })
      })

      
      
      
      
      configCache.set(configCacheKey, {
        plugins: options.plugins,
        presets: options.presets,
      })

      return options
    },
  }
})

export default customBabelLoader

export class BabelConfigItemsCacheInvalidatorPlugin {
  name: string

  constructor() {
    this.name = `BabelConfigItemsCacheInvalidatorPlugin`
  }

  apply(compiler: Compiler): void {
    compiler.hooks.invalid.tap(this.name, function (file) {
      const cacheKeysToInvalidate = babelrcFileToCacheKey.get(file)

      if (cacheKeysToInvalidate) {
        for (const cacheKey of cacheKeysToInvalidate) {
          configCache.delete(cacheKey)
        }
        babelrcFileToCacheKey.delete(file)
      }
    })
  }
}
