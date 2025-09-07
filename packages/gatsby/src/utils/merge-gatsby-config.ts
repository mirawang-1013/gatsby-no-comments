import _ from "lodash"
import { Express } from "express"
import type { TrailingSlash } from "gatsby-page-utils"

export interface IPluginEntryWithParentDir {
  resolve: string
  options?: Record<string, unknown>
  parentDir: string
}

export type PluginEntry = string | IPluginEntryWithParentDir

export interface IGatsbyConfigInput {
  siteMetadata?: Record<string, unknown>
  plugins?: Array<PluginEntry>
  pathPrefix?: string
  assetPrefix?: string
  polyfill?: boolean
  mapping?: Record<string, string>
  proxy?: {
    prefix: string
    url: string
  }
  developMiddleware?(app: Express): void
  jsxRuntime?: "classic" | "automatic"
  jsxImportSource?: string
  trailingSlash?: TrailingSlash
}

type ConfigKey = keyof IGatsbyConfigInput
type Metadata = IGatsbyConfigInput["siteMetadata"]
type Mapping = IGatsbyConfigInput["mapping"]

const howToMerge = {
  
  byDefault: (a: ConfigKey, b: ConfigKey): ConfigKey => b || a,
  siteMetadata: (objA: Metadata, objB: Metadata): Metadata =>
    _.merge({}, objA, objB),
  
  plugins: (
    a: Array<PluginEntry> = [],
    b: Array<PluginEntry> = []
  ): Array<PluginEntry> => a.concat(b),
  mapping: (objA: Mapping, objB: Mapping): Mapping => _.merge({}, objA, objB),
} as const


export const mergeGatsbyConfig = (
  a: IGatsbyConfigInput,
  b: IGatsbyConfigInput
): IGatsbyConfigInput => {
  
  const allGatsbyConfigKeysWithAValue = _.uniq(
    Object.keys(a).concat(Object.keys(b))
  ) as Array<ConfigKey>

  
  const mergedConfig = allGatsbyConfigKeysWithAValue.reduce(
    (config, gatsbyConfigKey) => {
      
      
      const mergeFn = howToMerge[gatsbyConfigKey] || howToMerge.byDefault
      return {
        ...config,
        [gatsbyConfigKey]: mergeFn(a[gatsbyConfigKey], b[gatsbyConfigKey]),
      }
    },
    {} as IGatsbyConfigInput
  )

  
  return mergedConfig
}
