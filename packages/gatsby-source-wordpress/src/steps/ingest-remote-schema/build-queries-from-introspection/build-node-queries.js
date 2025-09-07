import { getStore } from "~/store"
import { getGatsbyApi } from "~/utils/get-gatsby-api"
import generateNodeQueriesFromIngestibleFields from "./generate-queries-from-ingestable-types"
import { getPersistentCache, setPersistentCache } from "~/utils/cache"


const buildNodeQueries = async () => {
  const { pluginOptions } = getGatsbyApi()

  const QUERY_CACHE_KEY = `${pluginOptions.url}--introspection-node-queries`

  let nodeQueries = await getPersistentCache({ key: QUERY_CACHE_KEY })

  const { schemaWasChanged } = getStore().getState().remoteSchema

  if (schemaWasChanged || !nodeQueries) {
    
    nodeQueries = await generateNodeQueriesFromIngestibleFields()

    
    await setPersistentCache({ key: QUERY_CACHE_KEY, value: nodeQueries })
  }
  
  getStore().dispatch.remoteSchema.setState({
    nodeQueries,
  })

  return nodeQueries
}

export { buildNodeQueries }
