import fetchGraphql from "~/utils/fetch-graphql"
import { getStore } from "~/store"
import { formatLogMessage } from "../../../utils/format-log-message"

export const normalizeNode = ({ node, nodeTypeName }) => {
  const normalizedNodeTypeName = node.__typename || nodeTypeName
  
  node.type = normalizedNodeTypeName
  
  node.nodeType = normalizedNodeTypeName

  return node
}





const idSet = new Set()
let hasLoggedDuplicateMessage = false


const paginatedWpNodeFetch = async ({
  contentTypePlural,
  query,
  nodeTypeName,
  helpers,
  throwFetchErrors = false,
  throwGqlErrors = false,
  allContentNodes = [],
  after = null,
  settings = {},
  headers = {},
  ...variables
}) => {
  if (
    !settings.limit &&
    typeof settings.limit === `number` &&
    settings.limit === 0
  ) {
    
    
    return []
  }

  if (
    settings.limit &&
    
    allContentNodes.length + variables.first > settings.limit
  ) {
    
    variables.first = settings.limit - allContentNodes.length
  }

  
  
  if (settings.limit && settings.limit < variables.first) {
    
    variables.first = settings.limit
  }

  const errorContext = `Error occurred while fetching nodes of the "${nodeTypeName}" type.`

  const response = await fetchGraphql({
    query,
    throwFetchErrors,
    throwGqlErrors,
    variables: {
      ...variables,
      after,
    },
    errorContext,
    headers,
  })

  const { data } = response

  if (!data?.[contentTypePlural]?.nodes) {
    return allContentNodes
  }

  let {
    [contentTypePlural]: { nodes, pageInfo },
  } = data

  const { hasNextPage, endCursor } = pageInfo || {}

  
  
  nodes = nodes.filter(Boolean)

  if (nodes && nodes.length) {
    nodes.forEach(node => {
      const existingId = idSet.has(node.id)

      if (
        existingId &&
        
        
        
        !(`since` in variables)
      ) {
        const existingNode = allContentNodes.find(
          innerNode => innerNode.id === node.id
        )

        if (existingNode) {
          if (!hasLoggedDuplicateMessage) {
            hasLoggedDuplicateMessage = true
            helpers.reporter.warn(
              formatLogMessage(
                `Found a duplicate ID in WordPress - this means you will have fewer nodes in Gatsby than in WordPress. This will need to be resolved in WP by identifying and fixing the underlying bug with your WP plugins or custom code.`
              )
            )
          }

          if (node?.databaseId && node?.uri && existingNode?.uri) {
            helpers.reporter.info(
              formatLogMessage(
                `Node with ID ${node.databaseId}/${node.id} of type ${node.__typename} was fetched multiple times. This is a WPGraphQL bug where pagination returns duplicate nodes.`
              )
            )
          }
        }
      } else {
        idSet.add(node.id)
      }

      node = normalizeNode({ node, nodeTypeName })
      allContentNodes.push(node)
    })

    
    if (nodeTypeName !== `MediaItem`) {
      getStore().dispatch.logger.incrementActivityTimer({
        typeName: nodeTypeName,
        by: nodes.length,
      })
    }
  }

  if (
    hasNextPage &&
    endCursor &&
    (!settings.limit || settings.limit > allContentNodes.length)
  ) {
    return paginatedWpNodeFetch({
      ...variables,
      contentTypePlural,
      nodeTypeName,
      query,
      allContentNodes,
      helpers,
      settings,
      after: endCursor,
      headers,
    })
  } else {
    return allContentNodes
  }
}

export { paginatedWpNodeFetch }
