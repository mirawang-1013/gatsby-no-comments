import report from "gatsby-cli/lib/reporter"
import { Span } from "opentracing"
import { sourceNodesApiRunner } from "./source-nodes-api-runner"
import { store } from "../redux"
import { getDataStore, getNode } from "../datastore"
import { actions } from "../redux/actions"
import { IGatsbyState, IGatsbyNode } from "../redux/types"
import type { GatsbyIterable } from "../datastore/common/iterable"

const { deleteNode } = actions


function discoverPluginNamesWithoutNodes(): Array<string> {
  const { typeOwners, flattenedPlugins } = store.getState()

  
  const pluginNamesThatCreatedNodes = new Set([
    `default-site-plugin`,
    
    ...Array.from(typeOwners.pluginsToTypes.keys()),
  ])

  return flattenedPlugins
    .filter(
      plugin =>
        
        plugin.nodeAPIs.includes(`sourceNodes`) &&
        
        !pluginNamesThatCreatedNodes.has(plugin.name)
    )
    .map(plugin => plugin.name)
}


function warnForPluginsWithoutNodes(): void {
  const pluginNamesWithNoNodes = discoverPluginNamesWithoutNodes()

  pluginNamesWithNoNodes.map(name =>
    report.warn(
      `The ${name} plugin has generated no Gatsby nodes. Do you need it? This could also suggest the plugin is misconfigured.`
    )
  )
}


function getStaleNodes(
  state: IGatsbyState,
  nodes: GatsbyIterable<IGatsbyNode>
): GatsbyIterable<IGatsbyNode> {
  return nodes.filter(node => {
    let rootNode = node
    let next: IGatsbyNode | undefined = undefined

    let whileCount = 0
    do {
      next = rootNode.parent ? getNode(rootNode.parent) : undefined
      if (next) {
        rootNode = next
      }
    } while (next && ++whileCount < 101)

    if (whileCount > 100) {
      console.log(
        `It looks like you have a node that's set its parent as itself`,
        rootNode
      )
    }

    if (state.statefulSourcePlugins.has(rootNode.internal.owner)) {
      return false
    }

    return !state.nodesTouched.has(rootNode.id)
  })
}


async function deleteStaleNodes(
  previouslyExistingNodeTypeNames: Array<string>
): Promise<void> {
  const state = store.getState()

  let deleteCount = 0

  const cleanupStaleNodesActivity =
    report.createProgress(`Clean up stale nodes`)

  cleanupStaleNodesActivity.start()

  const { typeOwners, statefulSourcePlugins } = state

  for (const typeName of previouslyExistingNodeTypeNames) {
    const pluginName = typeOwners.typesToPlugins.get(typeName)

    
    if (pluginName && statefulSourcePlugins.has(pluginName)) {
      continue
    }

    report.verbose(`Checking for stale ${typeName} nodes`)

    const nodes = getDataStore().iterateNodesByType(typeName)
    const staleNodes = getStaleNodes(state, nodes)

    for (const node of staleNodes) {
      store.dispatch(deleteNode(node))
      cleanupStaleNodesActivity.tick()

      if (++deleteCount % 5000) {
        
        await new Promise(res => {
          setImmediate(() => {
            res(null)
          })
        })
      }
    }
  }

  cleanupStaleNodesActivity.end()
}


export const is = {
  initialSourceNodesOfCurrentNodeProcess: true,
}

let sourcingCount = 0
export default async ({
  webhookBody,
  pluginName,
  parentSpan,
  deferNodeMutation = false,
}: {
  webhookBody: unknown
  pluginName?: string
  parentSpan?: Span
  deferNodeMutation?: boolean
}): Promise<void> => {
  const traceId = is.initialSourceNodesOfCurrentNodeProcess
    ? `initial-sourceNodes`
    : `sourceNodes #${sourcingCount}`

  
  const { typeOwners } = store.getState()

  const previouslyExistingNodeTypeNames: Array<string> = Array.from(
    typeOwners.typesToPlugins.keys() || []
  )

  await sourceNodesApiRunner({
    traceId,
    deferNodeMutation,
    parentSpan,
    webhookBody,
    pluginName,
  })

  await getDataStore().ready()

  
  if (is.initialSourceNodesOfCurrentNodeProcess) {
    is.initialSourceNodesOfCurrentNodeProcess = false

    warnForPluginsWithoutNodes()

    if (
      
      previouslyExistingNodeTypeNames.length > 0
    ) {
      await deleteStaleNodes(previouslyExistingNodeTypeNames)
    }
  }

  store.dispatch(actions.apiFinished({ apiName: `sourceNodes` }))

  sourcingCount += 1
}
