import reporter from "gatsby-cli/lib/reporter"

import {
  IGatsbyConfig,
  IGatsbyPlugin,
  ProgramStatus,
  ICreatePageDependencyAction,
  IDeleteComponentDependenciesAction,
  IReplaceComponentQueryAction,
  IReplaceStaticQueryAction,
  IQueryExtractedAction,
  IQueryExtractionGraphQLErrorAction,
  IQueryExtractedBabelSuccessAction,
  IQueryExtractionBabelErrorAction,
  ISetProgramStatusAction,
  IPageQueryRunAction,
  IRemoveStaleJobAction,
  ISetSiteConfig,
  ISetSiteFunctions,
  IGatsbyState,
  IDefinitionMeta,
  ISetGraphQLDefinitionsAction,
  IQueryStartAction,
  IApiFinishedAction,
  IQueryClearDirtyQueriesListToEmitViaWebsocket,
  ICreateJobV2FromInternalAction,
  ICreatePageDependencyActionPayloadType,
  IDeleteNodeManifests,
  IClearGatsbyImageSourceUrlAction,
} from "../types"

import { gatsbyConfigSchema } from "../../joi-schemas/joi"
import { didYouMean } from "../../utils/did-you-mean"
import {
  enqueueJob,
  InternalJob,
  removeInProgressJob,
  getInProcessJobPromise,
} from "../../utils/jobs/manager"
import { getEngineContext } from "../../utils/engine-context"


export const createPageDependencies = (
  payload: Array<ICreatePageDependencyActionPayloadType>,
  plugin = ``
): ICreatePageDependencyAction => {
  return {
    type: `CREATE_COMPONENT_DEPENDENCY`,
    plugin,
    payload: payload.map(({ path, nodeId, connection }) => {
      return {
        path,
        nodeId,
        connection,
      }
    }),
  }
}


export const createPageDependency = (
  payload: ICreatePageDependencyActionPayloadType,
  plugin = ``
): ICreatePageDependencyAction => createPageDependencies([payload], plugin)


export const deleteComponentsDependencies = (
  paths: Array<string>
): IDeleteComponentDependenciesAction => {
  return {
    type: `DELETE_COMPONENTS_DEPENDENCIES`,
    payload: {
      paths,
    },
  }
}


export const replaceComponentQuery = ({
  query,
  componentPath,
}: {
  query: string
  componentPath: string
}): IReplaceComponentQueryAction => {
  return {
    type: `REPLACE_COMPONENT_QUERY`,
    payload: {
      query,
      componentPath,
    },
  }
}

export const apiFinished = (
  payload: IApiFinishedAction["payload"]
): IApiFinishedAction => {
  return {
    type: `API_FINISHED`,
    payload,
  }
}


export const replaceStaticQuery = (
  args: {
    name: string
    componentPath: string
    id: string
    query: string
    hash: string
  },
  plugin: IGatsbyPlugin | null | undefined = null
): IReplaceStaticQueryAction => {
  return {
    type: `REPLACE_STATIC_QUERY`,
    plugin,
    payload: args,
  }
}


export const queryExtracted = (
  { componentPath, query }: { componentPath: string; query: string },
  plugin: IGatsbyPlugin,
  traceId?: string
): IQueryExtractedAction => {
  return {
    type: `QUERY_EXTRACTED`,
    plugin,
    traceId,
    payload: { componentPath, query },
  }
}


export const setGraphQLDefinitions = (
  definitionsByName: Map<string, IDefinitionMeta>
): ISetGraphQLDefinitionsAction => {
  return {
    type: `SET_GRAPHQL_DEFINITIONS`,
    payload: definitionsByName,
  }
}


export const queryExtractionGraphQLError = (
  { componentPath, error }: { componentPath: string; error: string },
  plugin: IGatsbyPlugin,
  traceId?: string
): IQueryExtractionGraphQLErrorAction => {
  return {
    type: `QUERY_EXTRACTION_GRAPHQL_ERROR`,
    plugin,
    traceId,
    payload: { componentPath, error },
  }
}


export const queryExtractedBabelSuccess = (
  { componentPath },
  plugin: IGatsbyPlugin,
  traceId?: string
): IQueryExtractedBabelSuccessAction => {
  return {
    type: `QUERY_EXTRACTION_BABEL_SUCCESS`,
    plugin,
    traceId,
    payload: { componentPath },
  }
}


export const queryExtractionBabelError = (
  { componentPath, error }: { componentPath: string; error: Error },
  plugin: IGatsbyPlugin,
  traceId?: string
): IQueryExtractionBabelErrorAction => {
  return {
    type: `QUERY_EXTRACTION_BABEL_ERROR`,
    plugin,
    traceId,
    payload: { componentPath, error },
  }
}


export const setProgramStatus = (
  status: ProgramStatus,
  plugin: IGatsbyPlugin,
  traceId?: string
): ISetProgramStatusAction => {
  return {
    type: `SET_PROGRAM_STATUS`,
    plugin,
    traceId,
    payload: status,
  }
}


export const pageQueryRun = (
  payload: IPageQueryRunAction["payload"],
  plugin: IGatsbyPlugin,
  traceId?: string
): IPageQueryRunAction => {
  return {
    type: `PAGE_QUERY_RUN`,
    plugin,
    traceId,
    payload,
  }
}

export const queryStart = (
  { path, componentPath, isPage },
  plugin: IGatsbyPlugin,
  traceId?: string
): IQueryStartAction => {
  return {
    type: `QUERY_START`,
    plugin,
    traceId,
    payload: { path, componentPath, isPage },
  }
}

export const clearDirtyQueriesListToEmitViaWebsocket =
  (): IQueryClearDirtyQueriesListToEmitViaWebsocket => {
    return {
      type: `QUERY_CLEAR_DIRTY_QUERIES_LIST_TO_EMIT_VIA_WEBSOCKET`,
    }
  }


export const removeStaleJob = (
  contentDigest: string,
  plugin?: IGatsbyPlugin,
  traceId?: string
): IRemoveStaleJobAction => {
  return {
    type: `REMOVE_STALE_JOB_V2`,
    plugin,
    traceId,
    payload: {
      contentDigest,
    },
  }
}


export const setSiteConfig = (config?: unknown): ISetSiteConfig => {
  const result = gatsbyConfigSchema.validate(config || {})
  const normalizedPayload = result.value as IGatsbyConfig

  if (result.error) {
    const hasUnknownKeys = result.error.details.filter(
      details => details.type === `object.unknown`
    )

    if (Array.isArray(hasUnknownKeys) && hasUnknownKeys.length) {
      const errorMessages = hasUnknownKeys.map(unknown => {
        const { context, message } = unknown
        const key = context?.key
        const suggestion = key && didYouMean(key)

        if (suggestion) {
          return `${message}. ${suggestion}`
        }

        return message
      })

      reporter.panic({
        id: `10122`,
        context: {
          sourceMessage: errorMessages.join(`\n`),
        },
      })
    }

    reporter.panic({
      id: `10122`,
      context: {
        sourceMessage: result.error.message,
      },
    })
  }

  return {
    type: `SET_SITE_CONFIG`,
    payload: normalizedPayload,
  }
}


export const setFunctions = (
  functions: IGatsbyState["functions"]
): ISetSiteFunctions => {
  return {
    type: `SET_SITE_FUNCTIONS`,
    payload: functions,
  }
}

export const deleteNodeManifests = (): IDeleteNodeManifests => {
  return {
    type: `DELETE_NODE_MANIFESTS`,
  }
}

export const createJobV2FromInternalJob =
  (internalJob: InternalJob): ICreateJobV2FromInternalAction =>
  (dispatch, getState): Promise<Record<string, unknown>> => {
    const jobContentDigest = internalJob.contentDigest
    const currentState = getState()

    
    
    
    if (
      currentState.jobsV2 &&
      currentState.jobsV2.complete.has(jobContentDigest)
    ) {
      return Promise.resolve(
        currentState.jobsV2.complete.get(jobContentDigest)!.result
      )
    }
    const engineContext = getEngineContext()

    
    
    
    
    
    
    
    dispatch({
      type: `SET_JOB_V2_CONTEXT`,
      payload: {
        job: internalJob,
        requestId: engineContext?.requestId ?? ``,
      },
    })

    const inProgressJobPromise = getInProcessJobPromise(jobContentDigest)
    if (inProgressJobPromise) {
      return inProgressJobPromise
    }

    dispatch({
      type: `CREATE_JOB_V2`,
      payload: {
        job: internalJob,
      },
      plugin: { name: internalJob.plugin.name },
    })

    const enqueuedJobPromise = enqueueJob(internalJob)
    return enqueuedJobPromise.then(result => {
      
      dispatch({
        type: `END_JOB_V2`,
        plugin: { name: internalJob.plugin.name },
        payload: {
          jobContentDigest,
          result,
        },
      })

      
      
      removeInProgressJob(jobContentDigest)

      return result
    })
  }

export const clearGatsbyImageSourceUrls =
  (): IClearGatsbyImageSourceUrlAction => {
    return {
      type: `CLEAR_GATSBY_IMAGE_SOURCE_URL`,
    }
  }
