import type reporter from "gatsby-cli/lib/reporter"
import type { TrailingSlash } from "gatsby-page-utils"
import type { IHeader, HttpStatusCode } from "../../redux/types"

import type {
  ImageCdnUrlGeneratorFn,
  ImageCdnSourceImage,
  ImageCdnTransformArgs,
  FileCdnUrlGeneratorFn,
  FileCdnSourceImage,
} from "gatsby-plugin-utils/dist/polyfill-remote-file/types"

export type {
  ImageCdnUrlGeneratorFn,
  ImageCdnSourceImage,
  ImageCdnTransformArgs,
  FileCdnUrlGeneratorFn,
  FileCdnSourceImage,
}

interface IBaseRoute {
  
  path: string
}

export interface IStaticRoute extends IBaseRoute {
  type: `static`
  
  filePath: string
  
  headers: IHeader["headers"]
}

export interface IFunctionRoute extends IBaseRoute {
  type: `function`
  
  functionId: string
  
  cache?: true
}


export interface IRedirectRoute extends IBaseRoute {
  type: `redirect`
  
  toPath: string
  
  status: HttpStatusCode
  ignoreCase?: boolean
  
  headers: IHeader["headers"]
  [key: string]: unknown
}

export type Route = IStaticRoute | IFunctionRoute | IRedirectRoute

export type RoutesManifest = Array<Route>

export interface IHeaderRoute extends IBaseRoute {
  headers: IHeader["headers"]
}

export type HeaderRoutes = Array<IHeaderRoute>
export interface IFunctionDefinition {
  
  functionId: string
  
  name: string
  
  pathToEntryPoint: string
  
  requiredFiles: Array<string>
}

export type FunctionsManifest = Array<IFunctionDefinition>

interface IDefaultContext {
  
  reporter: typeof reporter
}

export type RemoteFileAllowedUrls = Array<{
  
  urlPattern: string
  
  regexSource: string
}>

export interface IAdaptContext extends IDefaultContext {
  routesManifest: RoutesManifest
  functionsManifest: FunctionsManifest
  headerRoutes: HeaderRoutes
  
  pathPrefix: string
  
  trailingSlash: TrailingSlash
  
  remoteFileAllowedUrls: RemoteFileAllowedUrls
}

export interface ICacheContext extends IDefaultContext {
  directories: Array<string>
}

export interface IAdapterConfig {
  
  deployURL?: string
  
  excludeDatastoreFromEngineFunction?: boolean
  
  supports?: {
    
    pathPrefix?: boolean
    
    trailingSlash?: Array<TrailingSlash>
  }
  
  pluginsToDisable?: Array<string>
  
  imageCDNUrlGeneratorModulePath?: string
  
  fileCDNUrlGeneratorModulePath?: string
  
  functionsPlatform?: string
  
  functionsArch?: string
}

type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] }


export type IAdapterFinalConfig = WithRequired<
  IAdapterConfig,
  "excludeDatastoreFromEngineFunction" | "pluginsToDisable"
>

export interface IAdapter {
  
  name: string
  cache?: {
    
    restore: (
      context: ICacheContext
    ) => Promise<boolean | void> | boolean | void
    
    store: (context: ICacheContext) => Promise<void> | void
  }
  
  adapt: (context: IAdaptContext) => Promise<void> | void
  
  config?: (
    context: IDefaultContext
  ) => Promise<IAdapterConfig> | IAdapterConfig
}


export type AdapterInit<T = Record<string, unknown>> = (
  adapterOptions?: T
) => IAdapter

export interface IAdapterManager {
  restoreCache: () => Promise<void> | void
  storeCache: () => Promise<void> | void
  adapt: () => Promise<void> | void
  config: () => Promise<IAdapterFinalConfig>
}

export interface IAdapterManifestEntry {
  
  name: string
  
  test: () => boolean
  
  module: string
  
  versions: Array<{
    
    gatsbyVersion: string
    
    moduleVersion: string
    
    module?: string
  }>
}
