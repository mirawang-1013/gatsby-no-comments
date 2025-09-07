import path from "path"
import { moreDataConfig } from "../utils/more-data-config"
import { siteMetadata } from "../utils/site-metadata"

const { title, siteUrl } = siteMetadata

const config = {
  pathPrefix: `/blog`,
  siteMetadata: {
    title,
    siteUrl,
  },
  plugins: [
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `dune`,
        
        path: `./data`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `hp`,
        path: path.resolve(`resolve-data`),
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        
        path: path.resolve(`src/images`),
      },
    },
    moreDataConfig,
    `gatsby-transformer-yaml`,
    `gatsby-plugin-sitemap`
  ]
}

export default config