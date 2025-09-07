import { Span } from "opentracing"
import { emitter, store } from "./index"
import apiRunnerNode from "../utils/api-runner-node"
import { ActivityTracker } from "../../"
import { ICreateNodeAction } from "./types"

type Plugin = any 


interface ICreatePageAction {
  graphql<TData, TVariables = any>(
    query: string,
    variables?: TVariables
  ): Promise<{
    errors?: any
    data?: TData
  }>
  traceId: "initial-createPages"
  waitForCascadingActions: boolean
  parentSpan: Span
  activity: ActivityTracker
  type: `CREATE_PAGE`
  contextModified: boolean
  plugin: Plugin
  payload: {
    internalComponentName: string
    path: string
    matchPath: string | undefined
    component: string
    componentChunkName: string
    isCreatedByStatefulCreatePages: boolean
    context: {
      slug: string
      id: string
    }
    updatedAt: number
    
    pluginCreator___NODE: string
    pluginCreatorId: string
    componentPath: string
  }
}

export const startPluginRunner = (): void => {
  const plugins = store.getState().flattenedPlugins
  const pluginsImplementingOnCreatePage = plugins.filter(plugin =>
    plugin.nodeAPIs.includes(`onCreatePage`)
  )
  const pluginsImplementingOnCreateNode = plugins.filter(plugin =>
    plugin.nodeAPIs.includes(`onCreateNode`)
  )
  if (pluginsImplementingOnCreatePage.length > 0) {
    emitter.on(`CREATE_PAGE`, (action: ICreatePageAction) => {
      const page = action.payload
      apiRunnerNode(
        `onCreatePage`,
        { page, traceId: action.traceId, parentSpan: action.parentSpan },
        { pluginSource: action.plugin.name, activity: action.activity }
      )
    })
  }

  
  
  if (pluginsImplementingOnCreateNode.length > 0) {
    emitter.on(`CREATE_NODE`, (action: ICreateNodeAction) => {
      const node = action.payload
      if (node.internal.type === `SitePage`) {
        apiRunnerNode(`onCreateNode`, {
          node,
          parentSpan: action.parentSpan,
          traceTags: { nodeId: node.id, nodeType: node.internal.type },
        })
      }
    })
  }
}
