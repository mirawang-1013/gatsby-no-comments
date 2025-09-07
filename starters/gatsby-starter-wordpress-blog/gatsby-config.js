


module.exports = {
  
  plugins: [
    {
      
      resolve: `gatsby-source-wordpress`,
      options: {
        
        url:
          process.env.WPGRAPHQL_URL ||
          `https://wpgatsbydemo.wpengine.com/graphql`,
      },
    },
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sharp`,
    `gatsby-plugin-image`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Gatsby Starter WordPress Blog`,
        short_name: `Gatsby & WP`,
        start_url: `/`,
        background_color: `#ffffff`,
        
        
        
        display: `minimal-ui`,
        icon: `content/assets/gatsby-icon.png`, 
      },
    },
  ],
}
