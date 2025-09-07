export interface IRawSiteConfig {
  plugins?: Array<PluginRef>
}

export interface ISiteConfig extends IRawSiteConfig {
  plugins?: Array<IPluginRefObject>
}





export interface IPluginInfo {
  
  id: string

  
  resolve: string

  
  resolvedCompiledGatsbyNode?: string

  
  name: string

  
  version: string

  
  pluginOptions?: IPluginInfoOptions

  subPluginPaths?: Array<string>
  module?: any
  modulePath?: string
}

export interface IPluginInfoOptions {
  plugins?: Array<IPluginInfo>
  path?: string
  [option: string]: unknown
}

export interface IFlattenedPlugin extends IPluginInfo {
  skipSSR?: boolean
  ssrAPIs: Array<string>
  nodeAPIs: Array<string>
  browserAPIs: Array<string>
}

export interface IPluginRefObject {
  resolve: string
  options?: IPluginRefOptions
  parentDir?: string
  subPluginPaths?: Array<string>
  module?: any
  modulePath?: string
}

export type PluginRef = string | IPluginRefObject

export interface IPluginRefOptions {
  plugins?: Array<PluginRef>
  path?: string
  [option: string]: unknown
}
