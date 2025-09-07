import { getStore } from "~/store"
import { setPersistentCache } from "~/utils/cache"






const setImageNodeIdCache = async (): Promise<void> => {
  const state = getStore().getState()
  const { imageNodes } = state

  if (imageNodes.nodeMetaByUrl) {
    await setPersistentCache({
      key: `image-node-meta-by-url`,
      value: imageNodes.nodeMetaByUrl,
    })
  }
}

export { setImageNodeIdCache }
