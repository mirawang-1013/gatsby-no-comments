const fs = require(`fs`)

exports.createSchemaCustomization = ({ actions, schema }) => {
  const { createTypes } = actions

  
  const typeDefs = `
    type AuthorJson implements Node {
      name: String!
      firstName: String!
      email: String!
      picture: File
    }

    type BlogJson implements Node {
      title: String!
      authors: [AuthorJson]
      text: String
      date: Date
      tags: [String]
      meta: Metadata
    }
  `
  createTypes(typeDefs)

  
  createTypes([
    schema.buildObjectType({
      name: `CommentJson`,
      fields: {
        text: `String!`,
        blog: {
          type: `BlogJson`,
          resolve(parent, args, context) {
            return context.nodeModel.getNodeById({
              id: parent.blog,
              type: `BlogJson`,
            })
          },
        },
        author: {
          type: `AuthorJson`,
          resolve(parent, args, context) {
            return context.nodeModel.getNodeById({
              id: parent.author,
              type: `AuthorJson`,
            })
          },
        },
      },
      interfaces: [`Node`],
    }),
  ])

  
  
  const additionalTypeDefs = fs.readFileSync(`type-defs.gql`, {
    encoding: `utf-8`,
  })
  createTypes(additionalTypeDefs)
}

exports.createResolvers = ({ createResolvers }) => {
  createResolvers({
    Query: {
      
      allAuthorFullNames: {
        type: [`String!`],
        async resolve(source, args, context, info) {
          const { entries } = await context.nodeModel.findAll({ type: `AuthorJson` })
          return Array.from(entries, author => `${author.name}, ${author.firstName}`)
        },
      },
      
      allPostsTaggedWithBaz: {
        type: [`BlogJson`],
        resolve(source, args, context, info) {
          return context.nodeModel.runQuery({
            query: { filter: { tags: { eq: `baz` } } },
            type: `BlogJson`,
            firstOnly: false,
          })
        },
      },
    },
    AuthorJson: {
      
      
      
      posts: {
        type: [`BlogJson`],
        async resolve(source, args, context, info) {
          
          const fieldValue = source.email

          const { entries } = await context.nodeModel.findAll({ type: `BlogJson` })
          const posts = entries.filter(post =>
            (post.authors || []).some(author => author === fieldValue)
          )
          return Array.from(posts)
        },
      },
    },
    BlogJson: {
      
      authors: {
        async resolve(source, args, context, info) {
          const emails = source[info.fieldName]
          if (emails == null) return null

          const { entries } = await context.nodeModel.findAll({ type: `AuthorJson` })
          const authors = entries.filter(author => emails.includes(author.email))
          return Array.from(authors)
        },
      },
      comments: {
        type: `[CommentJson!]!`,
        async resolve(source, args, context, info) {
          const { entries } = await context.nodeModel.findAll({ type: `CommentJson` })
          const result = entries.filter(({ blog }) => blog === source.id)
          return Array.from(result)
        },
      },
    },
  })
}
