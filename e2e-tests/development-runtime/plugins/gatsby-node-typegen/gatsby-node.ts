import { GatsbyNode } from "gatsby"



export const pluginOptionsSchema: GatsbyNode["pluginOptionsSchema"] = ({ Joi }) => {
  return Joi.object({
    checkMePleaseString: Joi.string().default(`hello`)
  })
}

export const createSchemaCustomization: GatsbyNode["createSchemaCustomization"] = ({ actions }, pluginOptions) => {
  const { createTypes } = actions
  const checkMePleaseKey = pluginOptions?.checkMePleaseString

  createTypes(`
    type CheckMePlease {
      ${checkMePleaseKey}: String!
    }
  `)
}

export const createPages: GatsbyNode["createPages"] = async ({ graphql }) => {
  await graphql<Queries.GatsbyNodeQuery>(`#graphql
    query GatsbyNode {
      site {
        siteMetadata {
          title
        }
      }
    }
  `)
}