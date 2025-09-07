const path = require(`path`)

exports.onCreateNode = ({ node, actions, getNode }) => {
  const { createNodeField } = actions
  let slug
  if (
    node.internal.type === `MarkdownRemark` ||
    node.internal.type === `JavascriptFrontmatter`
  ) {
    const fileNode = getNode(node.parent)
    const parsedFilePath = path.parse(fileNode.relativePath)
    if (parsedFilePath.name !== `index` && parsedFilePath.dir !== ``) {
      slug = `/${parsedFilePath.dir}/${parsedFilePath.name}/`
    } else if (parsedFilePath.dir === ``) {
      slug = `/${parsedFilePath.name}/`
    } else {
      slug = `/${parsedFilePath.dir}/`
    }

    
    createNodeField({ node, name: `slug`, value: slug })
  }
}

exports.createPages = ({ graphql, actions }) => {
  const { createPage } = actions

  const mdInsetPage = path.resolve(`src/templates/mdInsetPage.js`)
  const mdBlogPost = path.resolve(`src/templates/mdBlogPost.js`)
  
  return graphql(
    `
      {
        allMarkdownRemark {
          edges {
            node {
              frontmatter {
                layoutType
                path
              }
              fields {
                slug
              }
            }
          }
        }
        allJavascriptFrontmatter {
          edges {
            node {
              fileAbsolutePath
              frontmatter {
                layoutType
                path
              }
              fields {
                slug
              }
            }
          }
        }
      }
    `
  ).then(result => {
    if (result.errors) {
      throw result.errors
    }

    
    result.data.allMarkdownRemark.edges.forEach(edge => {
      let { frontmatter } = edge.node
      if (frontmatter.layoutType === `post`) {
        createPage({
          path: frontmatter.path, 
          component: mdBlogPost,
          context: {
            slug: edge.node.fields.slug,
          },
        })
      } else if (frontmatter.layoutType === `page`) {
        createPage({
          path: frontmatter.path, 
          component: mdInsetPage,
          context: {
            slug: edge.node.fields.slug,
          },
        })
      }
    })

    
    
    
    
    result.data.allJavascriptFrontmatter.edges.forEach(edge => {
      let { frontmatter } = edge.node
      
      if (frontmatter.layoutType === `post`) {
        createPage({
          path: frontmatter.path, 
          
          
          
          component: path.resolve(edge.node.fileAbsolutePath),
          context: {
            slug: edge.node.fields.slug,
          },
        })
      } else if (frontmatter.layoutType === `page`) {
        createPage({
          path: frontmatter.path, 
          component: path.resolve(edge.node.fileAbsolutePath),
          context: {
            slug: edge.node.fields.slug,
          },
        })
      }
    })
  })
}
