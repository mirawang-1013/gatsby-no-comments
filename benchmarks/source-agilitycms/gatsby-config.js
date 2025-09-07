require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
})



const agilityConfig = {
  guid: process.env.BENCHMARK_AGILITY_GUID,
  apiKey: process.env.BENCHMARK_AGILITY_API_KEY,
  isPreview: process.env.BENCHMARK_AGILITY_API_ISPREVIEW
}



module.exports = {
  siteMetadata: {
    title: "Agility CMS Gatsby Starter",

  },
  plugins: [
    `gatsby-plugin-netlify`,
    `gatsby-plugin-react-helmet`,
    {
      
      resolve: "@agility/gatsby-source-agilitycms",
      
      options: {
        
        guid: agilityConfig.guid,
        
        apiKey: agilityConfig.apiKey,
        
        isPreview: agilityConfig.isPreview,
        
        debug: false,
        
        languages: [{
          
          name: "English",
          
          code: "en-us",
          
          path: "en"
        }],
        
        channels: [{
          
          referenceName: "website"
        }],
         
        masterPageTemplate: "./src/AgilityPage.js"
      },
    },
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    {
	  resolve: `gatsby-source-filesystem`,
	  options: {
        path: `${__dirname}/src/img`,
        name: `img`
      }
    },
  ],
}
