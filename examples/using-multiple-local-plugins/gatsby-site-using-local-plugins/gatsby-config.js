module.exports = {
  siteMetadata: {
    title: `Using Multiple Local Plugins`,
    description: `An example Gatsby site utilizing multiple local plugins`,
    author: `@gatsbyjs`,
  },
  plugins: [
    `gatsby-plugin-react-helmet`,
    
    `gatsby-plugin-console-log-a`,
    {
      
      resolve: require.resolve(`../gatsby-plugin-console-log-b`),
    },
    
    
    
    
  ],
}
