import { IJSON } from "../utils/fetch-graphql"
import { getStore } from "~/store"

interface INodeFilterInput {
  name: string
  context: IJSON
  data: IJSON
}

type NodeFilterFn = (INodeFilterInput) => IJSON

interface INodeFilter {
  name: string
  filter: NodeFilterFn
  priority: number
}


export const applyNodeFilter = async ({
  name,
  context,
  data,
}: INodeFilterInput): Promise<IJSON> => {
  if (!name) {
    return data
  }

  const nodeFilters: Array<INodeFilter> =
    getStore().getState().wpHooks.nodeFilters?.[name]

  if (!nodeFilters || !nodeFilters.length) {
    return data
  }

  const sortedNodeFilters = nodeFilters.sort((a, b) => a.priority - b.priority)

  for (const { filter } of sortedNodeFilters) {
    data = filter({ data, context, name })
  }

  return data
}


export const addNodeFilter = ({
  name,
  filter,
  priority,
}: INodeFilter): void => {
  getStore().dispatch.wpHooks.addNodeFilter({ name, filter, priority })
}
