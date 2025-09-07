import { inPreviewMode, PreviewStatusUnion } from "."
import { OnPageCreatedCallback } from "~/models/preview"
import { getStore } from "~/store"
import { NodePluginArgs } from "gatsby"


const invokeLeftoverPreviewCallback =
  ({
    getNode,
    status,
    context,
    error,
  }: {
    status: PreviewStatusUnion
    context?: string
    error?: Error
    getNode: NodePluginArgs["getNode"]
  }) =>
  async ([nodeId, callback]: [
    string,
    OnPageCreatedCallback
  ]): Promise<void> => {
    const passedNode = getNode(nodeId)

    await callback({
      passedNode,
      nodeId,
      
      
      pageNode: { path: null },
      status,
      context,
      error,
    })
  }

export const invokeAndCleanupLeftoverPreviewCallbacks = async ({
  status,
  context,
  error,
}: {
  status: PreviewStatusUnion
  context?: string
  error?: Error
}): Promise<void> => {
  const state = getStore().getState()

  const { getNode } = state.gatsbyApi.helpers

  const leftoverCallbacks = state.previewStore.nodePageCreatedCallbacks

  const leftoverCallbacksExist = Object.keys(leftoverCallbacks).length

  if (leftoverCallbacksExist) {
    await Promise.all(
      Object.entries(leftoverCallbacks).map(
        invokeLeftoverPreviewCallback({ getNode, status, context, error })
      )
    )

    
    getStore().dispatch.previewStore.clearPreviewCallbacks()
  }
}


export const onPreExtractQueriesInvokeLeftoverPreviewCallbacks =
  async (): Promise<void> => {
    if (!inPreviewMode()) {
      return invokeAndCleanupLeftoverPreviewCallbacks({
        status: `GATSBY_PREVIEW_PROCESS_ERROR`,
        context: `Gatsby is not in Preview mode.`,
      })
    }

    
    
    return invokeAndCleanupLeftoverPreviewCallbacks({
      status: `NO_PAGE_CREATED_FOR_PREVIEWED_NODE`,
      context: `invokeAndCleanupLeftoverPreviewCallbacks`,
    })
  }
