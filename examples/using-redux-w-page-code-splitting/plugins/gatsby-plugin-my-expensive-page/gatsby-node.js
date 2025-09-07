const path = require("path")

exports.createPages = async ({ graphql, actions }) => {
  const { createPage } = actions
  const result = await graphql(`
    query {
      allPagesJson {
        edges {
          node {
            slug
          }
        }
      }
    }
  `)
  result.data.allPagesJson.edges.forEach(({ node }) => {
    
    createPage({
      path: node.slug,
      component: path.resolve(`./src/templates/post.js`),
      context: {
        
        
        slug: node.slug,
      },
    })

    
    createPage({
      path: `other/${node.slug}`,
      component: path.resolve(`./src/templates/other-page.js`),
      context: {
        
        
        slug: node.slug,
      },
    })
  })
}
