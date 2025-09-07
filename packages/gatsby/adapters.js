


const adaptersManifest = [
    {
    name: `Netlify`,
    module: `gatsby-adapter-netlify`,
    test: () => !!process.env.NETLIFY || !!process.env.NETLIFY_LOCAL,
    versions: [
      {
        gatsbyVersion: `^5.12.10`,
        moduleVersion: `^1.2.1`,
      },
      {
        gatsbyVersion: `>=5.0.0 <5.12.10`,
        moduleVersion: `>=1.0.0 <=1.0.3`,
      }
    ],
  }
]

module.exports = adaptersManifest
