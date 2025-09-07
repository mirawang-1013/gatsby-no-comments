const _ = require(`lodash`)
const path = require(`path`)
const { slash } = require(`gatsby-core-utils`)





exports.createPages = ({ graphql, actions }) => {
  const { createPage } = actions
  
  
  
  

  
  
  
  return graphql(
    `
      {
        allHnStory(limit: 1000) {
          edges {
            node {
              id
            }
          }
        }
      }
    `
  ).then(result => {
    if (result.errors) {
      throw result.errors
    }

    
    const pageTemplate = path.resolve(`./src/templates/story.js`)
    
    
    _.each(result.data.allHnStory.edges, edge => {
      
      
      
      createPage({
        
        
        
        
        path: `/item/${edge.node.id}/`,
        component: slash(pageTemplate),
        context: {
          id: edge.node.id,
        },
      })
    })
  })
}
