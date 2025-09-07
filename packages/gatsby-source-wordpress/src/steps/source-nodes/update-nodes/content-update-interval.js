import { formatLogMessage } from "~/utils/format-log-message"
import { getStore, withPluginKey, snapshotContext } from "~/store"
import { getGatsbyApi } from "~/utils/get-gatsby-api"
import { contentPollingQuery } from "../../../utils/graphql-queries"
import fetchGraphql from "../../../utils/fetch-graphql"
import { LAST_COMPLETED_SOURCE_TIME } from "../../../constants"


const checkForNodeUpdates = async ({ cache, emitter }) => {
  
  
  
  getStore().dispatch.develop.pauseRefreshPolling()

  
  const lastCompletedSourceTime = await cache.get(
    withPluginKey(LAST_COMPLETED_SOURCE_TIME)
  )
  const since = lastCompletedSourceTime - 500

  
  const {
    data: {
      actionMonitorActions: { nodes: newActions },
    },
  } = await fetchGraphql({
    query: contentPollingQuery,
    variables: {
      since,
    },
    
    throwGqlErrors: true,
    throwFetchErrors: true,
  })

  if (newActions.length) {
    emitter.emit(`WEBHOOK_RECEIVED`, {
      webhookBody: {
        since,
        refreshing: true,
      },
      pluginName: `gatsby-source-wordpress`,
    })
  } else {
    
    await cache.set(withPluginKey(LAST_COMPLETED_SOURCE_TIME), Date.now())
    getStore().dispatch.develop.resumeRefreshPolling()
  }
}

const refetcher = async (
  msRefetchInterval,
  helpers,
  { reconnectionActivity = null, retryCount = 1 } = {}
) => {
  try {
    const { refreshPollingIsPaused } = getStore().getState().develop

    if (!refreshPollingIsPaused) {
      await checkForNodeUpdates(helpers)
    }

    if (reconnectionActivity) {
      reconnectionActivity.end()
      helpers.reporter.success(
        formatLogMessage(
          `Content updates re-connected after ${retryCount} ${
            retryCount === 1 ? `try` : `tries`
          }`
        )
      )

      reconnectionActivity = null
      retryCount = 1
    }
  } catch (e) {
    const { pluginOptions } = getGatsbyApi()
    if (pluginOptions?.debug?.throwRefetchErrors) {
      throw e
    }

    if (!reconnectionActivity) {
      reconnectionActivity = helpers.reporter.activityTimer(
        formatLogMessage(`Content update error: "${e.message}"`)
      )
      reconnectionActivity.start()
      reconnectionActivity.setStatus(`retrying...`)
    } else {
      retryCount++
      reconnectionActivity.setStatus(`retried ${retryCount} times`)
    }

    
    const retryTime = retryCount * 5000
    
    
    const maxWait = 60000
    const waitFor = retryTime >= maxWait ? maxWait : retryTime

    await new Promise(resolve => setTimeout(resolve, waitFor))
  }

  setTimeout(
    () =>
      refetcher(msRefetchInterval, helpers, {
        reconnectionActivity,
        retryCount,
      }),
    msRefetchInterval
  )
}

let startedPolling = false
let firstCompilationDone = false


const startPollingForContentUpdates = helpers => {
  if (
    startedPolling ||
    process.env.WP_DISABLE_POLLING ||
    process.env.ENABLE_GATSBY_REFRESH_ENDPOINT
  ) {
    return
  }

  startedPolling = true

  const { verbose, develop } = getStore().getState().gatsbyApi.pluginOptions
  const restoreContext = snapshotContext()
  const msRefetchInterval = develop.nodeUpdateInterval

  helpers.emitter.on(`COMPILATION_DONE`, () => {
    
    if (!firstCompilationDone) {
      firstCompilationDone = true

      
      setTimeout(() => {
        if (verbose) {
          
          restoreContext()
          helpers.reporter.log(``)
          helpers.reporter.info(
            formatLogMessage`Watching for WordPress changes`
          )
        }

        refetcher(msRefetchInterval, helpers)
      }, 1000)
    }
  })
}

export { startPollingForContentUpdates }
