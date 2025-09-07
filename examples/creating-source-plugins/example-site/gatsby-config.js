

module.exports = {
  plugins: [
    
    {
      resolve: `source-plugin`,
      options: {
        spaceId: "123",
        preview: true,
        cacheResponse: false,
      },
    },
    
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
  ],
}
