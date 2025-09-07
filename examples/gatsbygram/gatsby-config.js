const path = require(`path`)

module.exports = {
  siteMetadata: {
    title: `Gatsbygram`,
  },
  plugins: [
    
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `data`,
        path: path.join(__dirname, `data`),
      },
    },
    
    
    
    `gatsby-plugin-sharp`,
    `gatsby-plugin-image`,
    
    
    
    
    `gatsby-transformer-sharp`,
    
    `gatsby-transformer-json`,
    
    
    
    
    `gatsby-plugin-glamor`,
    
    
    
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Gatsbygram`,
        short_name: `Gatsbygram`,
        start_url: `/`,
        background_color: `#f7f7f7`,
        theme_color: `#191919`,
        display: `minimal-ui`,
        icon: `./static/images/logo.png`,
      },
    },
    
    
    
    
    `gatsby-plugin-offline`,
    
    {
      resolve: `gatsby-plugin-google-analytics`,
      options: {
        trackingId: `UA-91652198-1`,
      },
    },
    {
      resolve: `gatsby-plugin-typography`,
      options: {
        pathToConfigModule: `src/utils/typography`,
      },
    },
  ],
}
