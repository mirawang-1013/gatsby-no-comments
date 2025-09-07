const { createRemoteFileNode } = require(`gatsby-source-filesystem`)
const WebSocket = require("ws")
const {
  ApolloClient,
  InMemoryCache,
  split,
  HttpLink,
} = require("@apollo/client")
const { WebSocketLink } = require("@apollo/client/link/ws")
const { getMainDefinition } = require("@apollo/client/utilities")
const fetch = require("node-fetch")
const gql = require("graphql-tag")




const httpLink = new HttpLink({
  uri: "http://localhost:4000",
  fetch,
})


const wsLink = new WebSocketLink({
  uri: `ws://localhost:4000`,
  options: {
    reconnect: true,
  },
  webSocketImpl: WebSocket,
})



const link = split(
  
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === "OperationDefinition" &&
      definition.operation === "subscription"
    )
  },
  wsLink,
  httpLink
)

const client = new ApolloClient({
  link,
  cache: new InMemoryCache(),
})



const POST_NODE_TYPE = `Post`
const AUTHOR_NODE_TYPE = `Author`


const createNodeFromData = (item, nodeType, helpers) => {
  const nodeMetadata = {
    id: helpers.createNodeId(`${nodeType}-${item.id}`),
    parent: null, 
    children: [],
    internal: {
      type: nodeType,
      content: JSON.stringify(item),
      contentDigest: helpers.createContentDigest(item),
    },
  }

  const node = Object.assign({}, item, nodeMetadata)
  helpers.createNode(node)
  return node
}




exports.onPreInit = () => console.log("Loaded source-plugin")



exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions
  createTypes(`
    type Post implements Node {
      id: ID!
      slug: String!
      description: String!
      imgUrl: String!
      imgAlt: String!
      # create relationships between Post and File nodes for optimized images
      remoteImage: File @link
      # create relationships between Post and Author nodes
      author: Author @link(from: "author.name" by: "name")
    }

    type Author implements Node {
      id: ID!
      name: String!
    }`)
}



exports.sourceNodes = async function sourceNodes(
  {
    actions,
    cache,
    createContentDigest,
    createNodeId,
    getNodesByType,
    getNode,
  },
  pluginOptions
) {
  const { createNode, touchNode, deleteNode } = actions
  const helpers = Object.assign({}, actions, {
    createContentDigest,
    createNodeId,
  })

  
  console.log(`Space ID: ${pluginOptions.spaceId}`)

  
  await cache.set(`hello`, `world`)
  console.log(await cache.get(`hello`))

  
  getNodesByType(POST_NODE_TYPE).forEach(node => touchNode(node))
  getNodesByType(AUTHOR_NODE_TYPE).forEach(node => touchNode(node))

  
  if (pluginOptions.preview) {
    console.log(
      "Subscribing to updates on ws://localhost:4000 (plugin is in Preview mode)"
    )
    const subscription = await client.subscribe({
      query: gql`
        subscription {
          posts {
            id
            slug
            description
            imgUrl
            imgAlt
            author {
              id
              name
            }
            status
          }
        }
      `,
    })
    subscription.subscribe(({ data }) => {
      console.log(`Subscription received:`)
      console.log(data.posts)
      data.posts.forEach(post => {
        const nodeId = createNodeId(`${POST_NODE_TYPE}-${post.id}`)
        switch (post.status) {
          case "deleted":
            deleteNode(getNode(nodeId))
            break
          case "created":
          case "updated":
          default:
            
            
            createNodeFromData(post, POST_NODE_TYPE, helpers)
            break
        }
      })
    })
  }

  
  const cacheKey = "your-source-data-key"
  let sourceData = await cache.get(cacheKey)

  
  if (!sourceData || !pluginOptions.cacheResponse) {
    console.log("Not using cache for source data, fetching fresh content")
    const { data } = await client.query({
      query: gql`
        query {
          posts {
            id
            slug
            description
            imgUrl
            imgAlt
            author {
              id
              name
            }
          }
          authors {
            id
            name
          }
        }
      `,
    })
    await cache.set(cacheKey, data)
    sourceData = data
  }

  
  sourceData.posts.forEach(post =>
    createNodeFromData(post, POST_NODE_TYPE, helpers)
  )
  sourceData.authors.forEach(author =>
    createNodeFromData(author, AUTHOR_NODE_TYPE, helpers)
  )

  return
}



exports.onCreateNode = async ({
  actions: { createNode },
  getCache,
  createNodeId,
  node,
}) => {
  
  
  if (node.internal.type === POST_NODE_TYPE) {
    
    const fileNode = await createRemoteFileNode({
      
      url: node.imgUrl,
      getCache,
      createNode,
      createNodeId,
      parentNodeId: node.id,
    })

    if (fileNode) {
      
      node.remoteImage = fileNode.id

      
      
    }
  }
}
