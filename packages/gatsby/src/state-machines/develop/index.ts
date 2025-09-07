import {
  MachineConfig,
  AnyEventObject,
  forwardTo,
  createMachine,
  assign,
} from "xstate"
import { IDataLayerContext } from "../data-layer/types"
import { IQueryRunningContext } from "../query-running/types"
import { IWaitingContext } from "../waiting/types"
import { buildActions } from "./actions"
import { developServices } from "./services"
import { IBuildContext } from "../../services"

const RECOMPILE_PANIC_LIMIT = 6

const getGraphqlTypegenConfig = (ctx: IBuildContext): boolean =>
  !!ctx.store!.getState().config.graphqlTypegen


const developConfig: MachineConfig<IBuildContext, any, AnyEventObject> = {
  predictableActionArguments: true,
  id: `build`,
  initial: `initializing`,
  
  
  on: {
    
    ADD_NODE_MUTATION: {
      actions: `addNodeMutation`,
    },
    
    SOURCE_FILE_CHANGED: {
      actions: `markSourceFilesDirty`,
    },
    
    
    WEBHOOK_RECEIVED: {
      target: `reloadingData`,
      actions: `assignWebhookBody`,
    },
    QUERY_RUN_REQUESTED: {
      actions: `trackRequestedQueryRun`,
    },
    SET_SCHEMA: {
      actions: `schemaTypegen`,
      cond: (ctx: IBuildContext): boolean =>
        getGraphqlTypegenConfig(ctx) && !ctx.shouldRunInitialTypegen,
    },
    SET_GRAPHQL_DEFINITIONS: {
      actions: `definitionsTypegen`,
      cond: (ctx: IBuildContext): boolean =>
        getGraphqlTypegenConfig(ctx) && !ctx.shouldRunInitialTypegen,
    },
  },
  states: {
    
    initializing: {
      on: {
        
        ADD_NODE_MUTATION: undefined,
        SOURCE_FILE_CHANGED: undefined,
        WEBHOOK_RECEIVED: undefined,
      },
      invoke: {
        id: `initialize`,
        src: `initialize`,
        onDone: {
          target: `initializingData`,
          actions: [`assignStoreAndWorkerPool`, `spawnMutationListener`],
        },
        onError: {
          actions: `panic`,
        },
      },
    },
    
    initializingData: {
      on: {
        
        ADD_NODE_MUTATION: {
          actions: `callApi`,
        },
      },
      invoke: {
        id: `initialize-data`,
        src: `initializeData`,
        data: ({
          parentSpan,
          store,
          webhookBody,
          program,
          reporter,
        }: IBuildContext): IDataLayerContext => {
          return {
            parentSpan,
            store,
            webhookBody,
            shouldRunCreatePagesStatefully: true,
            deferNodeMutation: true,
            program,
            reporter,
          }
        },
        onDone: {
          actions: [
            `assignServiceResult`,
            `clearWebhookBody`,
            `finishParentSpan`,
          ],
          target: `runningPostBootstrap`,
        },
        onError: {
          actions: `logError`,
          target: `waiting`,
        },
      },
    },
    runningPostBootstrap: {
      invoke: {
        id: `post-bootstrap`,
        src: `postBootstrap`,
        onDone: `runningQueries`,
      },
    },
    
    runningQueries: {
      on: {
        SOURCE_FILE_CHANGED: {
          actions: [forwardTo(`run-queries`), `markSourceFilesDirty`],
        },
        ADD_NODE_MUTATION: {
          actions: [`markNodesDirty`, `callApi`],
        },
        QUERY_RUN_REQUESTED: {
          actions: forwardTo(`run-queries`),
        },
      },
      invoke: {
        id: `run-queries`,
        src: `runQueries`,
        
        data: ({
          program,
          store,
          parentSpan,
          gatsbyNodeGraphQLFunction,
          graphqlRunner,
          websocketManager,
          pendingQueryRuns,
          reporter,
        }: IBuildContext): IQueryRunningContext => {
          return {
            program,
            store,
            parentSpan,
            gatsbyNodeGraphQLFunction,
            graphqlRunner,
            websocketManager,
            pendingQueryRuns,
            reporter,
          }
        },
        onDone: [
          {
            
            target: `waiting`,
            actions: `panicBecauseOfInfiniteLoop`,
            cond: ({
              nodesMutatedDuringQueryRun = false,
              nodesMutatedDuringQueryRunRecompileCount = 0,
            }: IBuildContext): boolean =>
              nodesMutatedDuringQueryRun &&
              nodesMutatedDuringQueryRunRecompileCount >= RECOMPILE_PANIC_LIMIT,
          },
          {
            
            target: `recreatingPages`,
            cond: ({ nodesMutatedDuringQueryRun }: IBuildContext): boolean =>
              !!nodesMutatedDuringQueryRun,
            actions: [
              `markNodesClean`,
              `incrementRecompileCount`,
              `clearPendingQueryRuns`,
            ],
          },
          {
            
            
            target: `startingDevServers`,
            actions: [`setQueryRunningFinished`, `clearPendingQueryRuns`],
            cond: ({ compiler }: IBuildContext): boolean => !compiler,
          },
          {
            
            target: `recompiling`,
            cond: ({ sourceFilesDirty }: IBuildContext): boolean =>
              !!sourceFilesDirty,
            actions: [`clearPendingQueryRuns`],
          },
          {
            
            target: `waiting`,
            actions: [`clearPendingQueryRuns`],
          },
        ],
        onError: {
          actions: [`logError`, `clearPendingQueryRuns`],
          target: `waiting`,
        },
      },
      exit: assign<IBuildContext>({ shouldRunInitialTypegen: false }),
    },
    
    recompiling: {
      
      
      
      entry: [`setRecompiledFiles`, `markSourceFilesClean`],
      invoke: {
        src: `recompile`,
        onDone: {
          target: `waiting`,
        },
        onError: {
          actions: `logError`,
          target: `waiting`,
        },
      },
    },
    
    startingDevServers: {
      invoke: {
        src: `startWebpackServer`,
        onDone: [
          {
            target: `initialGraphQLTypegen`,
            cond: (ctx: IBuildContext): boolean => getGraphqlTypegenConfig(ctx),
          },
          {
            target: `waiting`,
          },
        ],
        onError: {
          actions: `panic`,
          target: `waiting`,
        },
      },
      exit: [`assignServers`, `spawnWebpackListener`, `markSourceFilesClean`],
    },
    initialGraphQLTypegen: {
      invoke: {
        src: `graphQLTypegen`,
        onDone: {
          target: `waiting`,
        },
        onError: {
          actions: `logError`,
          target: `waiting`,
        },
      },
    },
    
    waiting: {
      always: [
        {
          target: `runningQueries`,
          cond: ({ pendingQueryRuns }: IBuildContext): boolean =>
            !!pendingQueryRuns && pendingQueryRuns.size > 0,
        },
      ],
      entry: [`saveDbState`, `resetRecompileCount`],
      on: {
        
        ADD_NODE_MUTATION: {
          actions: forwardTo(`waiting`),
        },
        SOURCE_FILE_CHANGED: {
          actions: [forwardTo(`waiting`), `markSourceFilesDirty`],
        },
        
        EXTRACT_QUERIES_NOW: {
          target: `runningQueries`,
        },
      },
      invoke: {
        id: `waiting`,
        src: `waitForMutations`,
        
        data: ({
          store,
          nodeMutationBatch = [],
          sourceFilesDirty,
        }: IBuildContext): IWaitingContext => {
          return {
            store,
            nodeMutationBatch,
            sourceFilesDirty,
            runningBatch: [],
          }
        },
        
        onDone: {
          actions: `assignServiceResult`,
          target: `recreatingPages`,
        },
        onError: {
          actions: `panic`,
        },
      },
    },
    
    reloadingData: {
      on: {
        
        ADD_NODE_MUTATION: {
          actions: `callApi`,
        },
      },
      invoke: {
        src: `reloadData`,
        data: ({
          parentSpan,
          store,
          webhookBody,
          webhookSourcePluginName,
          program,
          reporter,
        }: IBuildContext): IDataLayerContext => {
          return {
            parentSpan,
            store,
            webhookBody,
            webhookSourcePluginName,
            refresh: true,
            deferNodeMutation: true,
            shouldRunCreatePagesStatefully: false,
            program,
            reporter,
          }
        },
        onDone: {
          actions: [
            `assignServiceResult`,
            `clearWebhookBody`,
            `finishParentSpan`,
          ],
          target: `runningQueries`,
        },
        onError: {
          actions: `logError`,
          target: `waiting`,
        },
      },
    },
    
    recreatingPages: {
      on: {
        
        ADD_NODE_MUTATION: {
          actions: `callApi`,
        },
      },
      invoke: {
        id: `recreate-pages`,
        src: `recreatePages`,
        data: ({
          parentSpan,
          store,
          program,
          reporter,
        }: IBuildContext): IDataLayerContext => {
          return {
            parentSpan,
            store,
            program,
            deferNodeMutation: true,
            shouldRunCreatePagesStatefully: false,
            reporter,
          }
        },
        onDone: {
          actions: `assignServiceResult`,
          target: `runningQueries`,
        },
        onError: {
          actions: `logError`,
          target: `waiting`,
        },
      },
    },
  },
}

export const developMachine = createMachine(developConfig, {
  services: developServices,
  actions: buildActions,
})
