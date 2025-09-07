import type { GatsbyConfig } from "gatsby"

const config: GatsbyConfig = {
  siteMetadata: {
    title: `using-gatsby-script`,
    siteUrl: `https://www.yourdomain.tld`,
  },
  plugins: [],
  
  partytownProxiedURLs: [`https://cdn.jsdelivr.net/npm/marked/marked.min.js`],
}

export default config
