import { GatsbyNodeApiHelpers } from "~/utils/gatsby-types"
import merge from "lodash/merge"
import { createLocalFileNode } from "~/steps/source-nodes/create-nodes/create-local-file-node"
import { menuBeforeChangeNode } from "~/steps/source-nodes/before-change-node/menu"
import { cloneDeep } from "lodash"
import { inPreviewMode } from "~/steps/preview"
import { usingGatsbyV4OrGreater } from "~/utils/gatsby-version"
import { createModel } from "@rematch/core"
import { IRootModel } from "."

export interface IPluginOptionsPreset {
  presetName: string
  useIf: (
    helpers: GatsbyNodeApiHelpers,
    pluginOptions: IPluginOptions
  ) => boolean
  options: IPluginOptions
}

export const previewOptimizationPreset: IPluginOptionsPreset = {
  presetName: `PREVIEW_OPTIMIZATION`,
  useIf: inPreviewMode,
  options: {
    html: {
      useGatsbyImage: false,
      createStaticFiles: false,
    },

    type:
      
      
      
      
      
      !usingGatsbyV4OrGreater
        ? {
            __all: {
              limit: 50,
            },
            Comment: {
              limit: 0,
            },
            Menu: {
              limit: null,
            },
            MenuItem: {
              limit: null,
            },
            User: {
              limit: null,
            },
          }
        : {},
  },
}
export interface IPluginOptions {
  url?: string
  verbose?: boolean
  debug?: {
    throwRefetchErrors?: boolean
    graphql?: {
      showQueryOnError?: boolean
      showQueryVarsOnError?: boolean
      copyQueryOnError?: boolean
      panicOnError?: boolean
      onlyReportCriticalErrors?: boolean
      copyNodeSourcingQueryAndExit?: boolean
      writeQueriesToDisk?: boolean
      copyHtmlResponseOnError?: boolean
      printIntrospectionDiff?: boolean
    }
    timeBuildSteps?: Array<string> | boolean
    disableCompatibilityCheck?: boolean
    preview?: boolean
  }
  develop?: {
    nodeUpdateInterval?: number
    hardCacheMediaFiles?: boolean
    hardCacheData?: boolean
  }
  production?: {
    hardCacheMediaFiles?: boolean
    allow404Images?: boolean
    allow401Images?: boolean
  }
  auth?: {
    htaccess: {
      username: string | null
      password: string | null
    }
  }
  schema?: {
    queryDepth: number
    circularQueryLimit: number
    typePrefix: string
    timeout: number 
    perPage: number
    requestConcurrency?: number
    previewRequestConcurrency?: number
  }
  excludeFieldNames?: []
  html?: {
    useGatsbyImage?: boolean
    gatsbyImageOptions?: Record<string, unknown>
    imageMaxWidth?: number
    fallbackImageMaxWidth?: number
    imageQuality?: number
    createStaticFiles?: boolean
    placeholderType?: `blurred` | `dominantColor`
  }
  presets?: Array<IPluginOptionsPreset>
  type?: {
    [typename: string]: {
      limit?: number
      excludeFieldNames?: Array<string>

      exclude?: boolean
      
      
      beforeChangeNode?: (any) => Promise<any>
      nodeInterface?: boolean
      lazyNodes?: boolean
      createFileNodes?: boolean
      localFile?: {
        excludeByMimeTypes?: Array<string>
        maxFileSizeBytes?: number
        requestConcurrency?: number
      }

      placeholderSizeName?: string
    }
  }
}

const defaultPluginOptions: IPluginOptions = {
  url: null,
  verbose: true,
  debug: {
    throwRefetchErrors: false,
    graphql: {
      showQueryOnError: false,
      showQueryVarsOnError: false,
      copyQueryOnError: false,
      panicOnError: false,
      onlyReportCriticalErrors: true,
      copyNodeSourcingQueryAndExit: false,
      writeQueriesToDisk: false,
      copyHtmlResponseOnError: false,
      printIntrospectionDiff: false,
    },
    timeBuildSteps: false,
    disableCompatibilityCheck: false,
    preview: false,
  },
  develop: {
    nodeUpdateInterval: 5000,
    hardCacheMediaFiles: false,
    hardCacheData: false,
  },
  production: {
    hardCacheMediaFiles: false,
    allow404Images: false,
    allow401Images: false,
  },
  auth: {
    htaccess: {
      username: null,
      password: null,
    },
  },
  schema: {
    queryDepth: 15,
    circularQueryLimit: 5,
    typePrefix: `Wp`,
    timeout: 30 * 1000, 
    perPage: 100,
    requestConcurrency: 15,
    previewRequestConcurrency: 5,
  },
  excludeFieldNames: [],
  html: {
    
    useGatsbyImage: true,
    
    
    
    imageMaxWidth: null,
    
    
    fallbackImageMaxWidth: 1024,
    imageQuality: 90,
    
    
    
    createStaticFiles: true,
    
    
    gatsbyImageOptions: {},

    placeholderType: `blurred`,
  },
  presets: [previewOptimizationPreset],
  type: {
    __all: {
      
      
      
    },
    RootQuery: {
      excludeFieldNames: [`viewer`, `node`, `schemaMd5`],
    },
    UserToMediaItemConnection: {
      
      
      exclude: true,
    },
    WpContentNodeToEditLockConnectionEdge: {
      exclude: true,
    },
    WPPageInfo: {
      exclude: true,
    },
    ActionMonitorAction: {
      exclude: true,
    },
    UserToActionMonitorActionConnection: {
      exclude: true,
    },
    Plugin: {
      exclude: true,
    },
    Theme: {
      exclude: true,
    },
    MediaItem: {
      exclude: false,
      placeholderSizeName: `gatsby-image-placeholder`,
      lazyNodes: false,
      createFileNodes: true,
      localFile: {
        excludeByMimeTypes: [],
        maxFileSizeBytes: 15728640, 
        requestConcurrency: 100,
      },
      beforeChangeNode: async ({
        remoteNode,
        actionType,
        typeSettings,
        
        
      }): Promise<any> => {
        if (
          
          typeSettings.lazyNodes ||
          
          !typeSettings.createFileNodes
        ) {
          return {
            remoteNode,
          }
        }

        if (
          actionType === `CREATE_ALL` ||
          actionType === `CREATE` ||
          actionType === `UPDATE`
        ) {
          const createdMediaItem = await createLocalFileNode({
            mediaItemNode: remoteNode,
            parentName: `Node action ${actionType}`,
          })

          if (createdMediaItem) {
            remoteNode.localFile = {
              id: createdMediaItem.id,
            }

            return {
              remoteNode,
            }
          }
        }

        return {
          remoteNode,
        }
      },
    },
    ContentNode: {
      nodeInterface: true,
    },
    TermNode: {
      nodeInterface: true,
    },
    Menu: {
      
      beforeChangeNode: menuBeforeChangeNode,
    },
  },
}

export interface IGatsbyApiState {
  helpers: GatsbyNodeApiHelpers
  pluginOptions: IPluginOptions
  activePluginOptionsPresets?: Array<IPluginOptionsPreset>
}

const gatsbyApi = createModel<IRootModel>()({
  state: {
    helpers: {},
    pluginOptions: defaultPluginOptions,
  } as IGatsbyApiState,

  reducers: {
    setState(
      state: IGatsbyApiState,
      payload: IGatsbyApiState
    ): IGatsbyApiState {
      const stateCopy = cloneDeep(state)

      const defaultPresets = stateCopy.pluginOptions?.presets || []
      const userPresets = payload.pluginOptions?.presets || []

      
      const optionsPresets = [...defaultPresets, ...userPresets]?.filter(
        preset => preset.useIf(payload.helpers, payload.pluginOptions)
      )

      if (optionsPresets?.length) {
        state.activePluginOptionsPresets = optionsPresets

        let presetModifiedOptions = state.pluginOptions

        for (const preset of optionsPresets) {
          presetModifiedOptions = merge(presetModifiedOptions, preset.options)
        }

        state.pluginOptions = presetModifiedOptions
      }

      
      state = merge(state, payload)

      return state
    },
  },
  effects: () => {
    return {}
  },
})

export default gatsbyApi
