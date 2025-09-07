module.exports = {
  siteMetadata: {
    title: `Using plugin options`,
    description: `An example Gatsby site using options with a local plugin`,
    author: `@gatsbyjs`,
  },
  plugins: [
    
    {
      resolve: `gatsby-plugin-console-log`,
      options: { message: "Hello world" },
    },
    
    `gatsby-plugin-console-log`,
  ],
}
