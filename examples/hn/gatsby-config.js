module.exports = {
  siteMetadata: {
    title: `Gatsby Hacker News`,
  },
  plugins: [
    
    `gatsby-source-hacker-news`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Gatsby Hacker News`,
        short_name: `Gatsby Hacker News`,
        start_url: `/`,
        background_color: `#f7f7f7`,
        theme_color: `#191919`,
        display: `minimal-ui`,
      },
    },
  ],
}
