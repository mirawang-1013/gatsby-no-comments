import { Step } from "./../../utils/run-steps"
import fetchAndApplyNodeUpdates from "./update-nodes/fetch-node-updates"

import { fetchAndCreateAllNodes } from "./fetch-nodes/fetch-nodes"

import { LAST_COMPLETED_SOURCE_TIME } from "~/constants"
import { getStore, withPluginKey } from "~/store"
import fetchAndCreateNonNodeRootFields from "./create-nodes/fetch-and-create-non-node-root-fields"
import { allowFileDownloaderProgressBarToClear } from "./create-nodes/create-remote-file-node/progress-bar-promise"
import { sourcePreviews } from "~/steps/preview"
import { hasStatefulSourceNodes } from "~/utils/gatsby-features"

const sourceNodes: Step = async (helpers, pluginOptions) => {
  const { cache, webhookBody, refetchAll, actions } = helpers
  const typePrefix = pluginOptions.schema?.typePrefix ?? ``

  if (hasStatefulSourceNodes) {
    actions.enableStatefulSourceNodes()
  }

  
  
  const nonNodeRootFieldsPromise = fetchAndCreateNonNodeRootFields()

  
  if (webhookBody.token && webhookBody.userDatabaseId) {
    await sourcePreviews(helpers)
    await nonNodeRootFieldsPromise
    return
  }

  const now = Date.now()

  const prefixedSourceTimeKey = withPluginKey(LAST_COMPLETED_SOURCE_TIME)

  const lastCompletedSourceTime =
    webhookBody.refreshing && webhookBody.since
      ? webhookBody.since
      : await cache.get(prefixedSourceTimeKey)

  const { schemaWasChanged } = getStore().getState().remoteSchema

  const fetchEverything =
    !lastCompletedSourceTime ||
    refetchAll ||
    
    (process.env.NODE_ENV !== `development` &&
      
      schemaWasChanged)

  
  
  
  if (fetchEverything) {
    await fetchAndCreateAllNodes()
  }

  
  
  else if (!fetchEverything) {
    await fetchAndApplyNodeUpdates({
      since: lastCompletedSourceTime,
    })
  }

  await nonNodeRootFieldsPromise

  allowFileDownloaderProgressBarToClear()
  await helpers.cache.set(prefixedSourceTimeKey, now)

  const { dispatch } = getStore()
  dispatch.remoteSchema.setSchemaWasChanged(false)
  dispatch.develop.resumeRefreshPolling()
}

export { sourceNodes }
