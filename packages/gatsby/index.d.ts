import * as React from "react"
import { Renderer } from "react-dom"
import { EventEmitter } from "events"
import { WindowLocation, NavigateOptions } from "@reach/router" 
import { Reporter } from "gatsby-cli/lib/reporter/reporter"
import { Span } from "opentracing"
export { Reporter }
import {
  EnumTypeComposerAsObjectDefinition as ComposeEnumTypeConfig,
  InputTypeComposerAsObjectDefinition as ComposeInputObjectTypeConfig,
  InterfaceTypeComposerAsObjectDefinition as ComposeInterfaceTypeConfig,
  ObjectTypeComposerAsObjectDefinition as ComposeObjectTypeConfig,
  ScalarTypeComposerAsObjectDefinition as ComposeScalarTypeConfig,
  UnionTypeComposerAsObjectDefinition as ComposeUnionTypeConfig,
} from "graphql-compose"
import { GraphQLOutputType } from "graphql"
import { PluginOptionsSchemaJoi, ObjectSchema } from "gatsby-plugin-utils"
import { IncomingMessage, ServerResponse } from "http"

export type AvailableFeatures =
  | "image-cdn"
  | "graphql-typegen"
  | "content-file-path"
  | "stateful-source-nodes"
  | "adapters"

export {
  Link,
  GatsbyLinkProps,
  navigate,
  withPrefix,
  withAssetPrefix,
} from "gatsby-link"

export * from "gatsby-script"

export {
  AdapterInit,
  IAdapter,
  IStaticRoute,
  IFunctionRoute,
  IRedirectRoute,
  IFunctionDefinition,
  RoutesManifest,
  HeaderRoutes,
  FunctionsManifest,
  IAdapterConfig,
  ImageCdnUrlGeneratorFn,
  ImageCdnSourceImage,
  ImageCdnTransformArgs,
  FileCdnUrlGeneratorFn,
  FileCdnSourceImage,
  RemoteFileAllowedUrls,
} from "./dist/utils/adapter/types"

export const useScrollRestoration: (key: string) => {
  ref: React.MutableRefObject<HTMLElement | undefined>
  onScroll(): void
}

export class StaticQueryDocument {
  
  #kind: "StaticQueryDocument"

  
  toString(): string
}


export const useStaticQuery: <TData = any>(query: StaticQueryDocument) => TData

export const parsePath: (path: string) => WindowLocation

export const prefetchPathname: (path: string) => void


export type PageProps<
  DataType = object,
  PageContextType = object,
  LocationState = WindowLocation["state"],
  ServerDataType = object
> = {
  
  path: string
  
  uri: string
  
  location: WindowLocation<LocationState>
  
  children: undefined
  
  params: Record<string, string>
  
  pageResources: {
    component: React.Component
    json: {
      data: DataType
      pageContext: PageContextType
    }
    page: {
      componentChunkName: string
      path: string
      webpackCompilationHash: string
      matchPath?: string
    }
  }
  
  data: DataType
  
  pageContext: PageContextType
  
  serverData: ServerDataType
}


export type HeadProps<
  DataType = object,
  PageContextType = object,
  ServerDataType = object
> = {
  location: {
    
    pathname: string
  }
  
  params: Record<string, string>
  
  data: DataType
  
  pageContext: PageContextType
  
  serverData: ServerDataType
}


export type HeadFC<DataType = object, PageContextType = object> = (
  props: HeadProps<DataType, PageContextType>
) => JSX.Element

type SerializableProps =
  | ISerializableObject
  | Array<SerializableProps>
  | string
  | number
  | boolean
  | null
  | undefined

interface ISerializableObject {
  [key: string]: SerializableProps
}


export interface SlicePlaceholderProps {
  alias: string
  allowEmpty?: boolean
  children?: React.ReactNode
  [key: string]: SerializableProps | React.ReactNode
}


export declare function Slice(props: SlicePlaceholderProps): JSX.Element


export type SliceComponentProps<
  DataType = object,
  SliceContextType = object,
  AdditionalSerializableProps extends ISerializableObject = object
> = {
  data: DataType
  sliceContext: SliceContextType
  children?: React.ReactNode
} & AdditionalSerializableProps


export type GetServerDataProps = {
  headers: Map<string, unknown>
  method: string
  url: string
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  pageContext: Record<string, unknown>
}


export type GetServerDataReturn<ServerDataType = Record<string, unknown>> =
  Promise<{
    headers?: Record<string, unknown>
    props?: ServerDataType
    status?: number
  }>


export type GetServerData<ServerDataType> = (
  props: GetServerDataProps
) => GetServerDataReturn<ServerDataType>


export interface PageRendererProps {
  location: WindowLocation
}


export class PageRenderer extends React.Component<PageRendererProps> {}

type RenderCallback<T = any> = (data: T) => React.ReactNode

export interface StaticQueryProps<T = any> {
  query: StaticQueryDocument
  render?: RenderCallback<T>
  children?: RenderCallback<T>
}



export class StaticQuery<T = any> extends React.Component<
  StaticQueryProps<T>
> {}


export const graphql: (query: TemplateStringsArray) => StaticQueryDocument

export interface GraphQLTypegenOptions {
  typesOutputPath?: string
  documentSearchPaths?: string[]
  generateOnBuild?: boolean
}

type Proxy = {
  prefix: string
  url: string
}

type Header = {
  
  source: string
  
  headers: Array<{
    key: string
    value: string
  }>
}


export interface GatsbyConfig {
  
  siteMetadata?: Record<string, unknown>
  
  plugins?: Array<PluginRef>
  
  flags?: Record<string, boolean>
  
  pathPrefix?: string
  
  trailingSlash?: "always" | "never" | "ignore"
  
  assetPrefix?: string
  
  graphqlTypegen?: boolean | GraphQLTypegenOptions
  
  polyfill?: boolean
  mapping?: Record<string, string>
  jsxRuntime?: "automatic" | "classic"
  jsxImportSource?: string
  
  proxy?: Proxy | Proxy[]
  
  partytownProxiedURLs?: Array<string>
  
  developMiddleware?(app: any): void
  
  headers?: Array<Header>
  
  adapter?: IAdapter
}


export interface GatsbyNode<
  TNode extends Record<string, unknown> = Record<string, unknown>,
  TContext = Record<string, unknown>
> {
  
  createPages?(
    args: CreatePagesArgs & {
      traceId: "initial-createPages"
    },
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  createPagesStatefully?(
    args: CreatePagesArgs & {
      traceId: "initial-createPagesStatefully"
    },
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onCreateBabelConfig?(
    args: CreateBabelConfigArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onCreateDevServer?(
    args: CreateDevServerArgs,
    options: PluginOptions,
    calllback: PluginCallback<void>
  ): void | Promise<void>

  
  onCreateNode?(
    args: CreateNodeArgs<TNode>,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  shouldOnCreateNode?(args: { node: TNode }, options: PluginOptions): boolean

  
  onCreatePage?(
    args: CreatePageArgs<TContext>,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onCreateWebpackConfig?(
    args: CreateWebpackConfigArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPostBootstrap?(
    args: ParentSpanPluginArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPostBuild?(
    args: BuildArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPreBootstrap?(
    args: ParentSpanPluginArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPreBuild?(
    args: BuildArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPreExtractQueries?(
    args: ParentSpanPluginArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPluginInit?(
    args: ParentSpanPluginArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  onPreInit?(
    args: PreInitArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  preprocessSource?(
    args: PreprocessSourceArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | string | Promise<void | string>

  
  resolvableExtensions?(
    args: ResolvableExtensionsArgs,
    options: PluginOptions,
    callback: PluginCallback<Array<string>>
  ): Array<string> | Promise<Array<string>>

  
  setFieldsOnGraphQLNodeType?(
    args: SetFieldsOnGraphQLNodeTypeArgs,
    options: PluginOptions,
    callback: PluginCallback<any>
  ): any

  
  sourceNodes?(
    args: SourceNodesArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  createResolvers?(
    args: CreateResolversArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  createSchemaCustomization?(
    args: CreateSchemaCustomizationArgs,
    options: PluginOptions,
    callback: PluginCallback<void>
  ): void | Promise<void>

  
  pluginOptionsSchema?(args: PluginOptionsSchemaArgs): ObjectSchema
}


export interface GatsbyBrowser<
  DataType = Record<string, unknown>,
  PageContext = Record<string, unknown>,
  LocationState = WindowLocation["state"]
> {
  disableCorePrefetching?(
    args: BrowserPluginArgs,
    options: PluginOptions
  ): boolean
  onClientEntry?(args: BrowserPluginArgs, options: PluginOptions): void
  onInitialClientRender?(args: BrowserPluginArgs, options: PluginOptions): void
  onPostPrefetchPathname?(
    args: PrefetchPathnameArgs,
    options: PluginOptions
  ): void
  onPreRouteUpdate?(args: RouteUpdateArgs, options: PluginOptions): void
  onPrefetchPathname?(args: PrefetchPathnameArgs, options: PluginOptions): void
  onRouteUpdate?(args: RouteUpdateArgs, options: PluginOptions): void
  onRouteUpdateDelayed?(
    args: RouteUpdateDelayedArgs,
    options: PluginOptions
  ): void
  onServiceWorkerActive?(args: ServiceWorkerArgs, options: PluginOptions): void
  onServiceWorkerInstalled?(
    args: ServiceWorkerArgs,
    options: PluginOptions
  ): void
  onServiceWorkerRedundant?(
    args: ServiceWorkerArgs,
    options: PluginOptions
  ): void
  onServiceWorkerUpdateFound?(
    args: ServiceWorkerArgs,
    options: PluginOptions
  ): void
  onServiceWorkerUpdateReady?(
    args: ServiceWorkerArgs,
    options: PluginOptions
  ): void
  registerServiceWorker?(
    args: BrowserPluginArgs,
    options: PluginOptions
  ): boolean
  replaceHydrateFunction?(
    args: BrowserPluginArgs,
    options: PluginOptions
  ): Renderer
  shouldUpdateScroll?(
    args: ShouldUpdateScrollArgs,
    options: PluginOptions
  ): boolean | [number, number] | string
  wrapPageElement?(
    args: WrapPageElementBrowserArgs<DataType, PageContext, LocationState>,
    options: PluginOptions
  ): React.ReactElement
  wrapRootElement?(
    args: WrapRootElementBrowserArgs,
    options: PluginOptions
  ): React.ReactElement
}


export interface GatsbySSR<
  DataSet = Record<string, unknown>,
  PageContext = Record<string, unknown>
> {
  
  onPreRenderHTML?(args: PreRenderHTMLArgs, options: PluginOptions): void

  
  onRenderBody?(args: RenderBodyArgs, options: PluginOptions): void

  
  replaceRenderer?(
    args: ReplaceRendererArgs,
    options: PluginOptions
  ): void | Promise<void>

  
  wrapPageElement?(
    args: WrapPageElementNodeArgs<DataSet, PageContext>,
    options: PluginOptions
  ): React.ReactElement

  
  wrapRootElement?(
    args: WrapRootElementNodeArgs,
    options: PluginOptions
  ): React.ReactElement
}

export interface PluginOptions {
  plugins: unknown[]
  [key: string]: unknown
}

export type PluginCallback<R = any> = (err: Error | null, result?: R) => void

export interface CreatePagesArgs extends ParentSpanPluginArgs {
  graphql<TData, TVariables = any>(
    query: string,
    variables?: TVariables
  ): Promise<{
    errors?: any
    data?: TData
  }>
  traceId: string
  waitForCascadingActions: boolean
}

type GatsbyStages =
  | "develop"
  | "develop-html"
  | "build-javascript"
  | "build-html"

export interface CreateBabelConfigArgs extends ParentSpanPluginArgs {
  stage: GatsbyStages
}

export interface CreateDevServerArgs extends ParentSpanPluginArgs {
  app: any
}

export interface CreateNodeArgs<
  TNode extends Record<string, unknown> = Record<string, unknown>
> extends ParentSpanPluginArgs {
  node: Node & TNode
  traceId: string
  traceTags: {
    nodeId: string
    nodeType: string
  }
}

export interface CreatePageArgs<TContext = Record<string, unknown>>
  extends ParentSpanPluginArgs {
  page: Page<TContext>
  traceId: string
}

export interface CreateWebpackConfigArgs extends ParentSpanPluginArgs {
  getConfig: Function
  stage: GatsbyStages
  rules: WebpackRules
  loaders: WebpackLoaders
  plugins: WebpackPlugins
}

export interface PreprocessSourceArgs extends ParentSpanPluginArgs {
  filename: string
  contents: string
}

export interface ResolvableExtensionsArgs extends ParentSpanPluginArgs {
  traceId: "initial-resolvableExtensions"
}

export interface SetFieldsOnGraphQLNodeTypeArgs extends ParentSpanPluginArgs {
  type: {
    name: string
    nodes: any[]
  }
  traceId: "initial-setFieldsOnGraphQLNodeType"
}

export interface GatsbyGraphQLObjectType {
  kind: "OBJECT"
  config: ComposeObjectTypeConfig<any, any>
}

export interface GatsbyGraphQLInputObjectType {
  kind: "INPUT_OBJECT"
  config: ComposeInputObjectTypeConfig
}

export interface GatsbyGraphQLUnionType {
  kind: "UNION"
  config: ComposeUnionTypeConfig<any, any>
}

export interface GatsbyGraphQLInterfaceType {
  kind: "INTERFACE"
  config: ComposeInterfaceTypeConfig<any, any>
}

export interface GatsbyGraphQLEnumType {
  kind: "ENUM"
  config: ComposeEnumTypeConfig
}

export interface GatsbyGraphQLScalarType {
  kind: "SCALAR"
  config: ComposeScalarTypeConfig
}

export type GatsbyGraphQLType =
  | GatsbyGraphQLObjectType
  | GatsbyGraphQLInputObjectType
  | GatsbyGraphQLUnionType
  | GatsbyGraphQLInterfaceType
  | GatsbyGraphQLEnumType
  | GatsbyGraphQLScalarType

export interface NodePluginSchema {
  buildObjectType(
    config: ComposeObjectTypeConfig<any, any>
  ): GatsbyGraphQLObjectType
  buildUnionType(
    config: ComposeUnionTypeConfig<any, any>
  ): GatsbyGraphQLUnionType
  buildInterfaceType(
    config: ComposeInterfaceTypeConfig<any, any>
  ): GatsbyGraphQLInterfaceType
  buildInputObjectType(
    config: ComposeInputObjectTypeConfig
  ): GatsbyGraphQLInputObjectType
  buildEnumType(config: ComposeEnumTypeConfig): GatsbyGraphQLEnumType
  buildScalarType(config: ComposeScalarTypeConfig): GatsbyGraphQLScalarType
}
export interface PreInitArgs extends ParentSpanPluginArgs {
  actions: Actions
}

export interface SourceNodesArgs extends ParentSpanPluginArgs {
  traceId: "initial-sourceNodes"
  waitForCascadingActions: boolean
  webhookBody: any
}

export interface CreateResolversArgs extends ParentSpanPluginArgs {
  intermediateSchema: object
  createResolvers: Function
  traceId: "initial-createResolvers"
}

export interface CreateSchemaCustomizationArgs extends ParentSpanPluginArgs {
  traceId: "initial-createSchemaCustomization"
}

export interface PreRenderHTMLArgs {
  getHeadComponents: () => React.ReactNode[]
  replaceHeadComponents: (comp: React.ReactNode[]) => void
  getPreBodyComponents: () => React.ReactNode[]
  replacePreBodyComponents: (comp: React.ReactNode[]) => void
  getPostBodyComponents: () => React.ReactNode[]
  replacePostBodyComponents: (comp: React.ReactNode[]) => void
  pathname: string
}

type ReactProps<T extends Element> = React.DetailedHTMLProps<
  React.HTMLAttributes<T>,
  T
>
export interface RenderBodyArgs {
  loadPageDataSync: (pathname: string) => { result: Record<string, unknown> }
  pathname: string
  setHeadComponents: (comp: React.ReactNode[]) => void
  setHtmlAttributes: (attr: ReactProps<HTMLHtmlElement>) => void
  setBodyAttributes: (attr: ReactProps<HTMLBodyElement>) => void
  setPreBodyComponents: (comp: React.ReactNode[]) => void
  setPostBodyComponents: (comp: React.ReactNode[]) => void
  setBodyProps: Function
}

export interface ReplaceRendererArgs {
  replaceBodyHTMLString: (str: string) => void
  bodyComponent: React.ReactNode
  setHeadComponents: (comp: React.ReactNode[]) => void
  setHtmlAttributes: (attr: ReactProps<HTMLHtmlElement>) => void
  setBodyAttributes: (attr: ReactProps<HTMLBodyElement>) => void
  setPreBodyComponents: (comp: React.ReactNode[]) => void
  setPostBodyComponents: (comp: React.ReactNode[]) => void
  setBodyProps: Function
  pathname: string
}

export interface WrapPageElementNodeArgs<
  DataType = Record<string, unknown>,
  PageContextType = Record<string, unknown>
> {
  element: React.ReactElement
  props: PageProps<DataType, PageContextType>
}

export interface WrapRootElementNodeArgs {
  element: React.ReactElement
  pathname: string
}

export interface ParentSpanPluginArgs extends NodePluginArgs {
  parentSpan: Span
}

export interface NodePluginArgs {
  
  pathPrefix: string

  
  basePath: string

  
  actions: Actions

  
  loadNodeContent(this: void, node: Node): Promise<string>

  
  store: Store

  
  emitter: EventEmitter

  
  getNodes(this: void): Node[]

  
  getNode(this: void, id: string): Node | undefined

  
  getNodesByType(this: void, type: string): Node[]

  
  reporter: Reporter

  
  getNodeAndSavePathDependency(this: void, id: string, path: string): Node

  
  cache: GatsbyCache

  
  getCache(this: void, id: string): GatsbyCache

  
  createNodeId(this: void, input: string): string

  
  createContentDigest(this: void, input: string | object): string

  
  tracing: Tracing
  schema: NodePluginSchema
  [key: string]: unknown
}

interface ActionPlugin {
  name: string
}

interface CreateNodeFieldArgs {
  node: Node
  name: string
  value: string
}

interface ActionOptions {
  [key: string]: unknown
}

export interface BuildArgs extends ParentSpanPluginArgs {
  graphql<TData, TVariables = any>(
    query: string,
    variables?: TVariables
  ): Promise<{
    errors?: any
    data?: TData
  }>
}

export interface Actions {
  
  deletePage(this: void, args: { path: string; component: string }): void

  
  createPage<TContext = Record<string, unknown>>(
    this: void,
    args: Page<TContext>,
    plugin?: ActionPlugin,
    option?: ActionOptions
  ): void

  
  createSlice<TContext = Record<string, unknown>>(
    this: void,
    args: SliceInput<TContext>,
    plugin?: ActionPlugin,
    option?: ActionOptions
  ): void

  
  deleteNode(node: NodeInput, plugin?: ActionPlugin): void

  
  createNode<TNode = Record<string, unknown>>(
    this: void,
    node: NodeInput & TNode,
    plugin?: ActionPlugin,
    options?: ActionOptions
  ): void | Promise<void>

  
  touchNode(node: NodeInput, plugin?: ActionPlugin): void

  
  createNodeField(
    this: void,
    args: {
      node: Node
      name?: string
      value: any
    },
    plugin?: ActionPlugin,
    options?: ActionOptions
  ): void

  
  createParentChildLink(
    this: void,
    args: { parent: Node; child: NodeInput },
    plugin?: ActionPlugin
  ): void

  
  unstable_createNodeManifest(
    this: void,
    args: {
      manifestId: string
      node: Node
      updatedAtUTC?: string | number
    },
    plugin?: ActionPlugin
  ): void

  
  setRequestHeaders(
    this: void,
    args: { domain: string; headers: Record<string, string> },
    plugin?: ActionPlugin
  ): void

  
  setWebpackConfig(this: void, config: object, plugin?: ActionPlugin): void

  
  replaceWebpackConfig(this: void, config: object, plugin?: ActionPlugin): void

  
  setBabelOptions(this: void, options: object, plugin?: ActionPlugin): void

  
  setBabelPlugin(
    this: void,
    config: { name: string; options: object },
    plugin?: ActionPlugin
  ): void

  
  setBabelPreset(
    this: void,
    config: { name: string; options: object },
    plugin?: ActionPlugin
  ): void

  
  createJob(
    this: void,
    job: Record<string, unknown> & { id: string },
    plugin?: ActionPlugin
  ): void

  
  createJobV2(
    this: void,
    job: {
      name: string
      inputPaths: string[]
      outputDir: string
      args: Record<string, unknown>
    },
    plugin?: ActionPlugin
  ): Promise<unknown>

  
  addGatsbyImageSourceUrl(this: void, sourceUrl: string): void

  
  setJob(
    this: void,
    job: Record<string, unknown> & { id: string },
    plugin?: ActionPlugin
  ): void

  
  endJob(this: void, job: { id: string }, plugin?: ActionPlugin): void

  
  setPluginStatus(
    this: void,
    status: Record<string, unknown>,
    plugin?: ActionPlugin
  ): void

  
  createRedirect(
    this: void,
    redirect: {
      fromPath: string
      isPermanent?: boolean
      toPath: string
      redirectInBrowser?: boolean
      force?: boolean
      statusCode?: number
      ignoreCase?: boolean
      [key: string]: unknown
    },
    plugin?: ActionPlugin
  ): void

  
  addThirdPartySchema(
    this: void,
    args: { schema: object },
    plugin?: ActionPlugin,
    traceId?: string
  ): void

  
  createTypes(
    this: void,
    types:
      | string
      | GraphQLOutputType
      | GatsbyGraphQLType
      | Array<string | GraphQLOutputType | GatsbyGraphQLType>,
    plugin?: ActionPlugin,
    traceId?: string
  ): void

  
  createFieldExtension(
    this: void,
    extension: object,
    plugin?: ActionPlugin,
    traceId?: string
  ): void

  printTypeDefinitions(
    this: void,
    options: {
      path?: string
      include?: { types?: Array<string>; plugins?: Array<string> }
      exclude?: { types?: Array<string>; plugins?: Array<string> }
      withFieldTypes?: boolean
    },
    plugin?: ActionPlugin,
    traceId?: string
  ): void

  
  enableStatefulSourceNodes?(this: void, plugin?: ActionPlugin): void

  
  addRemoteFileAllowedUrl?(
    this: void,
    url: string | Array<string>,
    plugin?: ActionPlugin,
    traceId?: string
  ): void
}

export interface Store {
  dispatch: Function
  subscribe: Function
  getState: Function
  replaceReducer: Function
}

export type ActivityTracker = {
  start(): () => void
  end(): () => void
  span: Object
  setStatus(status: string): void
  panic: (errorMeta: string | Object, error?: Object) => never
  panicOnBuild: (errorMeta: string | Object, error?: Object) => void
}

export type ProgressActivityTracker = Omit<ActivityTracker, "end"> & {
  tick(increment?: number): void
  done(): void
  total: number
}

export type ActivityArgs = {
  parentSpan?: Object
  id?: string
}


export interface Cache {
  name: string
  store: {
    create: Function
  }
  cache: {
    getAndPassUp: Function
    wrap: Function
    set: Function
    mset: Function
    get: Function
    mget: Function
    del: Function
    reset: Function
  }
}

export interface GatsbyCache {
  name: string
  directory: string
  
  get(key: string): Promise<any>

  
  set(key: string, value: any): Promise<any>

  
  del(key: string): Promise<void>
}

export interface Tracing {
  tracer: object
  parentSpan: object
  startSpan: Function
}

export interface PackageJson {
  name?: string
  description?: string
  version?: string
  main?: string
  author?:
    | string
    | {
        name: string
        email: string
      }
  license?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  bundledDependencies?: Array<string>
  keywords?: string[]
}

export interface WebpackRules {
  js: Function
  mjs: Function
  eslint: Function
  yaml: Function
  fonts: Function
  images: Function
  media: Function
  miscAssets: Function
  css: Function
  cssModules: Function
  postcss: Function
  [key: string]: Function
}

export interface WebpackLoaders {
  json: Function
  yaml: Function
  null: Function
  raw: Function
  style: Function
  miniCssExtract: Function
  css: Function
  postcss: Function
  file: Function
  url: Function
  js: Function
  eslint: Function
  imports: Function
  exports: Function
  [key: string]: Function
}

export interface WebpackPlugins {
  normalModuleReplacement: Function
  contextReplacement: Function
  ignore: Function
  watchIgnore: Function
  banner: Function
  prefetch: Function
  automaticPrefetch: Function
  define: Function
  provide: Function
  hotModuleReplacement: Function
  sourceMapDevTool: Function
  evalSourceMapDevTool: Function
  evalDevToolModule: Function
  cache: Function
  extendedAPI: Function
  externals: Function
  jsonpTemplate: Function
  libraryTemplate: Function
  loaderTarget: Function
  memoryOutputFile: Function
  progress: Function
  setVarMainTemplate: Function
  umdMainTemplate: Function
  noErrors: Function
  noEmitOnErrors: Function
  newWatching: Function
  environment: Function
  dll: Function
  dllReference: Function
  loaderOptions: Function
  namedModules: Function
  namedChunks: Function
  hashedModuleIds: Function
  moduleFilenameH: Function
  aggressiveMerging: Function
  aggressiveSplitting: Function
  splitChunks: Function
  chunkModuleIdRange: Function
  dedupe: Function
  limitChunkCount: Function
  minChunkSize: Function
  occurrenceOrder: Function
  moduleConcatenation: Function
  minifyJs: Function
  minifyCss: Function
  extractText: Function
  moment: Function
  [key: string]: Function
}

export interface PrefetchPathnameArgs extends BrowserPluginArgs {
  pathname: string
}

export interface RouteUpdateArgs extends BrowserPluginArgs {
  location: Location
  prevLocation: Location | null
}

export interface ShouldUpdateScrollArgs extends BrowserPluginArgs {
  prevRouterProps?: {
    location: Location
  }
  pathname: string
  routerProps: {
    location: Location & NavigateOptions<any>
  }
  getSavedScrollPosition: Function
}

export interface WrapPageElementBrowserArgs<
  DataType = Record<string, unknown>,
  PageContextType = Record<string, unknown>,
  LocationState = WindowLocation["state"]
> extends BrowserPluginArgs {
  element: React.ReactElement
  props: PageProps<DataType, PageContextType, LocationState>
}

export interface WrapRootElementBrowserArgs extends BrowserPluginArgs {
  element: React.ReactElement
  pathname: string
}

export interface BrowserPluginArgs {
  getResourceURLsForPathname: Function
  [key: string]: unknown
}

export interface RouteUpdateDelayedArgs extends BrowserPluginArgs {
  location: Location
}

export interface ServiceWorkerArgs extends BrowserPluginArgs {
  serviceWorker: ServiceWorkerRegistration
}

export interface NodeInput {
  id: string
  parent?: string | null
  children?: string[]
  internal: {
    type: string
    mediaType?: string
    content?: string
    contentDigest: string
    description?: string
    contentFilePath?: string
  }
  [key: string]: unknown
}

export interface Node extends NodeInput {
  parent: string | null
  children: string[]
  internal: NodeInput["internal"] & {
    owner: string
  }
  [key: string]: unknown
}

export interface Page<TContext = Record<string, unknown>> {
  path: string
  matchPath?: string
  component: string
  context?: TContext
  ownerNodeId?: string
  defer?: boolean
  slices?: Record<string, string>
}

export interface SliceInput<TContext = Record<string, unknown>> {
  id: string
  component: string
  context?: TContext
}

export interface IPluginRefObject {
  resolve: string
  options?: IPluginRefOptions
  parentDir?: string
  
  __key?: string
}

export type PluginRef = string | IPluginRefObject

export interface IPluginRefOptions {
  plugins?: PluginRef[]
  path?: string
  [option: string]: unknown
}

export interface PluginOptionsSchemaArgs {
  Joi: PluginOptionsSchemaJoi
}


type Send<T> = (body: T) => void


export interface GatsbyFunctionResponse<T = any> extends ServerResponse {
  
  send: Send<T>
  
  json: Send<T>
  
  status: (statusCode: number) => GatsbyFunctionResponse<T>
  redirect(url: string): GatsbyFunctionResponse<T>
  redirect(status: number, url: string): GatsbyFunctionResponse<T>
}


export interface GatsbyFunctionRequest<ReqBody = any> extends IncomingMessage {
  
  query: Record<string, string>

  
  params: Record<string, string>
  body: ReqBody
  
  cookies: Record<string, string>
  
  rawUrl?: string
}

export interface GatsbyFunctionBodyParserCommonMiddlewareConfig {
  type?: string
  limit?: string | number
}

export interface GatsbyFunctionBodyParserUrlencodedConfig
  extends GatsbyFunctionBodyParserCommonMiddlewareConfig {
  extended: boolean
}

export interface GatsbyFunctionBodyParserConfig {
  json?: GatsbyFunctionBodyParserCommonMiddlewareConfig
  raw?: GatsbyFunctionBodyParserCommonMiddlewareConfig
  text?: GatsbyFunctionBodyParserCommonMiddlewareConfig
  urlencoded?: GatsbyFunctionBodyParserUrlencodedConfig
}

export interface GatsbyFunctionConfig {
  bodyParser?: GatsbyFunctionBodyParserConfig
}

declare module NodeJS {
  interface Global {
    __GATSBY: {
      buildId: string
      root: string
    }
  }
}
